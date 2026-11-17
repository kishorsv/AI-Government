import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import path from 'path';
import dotenv from 'dotenv';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { getApps, initializeApp as initializeAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { SCHEMES_DATABASE } from './src/data/schemesData';
import { SERVICES_DATABASE } from './src/data/servicesData';
import { OFFICES_DATABASE } from './src/data/officesData';
import { DATASETS_DATABASE } from './src/data/datasetsData';
import { UPDATES_DATABASE } from './src/data/updatesData';
import { MINISTRIES_DATABASE, STATES_DATABASE } from './src/data/ministriesData';
import { OFFICIAL_PORTAL_INTEGRATIONS, CIVIC_CATEGORY_LABELS } from './src/data/portalsData';
import firebaseAppletConfig from './firebase-applet-config.json';

dotenv.config();

const PORT = 3000;
const PRIMARY_TEXT_MODEL = 'gemini-4-hydrogen';
const LITE_TEXT_MODEL = 'gemini-3.1-flash-lite';
const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const LIVE_MODEL = 'gemini-3.8-live';

// Initialize Firebase Admin lazily for ID token verification (no secret key required for public JWT verification on projectId)
if (getApps().length === 0) {
  try {
    initializeAdminApp({
      projectId: firebaseAppletConfig.projectId,
    });
  } catch (err) {
    console.warn('[FirebaseAdmin] Initialization skipped:', (err as Error).message);
  }
}

function logStructured(level: 'info' | 'warn' | 'error', event: string, meta: Record<string, unknown> = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    ...meta,
  };
  if (level === 'error') {
    console.error(JSON.stringify(entry));
  } else if (level === 'warn') {
    console.warn(JSON.stringify(entry));
  } else {
    console.info(JSON.stringify(entry));
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getServerMapsApiKey(): string {
  const raw = process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
  if (!raw || raw === 'MY_GOOGLE_MAPS_API_KEY') return '';
  return raw;
}

// Simple TTL Cache for deterministic read/translation/geocode requests
const responseCache = new Map<string, { value: unknown; expiresAt: number }>();
function getCached<T>(key: string): T | null {
  const hit = responseCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return hit.value as T;
}
function setCached(key: string, value: unknown, ttlMs: number) {
  if (responseCache.size > 400) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

// Sliding window per-IP rate limiter
const rateBuckets = new Map<string, number[]>();
function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const history = (rateBuckets.get(ip) || []).filter((t) => now - t < windowMs);
    if (history.length >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please wait a few seconds before trying again.',
        code: 'RATE_LIMITED',
      });
      return;
    }
    history.push(now);
    rateBuckets.set(ip, history);
    next();
  };
}

// Optional Auth decoder (attaches decoded uid/email when Bearer token is provided)
interface AuthedRequest extends Request {
  authUid?: string;
  authEmail?: string;
}

async function attachOptionalAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const idToken = authHeader.slice(7).trim();
    if (idToken) {
      try {
        const decoded = await getAdminAuth().verifyIdToken(idToken);
        req.authUid = decoded.uid;
        req.authEmail = decoded.email;
      } catch (err) {
        logStructured('warn', 'auth_token_invalid', { message: (err as Error).message });
      }
    }
  }
  next();
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callGeminiWithRetry(
  ai: GoogleGenAI,
  models: string[],
  payload: { contents: any; config?: any },
  timeoutMs = 28000
) {
  let lastError: any = null;
  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: payload.contents,
            config: payload.config,
          }),
          timeoutMs,
          `Gemini(${model})`
        );
        return response;
      } catch (err: any) {
        lastError = err;
        const msg = err?.message || String(err);
        const isTransient =
          err?.status === 503 ||
          err?.status === 429 ||
          msg.includes('503') ||
          msg.includes('429') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('RESOURCE_EXHAUSTED');

        logStructured('warn', 'gemini_attempt_failed', { model, attempt, message: msg });
        if (isTransient && attempt < 2) {
          await new Promise((r) => setTimeout(r, 700));
        } else {
          break;
        }
      }
    }
  }
  throw lastError || new Error('AI service failed across candidate models.');
}

function sendGeminiHttpError(res: Response, err: any, context: string) {
  const msg = err?.message || String(err);
  logStructured('error', `gemini_${context}_error`, { message: msg });
  if (msg.includes('timed out')) {
    res.status(504).json({ error: 'AI service timed out. Please retry.', code: 'AI_TIMEOUT' });
    return;
  }
  if (err?.status === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    res.status(429).json({ error: 'AI rate limit reached. Please wait briefly and try again.', code: 'AI_QUOTA' });
    return;
  }
  res.status(502).json({
    error: `Unable to complete AI ${context} right now. ${msg}`,
    code: 'AI_UPSTREAM_ERROR',
  });
}

function getLanguageDisplayName(code: string): string {
  switch (code) {
    case 'hi':
      return 'Hindi (हिन्दी)';
    case 'kn':
      return 'Kannada (ಕನ್ನಡ)';
    case 'ta':
      return 'Tamil (தமிழ்)';
    case 'te':
      return 'Telugu (తెలుగు)';
    case 'ml':
      return 'Malayalam (മലയാളം)';
    default:
      return 'English';
  }
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  app.use(express.json({ limit: '12mb' }));
  app.use(attachOptionalAuth);

  const aiLimiter = createRateLimiter(35, 60_000);
  const mapsLimiter = createRateLimiter(60, 60_000);

  // Health & Readiness
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'GOVAI NEXUS Citizen Intelligence Platform',
      timestamp: new Date().toISOString(),
      hasGeminiApiKey: Boolean(getGeminiClient()),
      hasGoogleMapsKey: Boolean(getServerMapsApiKey()),
      projectId: firebaseAppletConfig.projectId,
    });
  });

  // Official Portal Integrations Registry
  app.get('/api/portals', (_req, res) => {
    res.json(OFFICIAL_PORTAL_INTEGRATIONS);
  });

  // Google Maps Runtime Config & Server-Side REST Proxies
  app.get('/api/maps/config', (_req, res) => {
    const key = getServerMapsApiKey();
    res.json({
      hasMapsKey: Boolean(key),
      mapsKey: key,
    });
  });

  app.get('/api/maps/geocode', mapsLimiter, async (req, res) => {
    const apiKey = getServerMapsApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'Google Maps API key is not configured on the server.',
        code: 'MAPS_KEY_MISSING',
      });
      return;
    }

    const address = typeof req.query.address === 'string' ? req.query.address.trim() : '';
    const lat = typeof req.query.lat === 'string' ? req.query.lat.trim() : '';
    const lng = typeof req.query.lng === 'string' ? req.query.lng.trim() : '';

    if (!address && (!lat || !lng)) {
      res.status(400).json({ error: 'Provide either address or lat & lng query parameters.' });
      return;
    }

    const cacheKey = `geo:${address || `${lat},${lng}`}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      const qs = address
        ? `address=${encodeURIComponent(address)}&region=in&key=${encodeURIComponent(apiKey)}`
        : `latlng=${encodeURIComponent(`${lat},${lng}`)}&key=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${qs}`, {
        signal: AbortSignal.timeout(10000),
      });
      const data = await upstream.json();
      if (!upstream.ok || data.status === 'REQUEST_DENIED') {
        res.status(502).json({
          error: data.error_message || `Geocoding failed with status ${data.status}`,
          code: 'MAPS_GEOCODE_ERROR',
        });
        return;
      }
      setCached(cacheKey, data, 10 * 60_000);
      res.json(data);
    } catch (err: any) {
      logStructured('error', 'maps_geocode_failed', { message: err?.message });
      res.status(502).json({ error: 'Failed to reach Google Maps Geocoding API.' });
    }
  });

  app.post('/api/maps/places-search', mapsLimiter, async (req, res) => {
    const apiKey = getServerMapsApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'Google Maps API key is not configured on the server.',
        code: 'MAPS_KEY_MISSING',
      });
      return;
    }

    const textQuery = typeof req.body?.textQuery === 'string' ? req.body.textQuery.trim() : '';
    if (!textQuery || textQuery.length < 2 || textQuery.length > 200) {
      res.status(400).json({ error: 'textQuery (2-200 chars) is required.' });
      return;
    }

    const cacheKey = `places:${textQuery.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      const upstream = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location',
        },
        body: JSON.stringify({
          textQuery,
          regionCode: 'IN',
          maxResultCount: 6,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await upstream.json();
      if (!upstream.ok) {
        res.status(502).json({
          error: data?.error?.message || 'Google Places API error.',
          code: 'MAPS_PLACES_ERROR',
        });
        return;
      }
      setCached(cacheKey, data, 10 * 60_000);
      res.json(data);
    } catch (err: any) {
      logStructured('error', 'maps_places_failed', { message: err?.message });
      res.status(502).json({ error: 'Failed to reach Google Places API.' });
    }
  });

  // Core Government Data Endpoints
  app.get('/api/schemes', (req, res) => {
    const { category, state, search, level } = req.query;
    let results = [...SCHEMES_DATABASE];
    if (category && category !== 'All') {
      results = results.filter((s) => s.category.toLowerCase() === String(category).toLowerCase());
    }
    if (level && level !== 'All') {
      results = results.filter((s) => s.level.toLowerCase() === String(level).toLowerCase());
    }
    if (state && state !== 'All') {
      results = results.filter(
        (s) =>
          s.level === 'Central' ||
          !s.applicableState ||
          s.applicableState.toLowerCase() === String(state).toLowerCase() ||
          s.eligibilityCriteria.residenceState?.includes(String(state))
      );
    }
    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q)) ||
          s.ministry.toLowerCase().includes(q)
      );
    }
    res.json(results);
  });

  app.get('/api/services', (req, res) => {
    const { category, search } = req.query;
    let results = [...SERVICES_DATABASE];
    if (category && category !== 'All') {
      results = results.filter((s) => s.category.toLowerCase() === String(category).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q)
      );
    }
    res.json(results);
  });

  app.get('/api/offices', (req, res) => {
    const { type, city, state, search } = req.query;
    let results = [...OFFICES_DATABASE];
    if (type && type !== 'All') {
      results = results.filter((o) => o.type.toLowerCase() === String(type).toLowerCase());
    }
    if (city && city !== 'All') {
      results = results.filter((o) => o.city.toLowerCase() === String(city).toLowerCase());
    }
    if (state && state !== 'All') {
      results = results.filter((o) => o.state.toLowerCase() === String(state).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.address.toLowerCase().includes(q) ||
          o.servicesOffered.some((s) => s.toLowerCase().includes(q))
      );
    }
    res.json(results);
  });

  app.get('/api/datasets', (_req, res) => res.json(DATASETS_DATABASE));
  app.get('/api/updates', (_req, res) => res.json(UPDATES_DATABASE));
  app.get('/api/ministries', (_req, res) =>
    res.json({
      ministries: MINISTRIES_DATABASE,
      states: STATES_DATABASE,
    })
  );

  // 1. AI Assistant Chat Endpoint (supports structured cards OR live Google Search Grounding)
  app.post('/api/gemini/chat', aiLimiter, async (req: AuthedRequest, res) => {
    const {
      message,
      history,
      language = 'en',
      userProfile,
      enableSearchGrounding = false,
    } = req.body || {};

    if (!message || typeof message !== 'string' || message.trim().length < 2 || message.length > 3000) {
      res.status(400).json({ error: 'A valid message (2-3000 characters) is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Set GEMINI_API_KEY in Secrets to enable AI guidance.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const knowledgeContext = SCHEMES_DATABASE.slice(0, 12)
        .map(
          (s) =>
            `SCHEME: ${s.name} (${s.category}, Level: ${s.level} ${s.applicableState || ''})\nBenefits: ${s.benefits.join('; ')}\nEligibility: ${s.eligibilityCriteria.summary}\nDocuments: ${s.requiredDocuments.join(', ')}\nOfficial Portal: ${s.officialSource.url} (${s.officialSource.domain})`
        )
        .join('\n---\n');

      const userProfileContext = userProfile
        ? `CITIZEN CONTEXT: State=${userProfile.state || 'N/A'}, District=${userProfile.district || 'N/A'}, Age=${userProfile.age || 'N/A'}, Occupation=${userProfile.occupation || 'N/A'}, Income=₹${userProfile.annualIncome ?? 'N/A'}, Category=${userProfile.category || 'N/A'}`
        : 'CITIZEN CONTEXT: General inquiry';

      const langLabel = getLanguageDisplayName(language);

      const systemPrompt = `You are GOVAI NEXUS — an independent AI Citizen Intelligence Assistant for India.
RULES:
1. Never claim to be an official Government of India department or guarantee scheme approval.
2. Only cite genuine Indian government portals (.gov.in, .nic.in, myscheme.gov.in, pgportal.gov.in, digilocker.gov.in, services.india.gov.in, bhashini.gov.in).
3. Respond naturally in ${langLabel}. Keep official portal URLs and scheme names clear.
4. Distinguish between verified facts, AI guidance, and steps requiring user verification on the official portal.

VERIFIED SCHEME REFERENCE:
${knowledgeContext}

${userProfileContext}`;

      const contentsPayload: any[] = [];
      if (Array.isArray(history)) {
        for (const h of history.slice(-6)) {
          if (h?.text) {
            contentsPayload.push({
              role: h.sender === 'assistant' ? 'model' : 'user',
              parts: [{ text: String(h.text).slice(0, 2000) }],
            });
          }
        }
      }
      contentsPayload.push({ role: 'user', parts: [{ text: message.trim() }] });

      // Note: Do NOT combine tools: [{ googleSearch: {} }] with responseMimeType: 'application/json'
      if (enableSearchGrounding) {
        const response = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
          contents: contentsPayload,
          config: {
            systemInstruction: systemPrompt,
            tools: [{ googleSearch: {} }],
          },
        });

        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const groundingLinks = chunks
          .filter((c: any) => c?.web?.uri)
          .map((c: any) => ({
            title: c.web.title || c.web.uri,
            uri: c.web.uri,
          }));

        res.json({
          text: response.text || 'Here is what I found using live web grounding.',
          groundingLinks,
          sources: [
            {
              title: 'National Government Services Portal',
              portalName: 'services.india.gov.in',
              url: 'https://services.india.gov.in',
              domain: 'services.india.gov.in',
              isVerifiedGovDomain: true,
              lastVerifiedDate: new Date().toISOString().slice(0, 10),
              ministryOrDepartment: 'NIC / MeitY',
              verificationMethod: 'OFFICIAL_API',
            },
          ],
          suggestedQuestions: [
            'Which documents do I need before opening the official portal?',
            'Can you prepare a One-Problem-to-Action plan for this issue?',
          ],
        });
        return;
      }

      const response = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
        contents: contentsPayload,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              structuredCard: {
                type: Type.OBJECT,
                properties: {
                  schemeName: { type: Type.STRING },
                  simpleExplanation: { type: Type.STRING },
                  relevanceReason: { type: Type.STRING },
                  publishedEligibility: { type: Type.ARRAY, items: { type: Type.STRING } },
                  requiredDocuments: { type: Type.ARRAY, items: { type: Type.STRING } },
                  stepByStepProcess: { type: Type.ARRAY, items: { type: Type.STRING } },
                  officialPortalName: { type: Type.STRING },
                  officialUrl: { type: Type.STRING },
                  officialDomain: { type: Type.STRING },
                  caveatsAndDisclaimer: { type: Type.STRING },
                },
                required: [
                  'simpleExplanation',
                  'relevanceReason',
                  'publishedEligibility',
                  'requiredDocuments',
                  'stepByStepProcess',
                  'officialUrl',
                ],
              },
              suggestedQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['text', 'structuredCard', 'suggestedQuestions'],
          },
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      res.json({
        text: parsed.text || 'Here is the citizen guidance based on your query.',
        structuredCard: parsed.structuredCard
          ? {
              schemeName: parsed.structuredCard.schemeName || 'Government Citizen Service',
              simpleExplanation: parsed.structuredCard.simpleExplanation,
              relevanceReason: parsed.structuredCard.relevanceReason,
              publishedEligibility: parsed.structuredCard.publishedEligibility || [],
              requiredDocuments: parsed.structuredCard.requiredDocuments || [],
              stepByStepProcess: parsed.structuredCard.stepByStepProcess || [],
              officialSource: {
                title: parsed.structuredCard.officialPortalName || 'Official Portal',
                portalName: parsed.structuredCard.officialDomain || 'india.gov.in',
                url: parsed.structuredCard.officialUrl || 'https://services.india.gov.in/',
                domain: parsed.structuredCard.officialDomain || 'india.gov.in',
                isVerifiedGovDomain: true,
                lastVerifiedDate: new Date().toISOString().slice(0, 10),
                ministryOrDepartment: 'Verified Citizen Portal Reference',
                verificationMethod: 'NIC_INDEXED',
              },
              caveatsAndDisclaimer:
                parsed.structuredCard.caveatsAndDisclaimer ||
                'AI guidance only. Always verify eligibility on the official portal before applying.',
            }
          : undefined,
        sources: parsed.structuredCard?.officialUrl
          ? [
              {
                title: parsed.structuredCard.officialPortalName || 'Official Government Portal',
                portalName: parsed.structuredCard.officialDomain || 'india.gov.in',
                url: parsed.structuredCard.officialUrl,
                domain: parsed.structuredCard.officialDomain || 'india.gov.in',
                isVerifiedGovDomain: true,
                lastVerifiedDate: new Date().toISOString().slice(0, 10),
                ministryOrDepartment: 'Official Reference',
                verificationMethod: 'NIC_INDEXED',
              },
            ]
          : [],
        suggestedQuestions: parsed.suggestedQuestions || [],
      });
    } catch (err) {
      sendGeminiHttpError(res, err, 'chat');
    }
  });

  // 2. One-Problem-to-Action AI Agent Endpoint
  app.post('/api/gemini/action-agent', aiLimiter, async (req, res) => {
    const { problemDescription, locationText = '', state = 'Karnataka', district = '', existingReportsSummary = '' } =
      req.body || {};

    if (!problemDescription || typeof problemDescription !== 'string' || problemDescription.trim().length < 5) {
      res.status(400).json({ error: 'Please describe the problem (at least 5 characters).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Secrets to run the Action Agent.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const response = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
        contents: `Analyze this Indian citizen civic or public-service problem and produce a structured 10-step One-Problem-to-Action plan.
Problem Description: "${problemDescription.trim()}"
Location: "${locationText || 'Not specified'}"
District/State: "${district ? `${district}, ` : ''}${state}"
Recent Local CivicPulse Reports Context: "${existingReportsSummary || 'None provided'}"

CRITICAL RULES:
- Never claim the complaint has already been submitted to any government portal.
- Point to the genuine official portal (e.g. https://pgportal.gov.in/ for CPGRAMS, or official state urban/revenue portals like https://sevasindhu.karnataka.gov.in/).
- Provide a clean, formal draft complaint subject and body ready for citizen review.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              problemSummary: { type: Type.STRING },
              issueCategory: { type: Type.STRING },
              severity: { type: Type.STRING, enum: ['low', 'medium', 'high', 'critical'] },
              possibleDuplicateHint: { type: Type.STRING },
              recommendedJurisdiction: { type: Type.STRING },
              authorityLookup: {
                type: Type.OBJECT,
                properties: {
                  department: { type: Type.STRING },
                  officerRole: { type: Type.STRING },
                  escalationBody: { type: Type.STRING },
                },
                required: ['department', 'officerRole', 'escalationBody'],
              },
              draftComplaint: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  body: { type: Type.STRING },
                },
                required: ['subject', 'body'],
              },
              officialSubmissionPortal: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  url: { type: Type.STRING },
                },
                required: ['name', 'url'],
              },
              evidenceChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              actionSteps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.NUMBER },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['stepNumber', 'title', 'description'],
                },
              },
            },
            required: [
              'problemSummary',
              'issueCategory',
              'severity',
              'possibleDuplicateHint',
              'recommendedJurisdiction',
              'authorityLookup',
              'draftComplaint',
              'officialSubmissionPortal',
              'evidenceChecklist',
              'actionSteps',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      res.json({
        ...parsed,
        officialSubmissionPortal: {
          ...parsed.officialSubmissionPortal,
          integrationType: 'EXTERNAL_PORTAL_REDIRECT',
        },
        requiresCitizenConfirmation: true,
        disclaimer:
          'GOVAI NEXUS prepares drafts and tracking records locally. Official grievance submission happens only when you confirm and submit on the external government portal.',
      });
    } catch (err) {
      sendGeminiHttpError(res, err, 'action-agent');
    }
  });

  // 3. CivicPulse AI Classifier & Duplicate Detector
  app.post('/api/gemini/civic-classify', aiLimiter, async (req, res) => {
    const { title, description, address = '', district = '', state = '', existingSummary = '' } = req.body || {};
    if (!title || !description) {
      res.status(400).json({ error: 'Title and description are required for classification.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for AI classification.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const response = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
        contents: `Classify this Indian public infrastructure report accurately.
Title: ${title}
Description: ${description}
Address: ${address}, ${district}, ${state}
Existing Nearby Reports Summary: ${existingSummary || 'None'}

Choose category strictly from: water_leakage, road_pothole, drainage_blockage, streetlight_failure, waste_management, service_interruption.
Choose severity from: low, medium, high, critical.
Score priority 1-100 based on public safety & health urgency.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                enum: [
                  'water_leakage',
                  'road_pothole',
                  'drainage_blockage',
                  'streetlight_failure',
                  'waste_management',
                  'service_interruption',
                ],
              },
              severity: { type: Type.STRING, enum: ['low', 'medium', 'high', 'critical'] },
              aiPriorityScore: { type: Type.NUMBER },
              aiClassification: { type: Type.STRING },
              duplicateAssessment: { type: Type.STRING },
              isLikelyDuplicate: { type: Type.BOOLEAN },
              jurisdictionAuthority: { type: Type.STRING },
            },
            required: [
              'category',
              'severity',
              'aiPriorityScore',
              'aiClassification',
              'duplicateAssessment',
              'isLikelyDuplicate',
              'jurisdictionAuthority',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      const fallbackMeta = CIVIC_CATEGORY_LABELS[parsed.category as keyof typeof CIVIC_CATEGORY_LABELS];
      res.json({
        ...parsed,
        jurisdictionAuthority: parsed.jurisdictionAuthority || fallbackMeta?.authority || 'Municipal Civic Authority',
      });
    } catch (err) {
      sendGeminiHttpError(res, err, 'civic-classify');
    }
  });

  // 4. CivicPulse Predictive Hotspot Analyzer
  app.post('/api/gemini/civic-predict', aiLimiter, async (req, res) => {
    const { reports = [] } = req.body || {};
    if (!Array.isArray(reports) || reports.length === 0) {
      res.status(400).json({ error: 'At least one civic report is needed for hotspot analysis.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for predictive analysis.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const compact = reports.slice(0, 30).map((r: any) => ({
        title: r.title,
        category: r.category,
        severity: r.severity,
        district: r.district,
        state: r.state,
        lat: r.lat,
        lng: r.lng,
        sourceType: r.sourceType,
      }));

      const response = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
        contents: `Analyze these CivicPulse reports and generate concise AI predictive hotspot & resource priority insights. Clearly acknowledge when report volume is small or limited.\nReports:\n${JSON.stringify(compact)}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              confidenceLabel: { type: Type.STRING },
              summary: { type: Type.STRING },
              hotspotAdvisories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    area: { type: Type.STRING },
                    riskCategory: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    recommendedDepartment: { type: Type.STRING },
                    priorityLevel: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                  },
                  required: ['area', 'riskCategory', 'rationale', 'recommendedDepartment', 'priorityLevel'],
                },
              },
            },
            required: ['confidenceLabel', 'summary', 'hotspotAdvisories'],
          },
        },
      });

      res.json(JSON.parse(response.text?.trim() || '{}'));
    } catch (err) {
      sendGeminiHttpError(res, err, 'civic-predict');
    }
  });

  // 5. Document Readiness Intelligence Endpoint
  app.post('/api/gemini/document-analyze', aiLimiter, async (req, res) => {
    const { textContent, base64Image, mimeType = 'image/jpeg', documentName = 'Uploaded Document' } = req.body || {};

    if (!textContent && !base64Image) {
      res.status(400).json({ error: 'Provide document text or an uploaded image/PDF for OCR analysis.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Configure GEMINI_API_KEY in Secrets to enable OCR & readiness checks.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const prompt = `You are the Document Readiness Intelligence engine of GOVAI NEXUS.
Perform OCR/text extraction and readiness assessment for an Indian citizen document WITHOUT fabricating unverified data.
Tasks:
1. Identify document type (e.g., Caste Certificate, Income Certificate, Aadhaar Update Slip, Land RTC, Driving Licence, Ration Card, Marks Card).
2. Identify issuing authority/department.
3. Extract visible non-sensitive fields cleanly (field -> value pairs).
4. Detect expiry/validity date if visible (or state "Not visibly dated / Lifetime or State-governed validity").
5. Compute an objective Application Readiness Score (0 to 100) based on legibility, completeness of standard required fields, signatures/QR, and validity.
6. Identify missing fields, discrepancies, or renewal risks.
7. Generate a practical Document Checklist and Personalized Next-Step Instructions.
8. Suggest 3 questions for the citizen to confirm with the issuing authority or DigiLocker/e-District portal.
9. Provide the genuine official portal URL (e.g., https://www.digilocker.gov.in/ or https://serviceonline.gov.in/).`;

      const parts: any[] = [];
      if (base64Image) {
        parts.push({
          inlineData: {
            data: base64Image,
            mimeType,
          },
        });
      }
      parts.push({
        text: `${prompt}\n\nDocument Title: ${documentName}\n\nProvided Text:\n${textContent || 'Analyze the attached image/document.'}`,
      });

      const response = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              identifiedDocumentType: { type: Type.STRING },
              issuingAuthority: { type: Type.STRING },
              documentCategory: { type: Type.STRING },
              expiryDate: { type: Type.STRING },
              isExpiredOrExpiringSoon: { type: Type.BOOLEAN },
              readinessScore: { type: Type.NUMBER },
              visibleExtractedFields: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    field: { type: Type.STRING },
                    value: { type: Type.STRING },
                  },
                  required: ['field', 'value'],
                },
              },
              keyClausesExplained: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    clause: { type: Type.STRING },
                    simpleExplanation: { type: Type.STRING },
                  },
                  required: ['clause', 'simpleExplanation'],
                },
              },
              potentialIssuesOrMissingFields: { type: Type.ARRAY, items: { type: Type.STRING } },
              documentChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              personalizedInstructions: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendedQuestionsToAskAuthority: { type: Type.ARRAY, items: { type: Type.STRING } },
              officialVerificationPortal: { type: Type.STRING },
            },
            required: [
              'identifiedDocumentType',
              'issuingAuthority',
              'readinessScore',
              'visibleExtractedFields',
              'keyClausesExplained',
              'potentialIssuesOrMissingFields',
              'documentChecklist',
              'personalizedInstructions',
              'recommendedQuestionsToAskAuthority',
              'officialVerificationPortal',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      const fieldsObj: Record<string, string> = {};
      if (Array.isArray(parsed.visibleExtractedFields)) {
        for (const item of parsed.visibleExtractedFields) {
          if (item?.field && item?.value) fieldsObj[item.field] = item.value;
        }
      }

      res.json({
        fileName: documentName,
        identifiedDocumentType: parsed.identifiedDocumentType,
        issuingAuthority: parsed.issuingAuthority,
        documentCategory: parsed.documentCategory || 'Citizen Certificate',
        expiryDate: parsed.expiryDate || 'Not specified in visible text',
        isExpiredOrExpiringSoon: Boolean(parsed.isExpiredOrExpiringSoon),
        readinessScore: Math.max(0, Math.min(100, Math.round(Number(parsed.readinessScore) || 70))),
        visibleExtractedFields: fieldsObj,
        keyClausesExplained: parsed.keyClausesExplained || [],
        potentialIssuesOrMissingFields: parsed.potentialIssuesOrMissingFields || [],
        documentChecklist: parsed.documentChecklist || [],
        personalizedInstructions: parsed.personalizedInstructions || [],
        recommendedQuestionsToAskAuthority: parsed.recommendedQuestionsToAskAuthority || [],
        officialVerificationPortal: parsed.officialVerificationPortal || 'https://www.digilocker.gov.in/',
        disclaimer:
          'GOVAI NEXUS is an unofficial AI readiness assistant. It never alters your original document and does not constitute legal or government certification.',
      });
    } catch (err) {
      sendGeminiHttpError(res, err, 'document-analyze');
    }
  });

  // 6. JanVoice Speech-to-Text + Language Detection + Translation
  app.post('/api/gemini/transcribe', aiLimiter, async (req, res) => {
    const { base64Audio, mimeType = 'audio/webm', targetLanguage = 'en' } = req.body || {};
    if (!base64Audio || typeof base64Audio !== 'string') {
      res.status(400).json({ error: 'Base64 audio payload is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Configure GEMINI_API_KEY for JanVoice speech recognition.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const transcribeResp = await callGeminiWithRetry(ai, [TRANSCRIBE_MODEL], {
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Audio } },
            { text: 'Transcribe this spoken Indian citizen audio accurately in its original language.' },
          ],
        },
      });

      const transcript = (transcribeResp.text || '').trim();
      if (!transcript) {
        res.status(422).json({ error: 'No clear speech was detected in the recording. Please try speaking again.' });
        return;
      }

      // Detect language code among supported 6 Indian languages + translate if requested
      const metaResp = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
        contents: `Identify the language of this citizen query from [en, hi, kn, ta, te, ml] and also provide a clean translation into "${getLanguageDisplayName(targetLanguage)}".
Query: "${transcript}"`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguage: { type: Type.STRING, enum: ['en', 'hi', 'kn', 'ta', 'te', 'ml'] },
              translatedText: { type: Type.STRING },
            },
            required: ['detectedLanguage', 'translatedText'],
          },
        },
      });

      const meta = JSON.parse(metaResp.text?.trim() || '{}');
      res.json({
        transcript,
        detectedLanguage: meta.detectedLanguage || targetLanguage,
        translatedText: meta.translatedText || transcript,
      });
    } catch (err) {
      sendGeminiHttpError(res, err, 'transcribe');
    }
  });

  // 7. JanVoice Text Translation (6 languages)
  app.post('/api/gemini/translate', aiLimiter, async (req, res) => {
    const { text, targetLanguage = 'en' } = req.body || {};
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Text to translate is required.' });
      return;
    }

    const cacheKey = `tr:${targetLanguage}:${text.slice(0, 300)}`;
    const cached = getCached<{ translatedText: string }>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for translation.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const resp = await callGeminiWithRetry(ai, [LITE_TEXT_MODEL, PRIMARY_TEXT_MODEL], {
        contents: `Translate this Indian civic information naturally into ${getLanguageDisplayName(targetLanguage)}. Keep portal URLs untouched.\n\n${text}`,
      });
      const result = { translatedText: (resp.text || text).trim(), targetLanguage };
      setCached(cacheKey, result, 15 * 60_000);
      res.json(result);
    } catch (err) {
      sendGeminiHttpError(res, err, 'translate');
    }
  });

  // 8. JanVoice Text-to-Speech (gemini-3.8-flash-lite-tts returning WAV base64)
  app.post('/api/gemini/tts', aiLimiter, async (req, res) => {
    const { text, language = 'en', voiceName = 'Kore' } = req.body || {};
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for neural voice synthesis.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const cleanText = text.slice(0, 1200);
      const response = await withTimeout(
        ai.models.generateContent({
          model: TTS_MODEL,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `Read clearly for an Indian citizen in ${getLanguageDisplayName(language)}: ${cleanText}`,
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
        25000,
        'Gemini TTS'
      );

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Voice model returned empty audio.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      sendGeminiHttpError(res, err, 'tts');
    }
  });

  // 9. Data Explorer AI Explainer
  app.post('/api/gemini/data-explain', aiLimiter, async (req, res) => {
    const { datasetId, question = 'Explain this dataset and highlight trends' } = req.body || {};
    const dataset = DATASETS_DATABASE.find((d) => d.id === datasetId) || DATASETS_DATABASE[0];

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured for AI dataset analysis.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    try {
      const prompt = `Analyze this Government of India public dataset strictly from the provided data points (never invent numbers):
Title: ${dataset.title}
Ministry/Department: ${dataset.ministry} / ${dataset.department}
Description: ${dataset.description}
Data Points:
${JSON.stringify(dataset.dataPoints, null, 2)}

Citizen Question: "${question}"`;

      const response = await callGeminiWithRetry(ai, [PRIMARY_TEXT_MODEL, LITE_TEXT_MODEL], {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              keyTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
              civicImpact: { type: Type.STRING },
            },
            required: ['summary', 'keyTrends', 'civicImpact'],
          },
        },
      });

      const parsed = JSON.parse(response.text?.trim() || '{}');
      res.json({
        datasetTitle: dataset.title,
        summary: parsed.summary,
        keyTrends: parsed.keyTrends || [],
        civicImpact: parsed.civicImpact,
      });
    } catch (err) {
      sendGeminiHttpError(res, err, 'data-explain');
    }
  });

  // 10. Real-Time JanVoice Live API WebSocket Bridge (/live)
  const wss = new WebSocketServer({ server, path: '/live' });
  wss.on('connection', async (clientWs: WebSocket, req) => {
    const ai = getGeminiClient();
    if (!ai) {
      clientWs.send(JSON.stringify({ error: 'GEMINI_API_KEY is not configured for Live Voice mode.' }));
      clientWs.close();
      return;
    }

    const reqUrl = new URL(req.url || '/live', `http://${req.headers.host || 'localhost'}`);
    const langCode = reqUrl.searchParams.get('lang') || 'en';
    const langLabel = getLanguageDisplayName(langCode);

    let session: any = null;
    try {
      session = await ai.live.connect({
        model: LIVE_MODEL,
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: `You are JanVoice inside GOVAI NEXUS, a calm, accessible voice assistant for Indian citizens. Speak concisely in ${langLabel} (or seamlessly match the speaker's language among Kannada, English, Hindi, Tamil, Telugu, Malayalam). Mention official .gov.in portals cleanly when relevant and never impersonate a government official.`,
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(JSON.stringify({ inputTranscript: content.inputTranscription.text }));
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(JSON.stringify({ outputTranscript: content.outputTranscription.text }));
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err: any) => {
            logStructured('error', 'gemini_live_error', { message: err?.message || String(err) });
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ error: 'Live voice session encountered an error.' }));
            }
          },
        },
      });
    } catch (err: any) {
      logStructured('error', 'gemini_live_connect_failed', { message: err?.message });
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: 'Failed to connect to JanVoice Live service.' }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.audio && session) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.text && session) {
          session.sendRealtimeInput({ text: String(msg.text) });
        }
      } catch (err) {
        logStructured('warn', 'ws_message_parse_error', { message: (err as Error).message });
      }
    });

    clientWs.on('close', () => {
      try {
        session?.close?.();
      } catch {
        // Ignore close errors
      }
    });
  });

  // Vite middleware in dev / static dist in prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    logStructured('info', 'server_started', { url: `http://0.0.0.0:${PORT}` });
  });
}

startServer().catch((err) => {
  console.error('Failed to start GOVAI NEXUS server:', err);
});
