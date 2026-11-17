import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  MapPin,
  Layers,
  ShieldAlert,
  TrendingUp,
  LogIn,
  Building2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { SERVICES_DATABASE } from '../data/servicesData';
import { DATASETS_DATABASE } from '../data/datasetsData';
import { BASELINE_CIVIC_ADVISORIES, CIVIC_CATEGORY_LABELS } from '../data/portalsData';
import { CivicCategory, CivicReport, CivicStatus, ComplaintRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface FeedbackAggregate {
  schemeId: string;
  schemeName: string;
  category: string;
  rating: 'up' | 'down';
}

export const AdminDashboard: React.FC = () => {
  const { user, isAdmin, signingIn, signInWithGoogle } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'intelligence' | 'civic_moderation' | 'schemes' | 'sources' | 'system'>('intelligence');
  const [liveReports, setLiveReports] = useState<CivicReport[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [feedbackRows, setFeedbackRows] = useState<FeedbackAggregate[]>([]);
  const [docCount, setDocCount] = useState<number>(0);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string>('NIC Domain Whitelist Active');

  const fetchIntelligenceData = async () => {
    setIsLoadingData(true);
    try {
      const publicCivicQ = query(
        collection(db, 'civicReports'),
        where('visibility', '==', 'public'),
        limit(100)
      );
      const civicSnap = await getDocs(publicCivicQ);
      const fetchedReports: CivicReport[] = [];
      civicSnap.forEach((d) => fetchedReports.push({ id: d.id, ...(d.data() as any) }));
      setLiveReports(fetchedReports);

      if (isAdmin && user) {
        const [compSnap, fbSnap, docsSnap] = await Promise.all([
          getDocs(query(collection(db, 'complaints'), limit(100))),
          getDocs(query(collection(db, 'schemeFeedback'), limit(150))),
          getDocs(query(collection(db, 'documentAssessments'), limit(100))),
        ]);
        const cRows: ComplaintRecord[] = [];
        compSnap.forEach((d) => cRows.push({ id: d.id, ...(d.data() as any) }));
        setComplaints(cRows);

        const fRows: FeedbackAggregate[] = [];
        fbSnap.forEach((d) => fRows.push(d.data() as FeedbackAggregate));
        setFeedbackRows(fRows);
        setDocCount(docsSnap.size);
      }
      setSyncStatus('Resource Intelligence refreshed from live Firestore & verified catalog');
    } catch (err) {
      console.error('Failed loading intelligence data:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    void fetchIntelligenceData();
  }, [isAdmin, user]);

  const combinedReports = useMemo(() => {
    const map = new Map<string, CivicReport>();
    BASELINE_CIVIC_ADVISORIES.forEach((r) => map.set(r.id, r));
    liveReports.forEach((r) => map.set(r.id, r));
    return Array.from(map.values());
  }, [liveReports]);

  // District / State Geographic Clusters
  const geographicClusters = useMemo(() => {
    const clusters: Record<string, { region: string; total: number; criticalHigh: number; recurring: number }> = {};
    combinedReports.forEach((r) => {
      const key = `${r.district}, ${r.state}`;
      if (!clusters[key]) {
        clusters[key] = { region: key, total: 0, criticalHigh: 0, recurring: 0 };
      }
      clusters[key].total += 1;
      if (r.severity === 'high' || r.severity === 'critical') clusters[key].criticalHigh += 1;
      if (r.isRecurring) clusters[key].recurring += 1;
    });
    return Object.values(clusters).sort((a, b) => b.total - a.total);
  }, [combinedReports]);

  // Department-wise Issue Summary
  const departmentSummary = useMemo(() => {
    const map: Record<string, { dept: string; count: number; avgPriority: number; totalPriority: number }> = {};
    combinedReports.forEach((r) => {
      const meta = CIVIC_CATEGORY_LABELS[r.category as CivicCategory];
      const deptName = r.jurisdictionAuthority || meta?.authority || r.category;
      const shortDept = deptName.split('/')[0].trim().slice(0, 30);
      if (!map[shortDept]) {
        map[shortDept] = { dept: shortDept, count: 0, avgPriority: 0, totalPriority: 0 };
      }
      map[shortDept].count += 1;
      map[shortDept].totalPriority += Number(r.aiPriorityScore || 55);
      map[shortDept].avgPriority = Math.round(map[shortDept].totalPriority / map[shortDept].count);
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [combinedReports]);

  // Scheme Demand & Relevance Analytics
  const schemeDemandStats = useMemo(() => {
    const catCount: Record<string, { category: string; schemes: number; upvotes: number; downvotes: number }> = {};
    SCHEMES_DATABASE.forEach((s) => {
      if (!catCount[s.category]) {
        catCount[s.category] = { category: s.category, schemes: 0, upvotes: 0, downvotes: 0 };
      }
      catCount[s.category].schemes += 1;
    });
    feedbackRows.forEach((fb) => {
      if (!catCount[fb.category]) {
        catCount[fb.category] = { category: fb.category, schemes: 0, upvotes: 0, downvotes: 0 };
      }
      if (fb.rating === 'up') catCount[fb.category].upvotes += 1;
      else catCount[fb.category].downvotes += 1;
    });
    return Object.values(catCount).sort((a, b) => b.upvotes - a.upvotes || b.schemes - a.schemes);
  }, [feedbackRows]);

  // Resource Priority Recommendations derived from live clusters & repeat complaints
  const priorityRecommendations = useMemo(() => {
    const recs: { title: string; reason: string; priority: 'HIGH' | 'MEDIUM' }[] = [];
    geographicClusters.slice(0, 3).forEach((c) => {
      if (c.criticalHigh > 0 || c.recurring > 0) {
        recs.push({
          title: `Dispatch Field Inspection — ${c.region}`,
          reason: `${c.total} active reports (${c.criticalHigh} high/critical, ${c.recurring} recurring markers).`,
          priority: c.criticalHigh >= 2 || c.recurring >= 1 ? 'HIGH' : 'MEDIUM',
        });
      }
    });
    const repeatedComplaints = complaints.filter((c) => c.repeatCount > 1 || c.status === 'reassessment_requested');
    if (repeatedComplaints.length > 0) {
      recs.push({
        title: `Review ${repeatedComplaints.length} Escalated / Repeated Grievances`,
        reason: 'Citizens flagged unresolved issues via ResolutionProof requesting supervisor reassessment.',
        priority: 'HIGH',
      });
    }
    if (recs.length === 0) {
      recs.push({
        title: 'Maintain Baseline Monitoring Across Indexed Districts',
        reason: 'Combined catalog and public citizen submissions show no unaddressed critical clusters.',
        priority: 'MEDIUM',
      });
    }
    return recs;
  }, [complaints, geographicClusters]);

  const handleModerateReport = async (
    report: CivicReport,
    updates: { sourceType?: CivicReport['sourceType']; status?: CivicStatus }
  ) => {
    if (!isAdmin || !user) return;
    if (report.id.startsWith('baseline-')) {
      showToast('Reference Baseline', 'System reference baselines cannot be mutated directly.', 'info');
      return;
    }
    setUpdatingId(report.id);
    const path = `civicReports/${report.id}`;
    try {
      await updateDoc(doc(db, 'civicReports', report.id), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      setLiveReports((prev) =>
        prev.map((r) => (r.id === report.id ? { ...r, ...updates } : r))
      );
      showToast('Report updated', `${report.title} moderation saved.`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setUpdatingId(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="p-8 rounded-3xl frosted-glass-elevated border border-amber-500/30 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white">
              Government Resource Intelligence — Authorized Access Only
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              Administrative analytics, citizen grievance aggregation, and CivicPulse report verification require an authorized administrator account verified by Google Sign-In.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 text-xs text-slate-400 max-w-lg mx-auto">
            {user
              ? `Signed in as ${user.email}. This account holds standard Citizen privileges and cannot view private user collections or mutate public verification flags.`
              : 'No active administrator session detected. Sign in with an authorized account to unlock Resource Intelligence.'}
          </div>
          {!user && (
            <button
              onClick={() => void signInWithGoogle()}
              disabled={signingIn}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs inline-flex items-center gap-2 transition-all shadow-lg cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{signingIn ? 'Verifying...' : 'Admin Sign In with Google'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-cyan-950/40 border border-emerald-500/30 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Government Resource Intelligence Console
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              RBAC Verified ({user?.email}) · Live Firestore clusters, scheme demand patterns, and district gap analytics.
            </p>
          </div>
        </div>

        <button
          onClick={() => void fetchIntelligenceData()}
          disabled={isLoadingData}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md self-start sm:self-auto disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
          <span>{isLoadingData ? 'Refreshing...' : 'Refresh Live Telemetry'}</span>
        </button>
      </div>

      {/* Live + Catalog Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl frosted-card space-y-1">
          <div className="text-xs text-slate-400 font-medium">Public Civic Reports</div>
          <div className="text-2xl font-black text-white">{liveReports.length}</div>
          <div className="text-[10px] text-cyan-400 font-mono-data">
            + {BASELINE_CIVIC_ADVISORIES.length} Baseline Refs
          </div>
        </div>
        <div className="p-4 rounded-xl frosted-card space-y-1">
          <div className="text-xs text-slate-400 font-medium">Citizen Complaints</div>
          <div className="text-2xl font-black text-white">{complaints.length}</div>
          <div className="text-[10px] text-amber-400 font-mono-data">
            {complaints.filter((c) => c.repeatCount > 1).length} Repeated/Escalated
          </div>
        </div>
        <div className="p-4 rounded-xl frosted-card space-y-1">
          <div className="text-xs text-slate-400 font-medium">Scheme Ratings</div>
          <div className="text-2xl font-black text-white">{feedbackRows.length}</div>
          <div className="text-[10px] text-emerald-400 font-mono-data">
            {feedbackRows.filter((f) => f.rating === 'up').length} Relevant Votes
          </div>
        </div>
        <div className="p-4 rounded-xl frosted-card space-y-1">
          <div className="text-xs text-slate-400 font-medium">Document Checks</div>
          <div className="text-2xl font-black text-white">{docCount}</div>
          <div className="text-[10px] text-violet-400 font-mono-data">Readiness Audits</div>
        </div>
        <div className="p-4 rounded-xl frosted-card space-y-1">
          <div className="text-xs text-slate-400 font-medium">Indexed Records</div>
          <div className="text-2xl font-black text-emerald-400">
            {SCHEMES_DATABASE.length + SERVICES_DATABASE.length}
          </div>
          <div className="text-[10px] text-slate-400 font-mono-data">
            {DATASETS_DATABASE.length} OGD Datasets
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto">
        {[
          { id: 'intelligence', label: 'Resource Intelligence & Clusters' },
          { id: 'civic_moderation', label: `CivicPulse Verification (${liveReports.length})` },
          { id: 'schemes', label: `Schemes Catalog (${SCHEMES_DATABASE.length})` },
          { id: 'sources', label: 'Domain Whitelist' },
          { id: 'system', label: 'AI Safety Guardrails' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'intelligence' && (
        <div className="space-y-6">
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Analytics combine live citizen submissions stored in Firestore ({liveReports.length} reports, {complaints.length} complaints) with {BASELINE_CIVIC_ADVISORIES.length} labeled civic baseline advisories. Incomplete or baseline points are marked clearly.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Department Workload Chart */}
            <div className="lg:col-span-7 p-6 rounded-2xl frosted-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-cyan-400" />
                  Department-Wise Issue Concentration
                </h3>
                <span className="text-[11px] font-mono-data text-slate-400">{syncStatus}</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentSummary} margin={{ top: 10, right: 10, left: -15, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="dept" tick={{ fill: '#94a3b8', fontSize: 10 }} interval={0} angle={-12} textAnchor="end" />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0b1630',
                        borderColor: 'rgba(34,211,238,0.3)',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Active Issues" radius={[6, 6, 0, 0]}>
                      {departmentSummary.map((_, idx) => (
                        <Cell key={idx} fill={idx % 2 === 0 ? '#22d3ee' : '#8b5cf6'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Priority Resource Recommendations */}
            <div className="lg:col-span-5 p-6 rounded-2xl frosted-card space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Resource Priority Recommendations
              </h3>
              <div className="space-y-3">
                {priorityRecommendations.map((rec, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{rec.title}</span>
                      <span
                        className={`text-[10px] font-mono-data font-bold px-2 py-0.5 rounded ${
                          rec.priority === 'HIGH'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        }`}
                      >
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{rec.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Geographic Clusters Table */}
            <div className="p-6 rounded-2xl frosted-card space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                District-Level Service Gaps & Clusters
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-400 border-b border-white/10">
                    <tr>
                      <th className="py-2 pr-3">District / State</th>
                      <th className="py-2 pr-3">Reports</th>
                      <th className="py-2 pr-3">High/Critical</th>
                      <th className="py-2">Recurring</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300">
                    {geographicClusters.map((c, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 pr-3 font-semibold text-white">{c.region}</td>
                        <td className="py-2.5 pr-3 font-mono-data">{c.total}</td>
                        <td className="py-2.5 pr-3 font-mono-data text-amber-300">{c.criticalHigh}</td>
                        <td className="py-2.5 font-mono-data text-cyan-300">{c.recurring}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Scheme Demand Patterns */}
            <div className="p-6 rounded-2xl frosted-card space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-violet-400" />
                Scheme Category Coverage & Demand Feedback
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-400 border-b border-white/10">
                    <tr>
                      <th className="py-2 pr-3">Welfare Category</th>
                      <th className="py-2 pr-3">Indexed Schemes</th>
                      <th className="py-2 pr-3">Relevant Votes</th>
                      <th className="py-2">Low Relevance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300">
                    {schemeDemandStats.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 pr-3 font-semibold text-white">{row.category}</td>
                        <td className="py-2.5 pr-3 font-mono-data">{row.schemes}</td>
                        <td className="py-2.5 pr-3 font-mono-data text-emerald-400">+{row.upvotes}</td>
                        <td className="py-2.5 font-mono-data text-rose-400">-{row.downvotes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'civic_moderation' && (
        <div className="rounded-2xl frosted-card overflow-hidden">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Live Citizen CivicPulse Submissions ({liveReports.length})
            </span>
            <span className="text-[11px] text-slate-400">
              Admin verification updates sourceType cleanly in Firestore
            </span>
          </div>
          {liveReports.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              No citizen-submitted reports in Firestore yet. Submit a test report inside the CivicPulse module to moderate it here.
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {liveReports.map((rep) => (
                <div key={rep.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white">{rep.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-cyan-300 font-mono-data">
                        {rep.sourceType}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono-data">
                        {rep.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {rep.address} ({rep.district}, {rep.state}) · Severity: {rep.severity} · Upvotes: {rep.upvoteCount}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {rep.sourceType !== 'verified' && (
                      <button
                        disabled={updatingId === rep.id}
                        onClick={() =>
                          void handleModerateReport(rep, { sourceType: 'verified', status: 'under_review' })
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        Mark Verified
                      </button>
                    )}
                    {rep.status !== 'in_progress' && rep.status !== 'resolved' && (
                      <button
                        disabled={updatingId === rep.id}
                        onClick={() => void handleModerateReport(rep, { status: 'in_progress' })}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        Mark In Progress
                      </button>
                    )}
                    {rep.status !== 'resolved' && rep.status !== 'closed_verified' && (
                      <button
                        disabled={updatingId === rep.id}
                        onClick={() => void handleModerateReport(rep, { status: 'resolved' })}
                        className="px-3 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/40 text-violet-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'schemes' && (
        <div className="rounded-2xl frosted-card overflow-hidden">
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Live Verified Scheme Catalog ({SCHEMES_DATABASE.length})
            </span>
            <span className="text-xs text-emerald-400 font-mono-data">{syncStatus}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-white/10">
                <tr>
                  <th className="p-3">Scheme Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Level / State</th>
                  <th className="p-3">Official Domain</th>
                  <th className="p-3">Audit Method</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {SCHEMES_DATABASE.map((scheme) => (
                  <tr key={scheme.id} className="hover:bg-white/5">
                    <td className="p-3 font-semibold text-white">{scheme.name}</td>
                    <td className="p-3">{scheme.category}</td>
                    <td className="p-3">{scheme.level} ({scheme.applicableState || 'All India'})</td>
                    <td className="p-3 font-mono-data text-cyan-300">{scheme.officialSource.domain}</td>
                    <td className="p-3 font-mono-data text-emerald-400">{scheme.officialSource.verificationMethod}</td>
                    <td className="p-3 text-right">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        AUDITED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'sources' && (
        <div className="p-6 rounded-2xl frosted-card space-y-4">
          <h3 className="font-bold text-sm text-white">Authorized Government Domain Namespace</h3>
          <p className="text-xs text-slate-400">
            GOVAI NEXUS enforces strict outbound link verification. All primary official referrals point to domains administered by Government of India agencies or State e-Governance portals.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {[
              { domain: '*.gov.in', authority: 'Government of India (NIC Root)' },
              { domain: '*.nic.in', authority: 'National Informatics Centre' },
              { domain: 'myscheme.gov.in', authority: 'National Welfare Schemes Portal' },
              { domain: 'pgportal.gov.in', authority: 'CPGRAMS Public Grievance Redress' },
              { domain: 'web.umang.gov.in', authority: 'UMANG Citizen Services' },
              { domain: 'digilocker.gov.in', authority: 'DigiLocker Paperless Document Wallet' },
            ].map((d, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-950/70 border border-white/10 text-xs space-y-1">
                <div className="font-mono-data font-bold text-cyan-300">{d.domain}</div>
                <div className="text-slate-400 text-[11px]">{d.authority}</div>
                <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 pt-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified Official Origin
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'system' && (
        <div className="p-6 rounded-2xl frosted-card space-y-4 text-xs">
          <h3 className="font-bold text-sm text-white">AI Safety & Non-Impersonation Guardrails</h3>
          <div className="space-y-3 text-slate-300">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="font-bold text-cyan-300 block mb-1">Non-Government Persona Mandate:</span>
              <p>GOVAI NEXUS never claims to be a government agency or fabricate automated official submissions. Citizens always confirm drafts before opening CPGRAMS or official portals.</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="font-bold text-cyan-300 block mb-1">Report Layer Separation:</span>
              <p>Verified baselines, unverified citizen submissions, and AI predictive hotspots remain strictly distinguishable across CivicPulse and Resource Intelligence.</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="font-bold text-cyan-300 block mb-1">RBAC & PII Isolation:</span>
              <p>Citizen profiles live inside `/users/{'{uid}'}/private/profile` isolated by verified UID ownership and Firestore rules.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
