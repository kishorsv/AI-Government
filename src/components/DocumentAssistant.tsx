import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  RefreshCw,
  FileCheck,
  CalendarClock,
  ClipboardCheck,
  Compass,
  History,
} from 'lucide-react';
import { addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp, where } from 'firebase/firestore';
import { DocumentAnalysisResult, Language } from '../types';
import { useToast } from './Toast';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface DocumentAssistantProps {
  language: Language;
  onConsultAI?: (prompt: string) => void;
}

interface SavedAssessmentSummary {
  id: string;
  fileName: string;
  identifiedDocumentType: string;
  readinessScore: number;
  expiryDate?: string;
}

export const DocumentAssistant: React.FC<DocumentAssistantProps> = ({ onConsultAI }) => {
  const { showToast } = useToast();
  const { user, authReady } = useAuth();
  const [docText, setDocText] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<DocumentAnalysisResult | null>(null);
  const [savedHistory, setSavedHistory] = useState<SavedAssessmentSummary[]>([]);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const path = 'documentAssessments';
    (async () => {
      try {
        const q = query(
          collection(db, path),
          where('uid', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(5)
        );
        const snap = await getDocs(q);
        if (!active) return;
        const list: SavedAssessmentSummary[] = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({
            id: d.id,
            fileName: data.fileName,
            identifiedDocumentType: data.identifiedDocumentType,
            readinessScore: Number(data.readinessScore) || 0,
            expiryDate: data.expiryDate,
          });
        });
        setSavedHistory(list);
      } catch (err) {
        console.warn('Could not load recent document assessments:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const sampleTemplates = [
    {
      title: 'Income & Caste Certificate (Form F)',
      text: `GOVERNMENT OF KARNATAKA - REVENUE DEPARTMENT
CERTIFICATE NO: RD00382910293
ISSUED DATE: 12-07-2025
This is to certify that Sri/Kum RAJESH KUMAR S/o SURESH resides at Village Nelamangala, Bengaluru Rural.
Annual Family Income from all sources is determined to be Rs. 1,50,000/- (Rupees One Lakh Fifty Thousand Only).
Belongs to Category: Category-IIA (Backward Class).
Validity: This certificate is valid for a period of 5 years for educational fee concessions.
Digitally Signed by Tahsildar under Section 5 of Information Technology Act 2000.`,
    },
    {
      title: 'Aadhaar Address Update Acknowledgement',
      text: `UNIQUE IDENTIFICATION AUTHORITY OF INDIA (UIDAI)
UPDATE REQUEST NUMBER (URN): 0000/12345/98765
DATE OF REQUEST: 04-08-2026
Requested Service: Online Address Update via Supporting Document (Electricity Bill).
Fee Paid: Rs. 50 (Transaction ID: SBI981726354).
Current Status: Under Verification at UIDAI Backend Processing Center.`,
    },
    {
      title: 'Land RTC / Record of Rights (Pahani)',
      text: `DEPARTMENT OF REVENUE - BHOOMI MONITORING CELL
RECORD OF RIGHTS, TENANCY AND CROPS (RTC / FORM 16)
Survey No: 42/1B | Hissa: 2 | Total Extent: 2 Acres 14 Guntas
Owner / Kabjedar: RAMESH RAO
Liabilities / Encumbrance: Nil (Clean Title)
Digital Authentication: Validated by Government of Karnataka Bhoomi Engine.`,
    },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('File too large', 'Please upload an image, PDF, or text file under 10MB.', 'warning');
      return;
    }

    setDocFile(file);
    setErrorMsg(null);
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onload = () => {
        const resultStr = String(reader.result || '');
        const b64 = resultStr.includes(',') ? resultStr.split(',')[1] : resultStr;
        setBase64Image(b64);
      };
      reader.readAsDataURL(file);
    } else {
      setBase64Image(null);
      const reader = new FileReader();
      reader.onload = () => {
        setDocText(String(reader.result || ''));
      };
      reader.readAsText(file);
    }
  };

  const handleAnalyze = async (overrideText?: string) => {
    const textToProcess = overrideText ?? docText;
    if (!textToProcess.trim() && !base64Image) {
      setErrorMsg('Please upload a document image/PDF, paste certificate text, or pick a sample template.');
      showToast('No document provided', 'Upload a file or paste certificate wording first.', 'warning');
      return;
    }

    setErrorMsg(null);
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/gemini/document-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textContent: textToProcess,
          base64Image: overrideText ? null : base64Image,
          mimeType,
          documentName: docFile?.name || 'Citizen Government Document',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Document readiness analysis failed.');
      }

      setAnalysisResult(data);
      showToast('Document Readiness Checked', `Readiness Score: ${data.readinessScore ?? '--'}/100`, 'success');

      // Persist non-raw assessment metadata to Firestore when signed in
      if (user && user.emailVerified) {
        const path = 'documentAssessments';
        try {
          const docRef = await addDoc(collection(db, path), {
            uid: user.uid,
            fileName: String(data.fileName || 'Document').slice(0, 160),
            identifiedDocumentType: String(data.identifiedDocumentType || 'Certificate').slice(0, 160),
            issuingAuthority: String(data.issuingAuthority || 'Department').slice(0, 160),
            readinessScore: Math.max(0, Math.min(100, Number(data.readinessScore) || 0)),
            expiryDate: String(data.expiryDate || 'Not specified').slice(0, 80),
            missingFields: (data.potentialIssuesOrMissingFields || []).slice(0, 20).map((s: string) => String(s).slice(0, 240)),
            checklist: (data.documentChecklist || []).slice(0, 20).map((s: string) => String(s).slice(0, 240)),
            createdAt: serverTimestamp(),
          });
          setSavedHistory((prev) => [
            {
              id: docRef.id,
              fileName: data.fileName,
              identifiedDocumentType: data.identifiedDocumentType,
              readinessScore: data.readinessScore ?? 0,
              expiryDate: data.expiryDate,
            },
            ...prev.slice(0, 4),
          ]);
        } catch (fsErr) {
          handleFirestoreError(fsErr, OperationType.CREATE, path);
        }
      }
    } catch (e: any) {
      const msg = e?.message || 'Unable to analyze document.';
      setErrorMsg(msg);
      showToast('Document Analysis Error', msg, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const score = analysisResult?.readinessScore ?? 0;
  const scoreColor =
    score >= 80 ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' : score >= 55 ? 'text-amber-400 border-amber-500/40 bg-amber-500/10' : 'text-rose-400 border-rose-500/40 bg-rose-500/10';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Document Readiness Intelligence
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            AI-powered OCR extraction, expiry-date checks, missing-field detection, and application readiness scoring.
          </p>
        </div>

        <div className="text-xs text-amber-300 bg-amber-950/40 px-3.5 py-2 rounded-xl border border-amber-500/30 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Unofficial AI Readiness Check • Never alters originals or replaces govt verification</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl frosted-glass space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                1. Upload Document or Paste Text
              </span>
              <span className="text-[10px] text-slate-400 font-mono-data">JPG / PNG / PDF / TXT</span>
            </div>

            <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-700 hover:border-cyan-500/60 rounded-xl cursor-pointer bg-slate-950/60 transition-colors">
              <Upload className="w-6 h-6 text-cyan-400 mb-1.5" />
              <span className="text-xs font-semibold text-slate-200">
                {docFile ? docFile.name : 'Click to upload certificate image, PDF, or receipt'}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5">Original files stay local and are never modified</span>
              <input type="file" accept="image/*,.txt,.pdf" onChange={handleFileUpload} className="hidden" />
            </label>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">Or paste document text:</label>
              <textarea
                rows={5}
                value={docText}
                onChange={(e) => setDocText(e.target.value)}
                placeholder="Paste certificate wording, acknowledgement receipt number, or form details..."
                className="w-full p-3 bg-slate-950/75 border border-white/10 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono-data"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              onClick={() => handleAnalyze()}
              disabled={isAnalyzing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Running OCR & Readiness Assessment...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Run Document Readiness Check</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 rounded-2xl frosted-glass space-y-2.5">
            <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
              Sample Indian Citizen Records:
            </span>
            <div className="space-y-1.5">
              {sampleTemplates.map((template, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDocText(template.text);
                    setDocFile(null);
                    setBase64Image(null);
                    void handleAnalyze(template.text);
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-900 border border-white/10 hover:border-cyan-500/40 text-xs text-slate-200 hover:text-cyan-300 flex items-center justify-between transition-all cursor-pointer"
                >
                  <span className="font-medium">{template.title}</span>
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {savedHistory.length > 0 && (
            <div className="p-4 rounded-2xl frosted-glass space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <History className="w-3.5 h-3.5 text-cyan-400" />
                <span>Your Recent Saved Readiness Checks</span>
              </div>
              <div className="space-y-1.5">
                {savedHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-between text-xs"
                  >
                    <div className="truncate pr-2">
                      <div className="font-semibold text-white truncate">{item.identifiedDocumentType}</div>
                      <div className="text-[10px] text-slate-400 truncate">{item.fileName}</div>
                    </div>
                    <span className="font-mono-data font-bold text-cyan-300 shrink-0">
                      {item.readinessScore}/100
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Output Area */}
        <div className="lg:col-span-7 space-y-4">
          {analysisResult ? (
            <div className="p-6 rounded-2xl frosted-glass-elevated space-y-6">
              {/* Top Identification + Readiness Score */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {analysisResult.documentCategory || 'Identified Document'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono-data">
                      {analysisResult.issuingAuthority}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white">{analysisResult.identifiedDocumentType}</h3>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                    <CalendarClock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Validity / Expiry:</span>
                    <span className="font-semibold text-white">{analysisResult.expiryDate || 'Not stated'}</span>
                  </div>
                </div>

                <div className={`px-4 py-3 rounded-2xl border text-center shrink-0 ${scoreColor}`}>
                  <div className="text-[10px] uppercase font-bold tracking-wider opacity-85">
                    Readiness Score
                  </div>
                  <div className="text-2xl font-extrabold font-mono-data mt-0.5">{score}/100</div>
                </div>
              </div>

              {/* Extracted Fields */}
              {analysisResult.visibleExtractedFields &&
                Object.keys(analysisResult.visibleExtractedFields).length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      OCR Extracted Fields
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {Object.entries(analysisResult.visibleExtractedFields).map(([k, v]) => (
                        <div key={k} className="p-3 rounded-xl bg-slate-950/70 border border-white/10 text-xs">
                          <span className="text-slate-400 block text-[10px]">{k}</span>
                          <span className="font-semibold text-slate-100">{String(v)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Checklist & Personalized Instructions */}
              {((analysisResult.documentChecklist && analysisResult.documentChecklist.length > 0) ||
                (analysisResult.personalizedInstructions && analysisResult.personalizedInstructions.length > 0)) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysisResult.documentChecklist && analysisResult.documentChecklist.length > 0 && (
                    <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/25 space-y-2">
                      <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                        <ClipboardCheck className="w-3.5 h-3.5" /> Supporting Checklist
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {analysisResult.documentChecklist.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysisResult.personalizedInstructions && analysisResult.personalizedInstructions.length > 0 && (
                    <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/25 space-y-2">
                      <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5" /> Personalized Next Steps
                      </span>
                      <ol className="space-y-1.5 text-xs text-slate-200">
                        {analysisResult.personalizedInstructions.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono-data text-cyan-300 font-bold">{idx + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}

              {/* Clauses Simplified */}
              {analysisResult.keyClausesExplained?.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    Legal & Bureaucratic Clauses Explained
                  </span>
                  <div className="space-y-2">
                    {analysisResult.keyClausesExplained.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-950/70 border border-cyan-500/20 text-xs space-y-1">
                        <div className="font-mono-data text-cyan-300 text-[11px] font-bold">
                          &ldquo;{item.clause}&rdquo;
                        </div>
                        <p className="text-slate-300 leading-relaxed">{item.simpleExplanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Fields / Caveats */}
              {analysisResult.potentialIssuesOrMissingFields?.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Missing Fields & Renewal Caveats
                  </span>
                  <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 space-y-1.5">
                    {analysisResult.potentialIssuesOrMissingFields.map((issue, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Questions for Authority */}
              {analysisResult.recommendedQuestionsToAskAuthority?.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Questions to Ask Issuing Authority
                  </span>
                  <div className="space-y-1.5 text-xs text-slate-300">
                    {analysisResult.recommendedQuestionsToAskAuthority.map((q, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10 flex items-start gap-2">
                        <HelpCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{q}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Portal Verification Link & Disclaimer */}
              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={analysisResult.officialVerificationPortal || 'https://www.digilocker.gov.in/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 hover:bg-cyan-500/25 transition-colors"
                  >
                    <span>Verify on Official Portal / DigiLocker</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {onConsultAI && (
                    <button
                      onClick={() =>
                        onConsultAI(
                          `How do I renew or verify my ${analysisResult.identifiedDocumentType} from ${analysisResult.issuingAuthority}?`
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Ask AI Next Steps</span>
                    </button>
                  )}
                </div>

                <div className="text-[11px] text-slate-400 italic text-center sm:text-right">
                  {analysisResult.disclaimer}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-2xl frosted-glass text-center space-y-4">
              <FileCheck className="w-12 h-12 text-cyan-400/70 mx-auto" />
              <h4 className="text-base font-bold text-white">Document Readiness Intelligence Ready</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Upload a scanned certificate, paste official text, or select a sample document on the left to extract fields, verify expiry dates, compute your readiness score, and inspect required documents.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
