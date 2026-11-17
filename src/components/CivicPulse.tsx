import React, { useState, useEffect, useMemo } from 'react';
import {
  Radar,
  MapPin,
  Upload,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ThumbsUp,
  Compass,
  Layers,
  Search,
  RefreshCw,
  ShieldAlert,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  CivicCategory,
  CivicReport,
  CivicSeverity,
  CivicSourceType,
  Language,
} from '../types';
import { BASELINE_CIVIC_ADVISORIES, CIVIC_CATEGORY_LABELS } from '../data/portalsData';
import { useMapsConfig } from '../context/MapsConfigContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import {
  compressImageToDataUrl,
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface CivicPulseProps {
  language: Language;
  onEscalateToAgent?: (problemText: string, locationText: string) => void;
}

interface HotspotAdvisory {
  area: string;
  riskCategory: string;
  rationale: string;
  recommendedDepartment: string;
  priorityLevel: 'high' | 'medium' | 'low';
}

export const CivicPulse: React.FC<CivicPulseProps> = ({ language, onEscalateToAgent }) => {
  const { mapsApiKey } = useMapsConfig();
  const { user, signInWithGoogle } = useAuth();
  const { showToast } = useToast();

  const [liveReports, setLiveReports] = useState<CivicReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<CivicReport | null>(null);

  // Layer toggles clearly distinguishing source types
  const [showVerified, setShowVerified] = useState(true);
  const [showUnverified, setShowUnverified] = useState(true);
  const [showAiPredictions, setShowAiPredictions] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Issue Submission State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CivicCategory>('drainage_blockage');
  const [severity, setSeverity] = useState<CivicSeverity>('high');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Bengaluru Urban');
  const [stateName, setStateName] = useState('Karnataka');
  const [lat, setLat] = useState<number>(12.9716);
  const [lng, setLng] = useState<number>(77.5946);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isClassifying, setIsClassifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string>('');
  const [aiPriorityScore, setAiPriorityScore] = useState<number>(70);

  // Places Search State
  const [placeQuery, setPlaceQuery] = useState('');
  const [searchingPlace, setSearchingPlace] = useState(false);

  // AI Hotspot Prediction State
  const [hotspotResult, setHotspotResult] = useState<{
    confidenceLabel: string;
    summary: string;
    hotspotAdvisories: HotspotAdvisory[];
  } | null>(null);
  const [predictLoading, setPredictLoading] = useState(false);

  useEffect(() => {
    const path = 'civicReports';
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: CivicReport[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          items.push({
            id: docSnap.id,
            uid: d.uid,
            reporterName: d.reporterName,
            title: d.title,
            description: d.description,
            category: d.category,
            severity: d.severity,
            lat: Number(d.lat),
            lng: Number(d.lng),
            address: d.address,
            district: d.district,
            state: d.state,
            sourceType: d.sourceType,
            status: d.status,
            visibility: d.visibility,
            imagePreview: d.imagePreview,
            duplicateClusterId: d.duplicateClusterId,
            aiClassification: d.aiClassification,
            aiPriorityScore: d.aiPriorityScore,
            isRecurring: d.isRecurring,
            jurisdictionAuthority: d.jurisdictionAuthority,
            upvoteCount: Number(d.upvoteCount) || 1,
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
          });
        });
        setLiveReports(items);
      },
      (err) => {
        console.warn('CivicReports listener notice:', err);
      }
    );
    return () => unsub();
  }, []);

  const allReports = useMemo(() => {
    return [...liveReports, ...BASELINE_CIVIC_ADVISORIES];
  }, [liveReports]);

  const filteredReports = useMemo(() => {
    return allReports.filter((rep) => {
      if (rep.sourceType === 'verified' && !showVerified) return false;
      if (rep.sourceType === 'citizen_unverified' && !showUnverified) return false;
      if (rep.sourceType === 'ai_prediction' && !showAiPredictions) return false;
      if (categoryFilter !== 'All' && rep.category !== categoryFilter) return false;
      return true;
    });
  }, [allReports, showVerified, showUnverified, showAiPredictions, categoryFilter]);

  const categoryChartData = useMemo(() => {
    const counts: Record<string, number> = {
      water_leakage: 0,
      road_pothole: 0,
      drainage_blockage: 0,
      streetlight_failure: 0,
      waste_management: 0,
      service_interruption: 0,
    };
    filteredReports.forEach((r) => {
      counts[r.category] = (counts[r.category] || 0) + 1;
    });
    return Object.entries(counts).map(([key, count]) => ({
      name: CIVIC_CATEGORY_LABELS[key as CivicCategory]?.label.split(' ')[0] || key,
      count,
      key,
    }));
  }, [filteredReports]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      showToast('Location unavailable', 'Browser geolocation is not supported here.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLng = Number(pos.coords.longitude.toFixed(5));
        setLat(nextLat);
        setLng(nextLng);
        try {
          const res = await fetch(`/api/maps/geocode?lat=${nextLat}&lng=${nextLng}`);
          const data = await res.json();
          if (res.ok && data?.results?.[0]?.formatted_address) {
            setAddress(data.results[0].formatted_address);
          } else {
            setAddress(`GPS Coordinates: ${nextLat}, ${nextLng}`);
          }
        } catch {
          setAddress(`GPS Coordinates: ${nextLat}, ${nextLng}`);
        }
        showToast('Location captured', `${nextLat}, ${nextLng}`, 'success');
      },
      () => {
        showToast('Location permission denied', 'Enter your address or search a landmark instead.', 'warning');
      }
    );
  };

  const handlePlaceLookup = async () => {
    if (!placeQuery.trim()) return;
    setSearchingPlace(true);
    try {
      const res = await fetch('/api/maps/places-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textQuery: placeQuery.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Place search failed.');
      }
      const firstPlace = data?.places?.[0];
      if (firstPlace?.location) {
        setLat(firstPlace.location.latitude);
        setLng(firstPlace.location.longitude);
        setAddress(firstPlace.formattedAddress || firstPlace.displayName?.text || placeQuery);
        showToast('Location pinned', firstPlace.displayName?.text || firstPlace.formattedAddress, 'success');
      } else {
        showToast('No matching place found', 'Try adding city or pincode to your query.', 'info');
      }
    } catch (err: any) {
      showToast('Place lookup failed', err?.message || 'Unable to reach Places API.', 'warning');
    } finally {
      setSearchingPlace(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setImagePreview(compressed);
      showToast('Evidence photo ready', 'Compressed cleanly for secure submission.', 'success');
    } catch (err: any) {
      showToast('Image error', err?.message || 'Could not process image.', 'error');
    }
  };

  const handleAIClassify = async () => {
    if (!title.trim() || !description.trim()) {
      showToast('Enter issue details first', 'Provide a title and description for AI classification.', 'warning');
      return;
    }
    setIsClassifying(true);
    setDuplicateWarning(null);
    try {
      const nearbySummary = allReports
        .slice(0, 12)
        .map((r) => `[${r.category}] ${r.title} (${r.district}, ${r.address})`)
        .join(' | ');

      const res = await fetch('/api/gemini/civic-classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          address,
          district,
          state: stateName,
          existingSummary: nearbySummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'AI classification failed.');

      if (data.category) setCategory(data.category);
      if (data.severity) setSeverity(data.severity);
      if (typeof data.aiPriorityScore === 'number') setAiPriorityScore(data.aiPriorityScore);
      setAiNote(data.aiClassification || '');
      if (data.isLikelyDuplicate) {
        setDuplicateWarning(data.duplicateAssessment || 'Similar civic report exists nearby.');
      }
      showToast('AI Classification Ready', `Category: ${data.category} • Priority: ${data.aiPriorityScore}/100`, 'success');
    } catch (err: any) {
      showToast('AI Classify Error', err?.message || 'Classification unavailable.', 'error');
    } finally {
      setIsClassifying(false);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Sign in required', 'Sign in with Google to submit persistent CivicPulse reports.', 'warning');
      await signInWithGoogle();
      return;
    }
    if (!user.emailVerified) {
      showToast('Email verification required', 'Verified account required for database writes.', 'error');
      return;
    }

    if (title.trim().length < 3 || description.trim().length < 5 || !address.trim()) {
      showToast('Incomplete form', 'Title, description, and location address are required.', 'warning');
      return;
    }

    setIsSubmitting(true);
    const reportId = generateSafeId('REP');
    const path = `civicReports/${reportId}`;
    const clampedLat = Math.max(6, Math.min(37, Number(lat) || 12.9716));
    const clampedLng = Math.max(68, Math.min(97, Number(lng) || 77.5946));
    const authority = CIVIC_CATEGORY_LABELS[category]?.authority || 'Municipal Civic Authority';

    try {
      const payload: Record<string, any> = {
        uid: user.uid,
        reporterName: (user.displayName || 'Citizen').slice(0, 100),
        title: title.trim().slice(0, 160),
        description: description.trim().slice(0, 1500),
        category,
        severity,
        lat: clampedLat,
        lng: clampedLng,
        address: address.trim().slice(0, 300),
        district: district.trim().slice(0, 80),
        state: stateName.trim().slice(0, 80),
        sourceType: 'citizen_unverified',
        status: 'reported',
        visibility: 'public',
        duplicateClusterId: `cluster-${district.toLowerCase().replace(/[^a-z0-9]/g, '')}-${category}`.slice(0, 100),
        aiClassification: (aiNote || `Citizen Report (${category})`).slice(0, 400),
        aiPriorityScore: Math.max(0, Math.min(100, Number(aiPriorityScore) || 70)),
        isRecurring: Boolean(duplicateWarning),
        jurisdictionAuthority: authority.slice(0, 160),
        upvoteCount: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (imagePreview) {
        payload.imagePreview = imagePreview.slice(0, 179000);
      }

      await setDoc(doc(db, 'civicReports', reportId), payload);

      const entryId = generateSafeId('EVT');
      await setDoc(doc(db, 'civicReports', reportId, 'timeline', entryId), {
        reportId,
        uid: user.uid,
        authorName: (user.displayName || 'Citizen').slice(0, 100),
        reportVisibility: 'public',
        actionType: 'reported',
        note: 'Initial citizen report logged on CivicPulse (pending official verification).',
        statusAfter: 'reported',
        createdAt: serverTimestamp(),
      });

      showToast('Report Logged on CivicPulse', 'Marked as Unverified Citizen Report until official inspection.', 'success');
      setTitle('');
      setDescription('');
      setImagePreview('');
      setDuplicateWarning(null);
      setAiNote('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpvote = async (report: CivicReport) => {
    if (report.id.startsWith('baseline-')) {
      showToast('Baseline Reference Item', 'Only live citizen reports can be upvoted directly.', 'info');
      return;
    }
    if (!user) {
      showToast('Sign in required', 'Sign in to confirm/upvote recurring civic issues.', 'warning');
      return;
    }
    const path = `civicReports/${report.id}`;
    try {
      await updateDoc(doc(db, 'civicReports', report.id), {
        upvoteCount: (Number(report.upvoteCount) || 1) + 1,
        updatedAt: serverTimestamp(),
      });
      showToast('Confirmed recurring issue', 'Citizen support count incremented.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleRunPredictions = async () => {
    setPredictLoading(true);
    try {
      const res = await fetch('/api/gemini/civic-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reports: allReports }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Predictive analysis failed.');
      setHotspotResult(data);
      showToast('AI Hotspot Analysis Updated', 'Predictions are labeled clearly as AI advisories.', 'success');
    } catch (err: any) {
      showToast('Predictive Analysis Error', err?.message || 'Unable to run hotspot analysis.', 'error');
    } finally {
      setPredictLoading(false);
    }
  };

  const getPinStyle = (srcType: CivicSourceType) => {
    if (srcType === 'verified') return { bg: '#10b981', border: '#064e3b', label: 'Verified Report' };
    if (srcType === 'ai_prediction') return { bg: '#8b5cf6', border: '#4c1d95', label: 'AI Prediction' };
    return { bg: '#f59e0b', border: '#78350f', label: 'Unverified Citizen Report' };
  };

  const mapCenter = useMemo(() => {
    if (selectedReport) return { lat: selectedReport.lat, lng: selectedReport.lng };
    return { lat, lng };
  }, [selectedReport, lat, lng]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Radar className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              CivicPulse — Predictive Civic Intelligence
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Report water leakage, potholes, drainage blockage, streetlights, waste, or service interruptions with geographic clustering and transparent verification states.
          </p>
        </div>

        <button
          onClick={() => void handleRunPredictions()}
          disabled={predictLoading}
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white preserve-white text-xs font-bold flex items-center gap-2 self-start lg:self-auto cursor-pointer disabled:opacity-50"
        >
          {predictLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>Generate AI Hotspot Predictions</span>
        </button>
      </div>

      {/* Layer Legend & Filter Controls */}
      <div className="p-4 rounded-2xl frosted-glass flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-cyan-400" /> Data Layers:
          </span>
          <button
            onClick={() => setShowVerified(!showVerified)}
            className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              showVerified
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span>Verified Reports ({allReports.filter((r) => r.sourceType === 'verified').length})</span>
          </button>

          <button
            onClick={() => setShowUnverified(!showUnverified)}
            className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              showUnverified
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span>
              Unverified Citizen Reports ({allReports.filter((r) => r.sourceType === 'citizen_unverified').length})
            </span>
          </button>

          <button
            onClick={() => setShowAiPredictions(!showAiPredictions)}
            className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
              showAiPredictions
                ? 'bg-violet-500/15 border-violet-500/40 text-violet-300'
                : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-violet-400" />
            <span>AI Predictions ({allReports.filter((r) => r.sourceType === 'ai_prediction').length})</span>
          </button>
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
        >
          <option value="All">All Infrastructure Categories</option>
          {Object.entries(CIVIC_CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      {/* Main Split: Interactive Map + Report Submission */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Google Map + Chart (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl frosted-glass">
            {mapsApiKey ? (
              <div className="h-[460px] w-full">
                <APIProvider apiKey={mapsApiKey} language={language} region="IN">
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={{ lat: 19.076, lng: 76.8777 }}
                    center={mapCenter}
                    defaultZoom={5}
                    gestureHandling="greedy"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    className="w-full h-full"
                  >
                    {filteredReports.map((rep) => {
                      const style = getPinStyle(rep.sourceType);
                      return (
                        <AdvancedMarker
                          key={rep.id}
                          position={{ lat: rep.lat, lng: rep.lng }}
                          onClick={() => setSelectedReport(rep)}
                          title={`${style.label}: ${rep.title}`}
                        >
                          <Pin background={style.bg} borderColor={style.border} glyphColor="#ffffff" />
                        </AdvancedMarker>
                      );
                    })}

                    {selectedReport && (
                      <InfoWindow
                        position={{ lat: selectedReport.lat, lng: selectedReport.lng }}
                        onCloseClick={() => setSelectedReport(null)}
                      >
                        <div className="p-1 max-w-xs text-slate-900 space-y-1.5">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                            {getPinStyle(selectedReport.sourceType).label}
                          </div>
                          <div className="font-bold text-sm leading-snug">{selectedReport.title}</div>
                          <div className="text-xs text-slate-600">{selectedReport.address}</div>
                          <div className="text-xs text-slate-700">{selectedReport.description}</div>
                          <div className="text-[11px] font-semibold text-slate-800">
                            Authority: {selectedReport.jurisdictionAuthority || 'Local Body'}
                          </div>
                        </div>
                      </InfoWindow>
                    )}
                  </GoogleMap>
                </APIProvider>
              </div>
            ) : (
              <div className="h-[320px] flex flex-col items-center justify-center p-6 text-center space-y-2">
                <MapPin className="w-10 h-10 text-cyan-400" />
                <div className="text-sm font-bold text-white">Interactive Google Map Requires API Key</div>
                <p className="text-xs text-slate-400 max-w-md">
                  Reports and geo-clusters remain fully functional below. Configure Google Maps Platform key to render the live tile layer.
                </p>
              </div>
            )}
          </div>

          {/* Trend & Category Distribution Chart */}
          <div className="p-5 rounded-3xl frosted-glass space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Infrastructure Issue Distribution</h3>
              <span className="text-[11px] text-slate-400 font-mono-data">
                Live + Reference Baseline ({filteredReports.length} items)
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1630',
                      border: '1px solid rgba(56,189,248,0.3)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {categoryChartData.map((_, i) => (
                      <Cell key={i} fill={i % 2 === 0 ? '#22d3ee' : '#8b5cf6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Report Issue Form (5 cols) */}
        <form onSubmit={handleSubmitReport} className="lg:col-span-5 p-6 rounded-3xl frosted-glass-elevated space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-white">Submit Citizen Infrastructure Issue</h3>
              <p className="text-[11px] text-slate-400">
                Tagged as Unverified Citizen Report until official confirmation
              </p>
            </div>
          </div>

          {/* Search Address / GPS */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Location &amp; Address</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder="Search landmark or street in India..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => void handlePlaceLookup()}
                disabled={searchingPlace}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{searchingPlace ? '...' : 'Pin'}</span>
              </button>
              <button
                type="button"
                onClick={handleLocateMe}
                className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-semibold text-cyan-300 flex items-center gap-1 cursor-pointer"
                title="Use GPS location"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>GPS</span>
              </button>
            </div>

            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Exact street / ward / landmark address"
              required
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District"
                required
                className="px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
              />
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                required
                className="px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Issue Summary &amp; Details</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Overflowing stormwater drain near Bus Stop"
              required
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe duration, severity, and safety impact..."
              required
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void handleAIClassify()}
              disabled={isClassifying}
              className="px-3.5 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {isClassifying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>AI Classify &amp; Check Duplicates</span>
            </button>
            <span className="text-[11px] font-mono-data text-cyan-300">Priority: {aiPriorityScore}/100</span>
          </div>

          {duplicateWarning && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>Possible Duplicate Cluster: {duplicateWarning}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CivicCategory)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
              >
                {Object.entries(CIVIC_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as CivicSeverity)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Photo Evidence Upload */}
          <label className="flex items-center justify-between p-3 rounded-xl border border-dashed border-white/20 bg-slate-950/50 hover:border-cyan-400 cursor-pointer text-xs text-slate-300">
            <span className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>{imagePreview ? 'Photo attached (compressed JPEG)' : 'Attach issue photo (optional)'}</span>
            </span>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>

          {imagePreview && (
            <img
              src={imagePreview}
              alt="Civic report preview"
              className="w-full h-32 object-cover rounded-xl border border-white/10"
            />
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs sm:text-sm shadow-lg cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Saving Report...' : user ? 'Submit CivicPulse Report' : 'Sign In & Submit Report'}
          </button>
        </form>
      </div>

      {/* AI Predictive Hotspot Advisories */}
      {hotspotResult && (
        <div className="p-6 rounded-3xl bg-violet-950/25 border border-violet-500/35 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-300" />
              <h3 className="text-lg font-extrabold text-white">AI-Generated Predictive Hotspot Advisories</h3>
            </div>
            <span className="text-xs px-3 py-1 rounded-lg bg-violet-500/20 border border-violet-500/30 text-violet-200 font-semibold">
              {hotspotResult.confidenceLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">{hotspotResult.summary}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hotspotResult.hotspotAdvisories.map((adv, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-950/60 border border-violet-500/25 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{adv.area}</span>
                  <span className="uppercase font-mono-data text-[10px] px-2 py-0.5 rounded bg-violet-500/20 text-violet-300">
                    {adv.priorityLevel}
                  </span>
                </div>
                <div className="text-violet-300 font-semibold">{adv.riskCategory}</div>
                <p className="text-slate-400 leading-relaxed">{adv.rationale}</p>
                <div className="text-[11px] text-slate-300 pt-1 border-t border-white/10">
                  Dept: {adv.recommendedDepartment}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CivicPulse Reports Feed */}
      <div className="space-y-4">
        <h3 className="text-lg font-extrabold text-white">Recent Reports &amp; Advisories ({filteredReports.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReports.map((rep) => {
            const style = getPinStyle(rep.sourceType);
            return (
              <div key={rep.id} className="frosted-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                        rep.sourceType === 'verified'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : rep.sourceType === 'ai_prediction'
                          ? 'bg-violet-500/15 border-violet-500/35 text-violet-300'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      {style.label}
                    </span>
                    <span className="text-[11px] font-mono-data text-slate-400 capitalize">{rep.severity}</span>
                  </div>

                  <h4 className="font-bold text-sm text-white leading-snug">{rep.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2">{rep.description}</p>

                  {rep.imagePreview && (
                    <img
                      src={rep.imagePreview}
                      alt={rep.title}
                      className="w-full h-28 object-cover rounded-xl border border-white/10"
                    />
                  )}

                  <div className="text-[11px] text-slate-300 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      {rep.address} ({rep.district})
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    onClick={() => void handleUpvote(rep)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="font-mono-data">{rep.upvoteCount}</span>
                  </button>

                  {onEscalateToAgent && (
                    <button
                      onClick={() => onEscalateToAgent(`${rep.title}. ${rep.description}`, rep.address)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Draft Action Plan</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
