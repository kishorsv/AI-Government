import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  ExternalLink,
  Compass,
  FileCheck,
  Building2,
  RefreshCw,
  ArrowRight,
  BookmarkCheck,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ActionPlanResult, Language, UserProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import { db, generateSafeId, handleFirestoreError, OperationType } from '../lib/firebase';

interface ActionAgentProps {
  language: Language;
  userProfile: UserProfile;
  initialProblem?: string;
  initialLocation?: string;
  onOpenResolutionProof: () => void;
}

export const ActionAgent: React.FC<ActionAgentProps> = ({
  userProfile,
  initialProblem = '',
  initialLocation = '',
  onOpenResolutionProof,
}) => {
  const { user, signInWithGoogle } = useAuth();
  const { showToast } = useToast();

  const [problemText, setProblemText] = useState(initialProblem);
  const [locationText, setLocationText] = useState(initialLocation);
  const [stateName, setStateName] = useState(userProfile.state || 'Karnataka');
  const [district, setDistrict] = useState(userProfile.district || 'Bengaluru Urban');
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<ActionPlanResult | null>(null);
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [citizenConfirmed, setCitizenConfirmed] = useState(false);
  const [savedTrackingId, setSavedTrackingId] = useState<string | null>(null);

  useEffect(() => {
    if (initialProblem) setProblemText(initialProblem);
    if (initialLocation) setLocationText(initialLocation);
  }, [initialProblem, initialLocation]);

  const handleGeneratePlan = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!problemText.trim() || problemText.trim().length < 5) {
      showToast('Describe your problem', 'Enter at least a short sentence describing the issue.', 'warning');
      return;
    }

    setIsGenerating(true);
    setPlan(null);
    setCitizenConfirmed(false);
    setSavedTrackingId(null);

    try {
      const res = await fetch('/api/gemini/action-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemDescription: problemText,
          locationText,
          state: stateName,
          district,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Action Agent failed to generate plan.');

      setPlan(data);
      setDraftSubject(data.draftComplaint?.subject || '');
      setDraftBody(data.draftComplaint?.body || '');
      showToast('10-Step Action Plan Ready', 'Review and confirm before saving or opening external portal.', 'success');
    } catch (err: any) {
      showToast('Action Agent Error', err?.message || 'Unable to prepare action plan.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmAndSave = async () => {
    if (!plan) return;
    if (!citizenConfirmed) {
      showToast('Citizen Confirmation Required', 'Tick the confirmation checkbox to verify your draft details.', 'warning');
      return;
    }
    if (!user || !user.emailVerified) {
      showToast('Sign in required', 'Sign in with Google to persist your tracking ID.', 'warning');
      await signInWithGoogle();
      return;
    }

    const compId = generateSafeId('CMP');
    const trackingId = `GNX-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const path = `complaints/${compId}`;

    try {
      await setDoc(doc(db, 'complaints', compId), {
        uid: user.uid,
        trackingId,
        title: draftSubject.trim().slice(0, 160) || plan.problemSummary.slice(0, 160),
        category: plan.issueCategory.slice(0, 80),
        description: draftBody.trim().slice(0, 2000),
        locationText: locationText.trim().slice(0, 250) || `${district}, ${stateName}`,
        district: district.slice(0, 80),
        state: stateName.slice(0, 80),
        jurisdictionAuthority: `${plan.authorityLookup.department} (${plan.recommendedJurisdiction})`.slice(0, 200),
        officialPortalUrl: plan.officialSubmissionPortal.url.slice(0, 300),
        submissionMode: 'citizen_draft',
        status: 'ready_for_portal',
        repeatCount: 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'complaints', compId, 'history', generateSafeId('HIS')), {
        complaintId: compId,
        uid: user.uid,
        eventTitle: 'Action Agent Plan Confirmed by Citizen',
        details: `Draft prepared and saved under ${trackingId}. Ready for citizen submission on ${plan.officialSubmissionPortal.name}.`,
        createdAt: serverTimestamp(),
      });

      setSavedTrackingId(trackingId);
      showToast('Tracking Record Saved', `Tracking ID ${trackingId} created in ResolutionProof.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const examplePrompts = [
    'My area has a serious drainage blockage overflowing onto the main road for 5 days.',
    'Streetlights on our ward feeder road have been out for two weeks causing safety risks.',
    'Potable water pipeline leakage wasting water near our school junction.',
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-white/10 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-violet-500/15 border border-violet-500/30 text-violet-300">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              One-Problem-to-Action AI Agent
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Describe any civic or public-service issue once. GOVAI NEXUS categorizes it, maps the local jurisdiction authority, prepares a formal draft, and generates a tracked ResolutionProof plan.
          </p>
        </div>
      </div>

      {/* Problem Input Card */}
      <form onSubmit={handleGeneratePlan} className="p-6 rounded-3xl frosted-glass-elevated space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300">Describe Your Citizen or Civic Problem</label>
          <textarea
            rows={3}
            value={problemText}
            onChange={(e) => setProblemText(e.target.value)}
            placeholder="Example: My area has a serious drainage blockage overflowing near 2nd Main..."
            className="w-full p-3.5 rounded-2xl bg-slate-950/75 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((ex, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => setProblemText(ex)}
                className="text-[11px] px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 text-left cursor-pointer"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={locationText}
            onChange={(e) => setLocationText(e.target.value)}
            placeholder="Street / Ward / Landmark"
            className="px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
          />
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="District"
            className="px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
          />
          <input
            type="text"
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            placeholder="State"
            className="px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-white/10 text-xs text-white"
          />
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white preserve-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isGenerating ? 'Preparing 10-Step Action Plan...' : 'Generate Action Plan & Draft Complaint'}</span>
        </button>
      </form>

      {/* Generated 10-Step Workflow */}
      {plan && (
        <div className="space-y-6">
          {/* Jurisdiction & Duplicate Check Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl frosted-glass space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-cyan-400">Category &amp; Severity</span>
              <div className="text-base font-extrabold text-white">{plan.issueCategory}</div>
              <div className="text-xs text-amber-300 uppercase font-mono-data">Severity: {plan.severity}</div>
            </div>

            <div className="p-5 rounded-2xl frosted-glass space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> Jurisdiction Authority
              </span>
              <div className="text-sm font-bold text-white">{plan.authorityLookup.department}</div>
              <div className="text-xs text-slate-300">
                {plan.authorityLookup.officerRole} • {plan.recommendedJurisdiction}
              </div>
            </div>

            <div className="p-5 rounded-2xl frosted-glass space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-violet-300">Duplicate &amp; Evidence Check</span>
              <div className="text-xs text-slate-200">{plan.possibleDuplicateHint}</div>
            </div>
          </div>

          {/* Step-by-Step Timeline */}
          <div className="p-6 rounded-3xl frosted-glass space-y-4">
            <h3 className="text-base font-extrabold text-white">Guided Action Workflow</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {plan.actionSteps.map((st) => (
                <div key={st.stepNumber} className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono-data font-bold text-xs flex items-center justify-center shrink-0">
                    {st.stepNumber}
                  </span>
                  <div>
                    <div className="text-xs font-bold text-white">{st.title}</div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{st.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable Draft + Mandatory Citizen Confirmation Gate */}
          <div className="p-6 rounded-3xl frosted-glass-elevated border border-cyan-500/30 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-cyan-400" />
                <span>Review Complaint Draft &amp; Confirm Before Acting</span>
              </h3>
              <span className="text-[11px] font-semibold px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300">
                Requires Citizen Confirmation
              </span>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={draftSubject}
                onChange={(e) => setDraftSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs sm:text-sm font-bold text-white"
              />
              <textarea
                rows={5}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-200 leading-relaxed"
              />
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 cursor-pointer text-xs text-slate-200">
              <input
                type="checkbox"
                checked={citizenConfirmed}
                onChange={(e) => setCitizenConfirmed(e.target.checked)}
                className="mt-0.5 rounded accent-cyan-500"
              />
              <span>
                I confirm the location and complaint text above are accurate. I understand GOVAI NEXUS saves my tracking record locally and does not automatically submit to government portals without my direct action on {plan.officialSubmissionPortal.name}.
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleConfirmAndSave()}
                disabled={!citizenConfirmed}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>Confirm &amp; Save Tracking Record</span>
              </button>

              <a
                href={plan.officialSubmissionPortal.url || 'https://pgportal.gov.in/'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  void navigator.clipboard.writeText(`${draftSubject}\n\n${draftBody}`).catch(() => {})
                }
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-cyan-300 font-bold text-xs flex items-center gap-1.5"
              >
                <span>Copy Draft &amp; Open {plan.officialSubmissionPortal.name}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {savedTrackingId && (
                <button
                  type="button"
                  onClick={onOpenResolutionProof}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Track {savedTrackingId} in ResolutionProof</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{plan.disclaimer}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
