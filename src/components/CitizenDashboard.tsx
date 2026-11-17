import React, { useEffect, useState } from 'react';
import {
  User,
  Bookmark,
  Sparkles,
  Bell,
  ExternalLink,
  Trash2,
  FileDown,
  Share2,
  ShieldCheck,
  Check,
  Save,
  LogIn,
  FileWarning,
  Plus,
} from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ActiveTab, AppNotification, ComplaintRecord, Language, UserProfile } from '../types';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { UPDATES_DATABASE } from '../data/updatesData';
import { getT } from '../data/translations';
import { ReadAloudButton } from './ReadAloudButton';
import { exportSchemeToPDF } from '../utils/pdfExport';
import { buildWhatsAppSchemeShareUrl } from '../utils/whatsappShare';
import { useToast } from './Toast';
import { SchemeFeedbackButton } from './SchemeFeedbackButton';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface CitizenDashboardProps {
  language: Language;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  savedSchemeIds: string[];
  onToggleSaveScheme: (schemeId: string) => void;
  onConsultAI: (query: string) => void;
  onOpenMatcher: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  language,
  userProfile,
  setUserProfile,
  savedSchemeIds,
  onToggleSaveScheme,
  onConsultAI,
  onOpenMatcher,
  onNavigateTab,
}) => {
  const t = getT(language);
  const { showToast } = useToast();
  const { user, signInWithGoogle, signingIn, syncPrivateProfile } = useAuth();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const savedSchemes = SCHEMES_DATABASE.filter((s) => savedSchemeIds.includes(s.id));

  // Real-time citizen complaints & notifications
  useEffect(() => {
    if (!user) {
      setComplaints([]);
      setNotifications([]);
      return;
    }

    const qComplaints = query(
      collection(db, 'complaints'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(10)
    );
    const unsubComp = onSnapshot(
      qComplaints,
      (snap) => {
        const list: ComplaintRecord[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
        setComplaints(list);
      },
      (err) => console.warn('Dashboard complaints listener warning:', err)
    );

    const qNotifs = query(
      collection(db, 'notifications'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(15)
    );
    const unsubNotifs = onSnapshot(
      qNotifs,
      (snap) => {
        const list: AppNotification[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
        setNotifications(list);
      },
      (err) => console.warn('Dashboard notifications listener warning:', err)
    );

    return () => {
      unsubComp();
      unsubNotifs();
    };
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      if (user) {
        await syncPrivateProfile(userProfile, savedSchemeIds);
        showToast('Profile Saved', 'Private citizen profile synced securely to Firestore.', 'success');
      } else {
        showToast('Saved Locally', 'Sign in with Google anytime to sync your profile across devices.', 'info');
      }
      setIsEditingProfile(false);
    } catch (err) {
      showToast('Save Warning', err instanceof Error ? err.message : 'Unable to save profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleMarkNotificationRead = async (notifId: string) => {
    const path = `notifications/${notifId}`;
    try {
      await updateDoc(doc(db, 'notifications', notifId), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSubscribeSchemeAlert = async () => {
    if (!user || !user.emailVerified) {
      showToast('Sign in required', 'Sign in with Google to save scheme update reminders.', 'info');
      return;
    }
    try {
      await addDoc(collection(db, 'notifications'), {
        uid: user.uid,
        title: `Scheme Update Watch (${userProfile.state || 'India'})`,
        body: `Monitoring new scholarship, DBT, and welfare circulars matching your ${userProfile.occupation || 'citizen'} profile.`,
        category: 'scheme_update',
        isRead: false,
        linkUrl: 'https://www.myscheme.gov.in/',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Alert Enabled', 'Scheme update watch added to your notifications.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'notifications');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Citizen Banner */}
      <div className="p-6 sm:p-8 rounded-2xl frosted-glass-elevated border border-white/10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Citizen'}
              className="w-14 h-14 rounded-2xl border border-cyan-400/40 object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <User className="w-7 h-7" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-2xl font-extrabold text-white">
                {userProfile.name || user?.displayName || 'Citizen Profile'}
              </h2>
              <span className="text-[10px] uppercase font-mono-data px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                {user ? 'Cloud Synced Account' : 'Local Session'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {userProfile.district ? `${userProfile.district}, ` : ''}{userProfile.state || 'India'} · {userProfile.occupation || 'General Citizen'} · Age {userProfile.age || '—'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {!user && (
            <button
              onClick={() => void signInWithGoogle()}
              disabled={signingIn}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{signingIn ? 'Connecting...' : 'Sign In to Sync'}</span>
            </button>
          )}
          <button
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 hover:border-cyan-500/50 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            {isEditingProfile ? 'Cancel Edit' : 'Edit Profile'}
          </button>
          <button
            onClick={onOpenMatcher}
            className="px-4 py-2.5 rounded-xl bg-violet-500/20 border border-violet-500/40 hover:bg-violet-500/30 text-violet-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Run Benefits Matcher
          </button>
        </div>
      </div>

      {/* Inline Profile Editor */}
      {isEditingProfile && (
        <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl frosted-card border border-cyan-500/30 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            Citizen Intelligence Profile (Private Isolation)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <label className="space-y-1">
              <span className="text-slate-400">Full Name</span>
              <input
                type="text"
                value={userProfile.name}
                onChange={(e) => setUserProfile({ ...userProfile, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">State</span>
              <input
                type="text"
                value={userProfile.state}
                onChange={(e) => setUserProfile({ ...userProfile, state: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">District</span>
              <input
                type="text"
                value={userProfile.district}
                onChange={(e) => setUserProfile({ ...userProfile, district: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Age</span>
              <input
                type="number"
                min={1}
                max={120}
                value={userProfile.age}
                onChange={(e) => setUserProfile({ ...userProfile, age: Number(e.target.value) || 18 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Occupation</span>
              <input
                type="text"
                value={userProfile.occupation}
                onChange={(e) => setUserProfile({ ...userProfile, occupation: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Education</span>
              <input
                type="text"
                value={userProfile.education}
                onChange={(e) => setUserProfile({ ...userProfile, education: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Annual Income (₹)</span>
              <input
                type="number"
                min={0}
                value={userProfile.annualIncome}
                onChange={(e) => setUserProfile({ ...userProfile, annualIncome: Number(e.target.value) || 0 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Social Category</span>
              <select
                value={userProfile.category}
                onChange={(e) => setUserProfile({ ...userProfile, category: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-white"
              >
                {['General', 'OBC', 'SC', 'ST', 'EWS'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-slate-300 pt-1">
            {[
              { key: 'isStudent', label: 'Currently Enrolled Student' },
              { key: 'isFarmer', label: 'Farmer / Cultivator' },
              { key: 'hasDisability', label: 'Person with Benchmark Disability (PwD)' },
              { key: 'ownsLand', label: 'Agricultural Landholder' },
            ].map((chk) => (
              <label key={chk.key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean((userProfile as any)[chk.key])}
                  onChange={(e) => setUserProfile({ ...userProfile, [chk.key]: e.target.checked })}
                  className="accent-cyan-400"
                />
                <span>{chk.label}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? 'Saving...' : 'Save Citizen Profile'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Quick Action Hub */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl frosted-card flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">My Grievances & Evidence</div>
            <div className="text-2xl font-black text-white mt-0.5">{complaints.length}</div>
            <div className="text-[11px] text-cyan-400 mt-1">ResolutionProof Vault</div>
          </div>
          <button
            onClick={() => onNavigateTab('resolution')}
            className="px-3 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-bold hover:bg-cyan-500/30 cursor-pointer"
          >
            Open Tracker
          </button>
        </div>

        <div className="p-5 rounded-2xl frosted-card flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">Saved Welfare Schemes</div>
            <div className="text-2xl font-black text-white mt-0.5">{savedSchemes.length}</div>
            <div className="text-[11px] text-amber-400 mt-1">Bookmarked for Readiness</div>
          </div>
          <button
            onClick={() => onNavigateTab('schemes')}
            className="px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500/30 cursor-pointer"
          >
            Explore Schemes
          </button>
        </div>

        <div className="p-5 rounded-2xl frosted-card flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">Personal Action Plans</div>
            <div className="text-sm font-bold text-white mt-1">10-Step Problem Agent</div>
            <div className="text-[11px] text-violet-400 mt-1">Jurisdiction + Drafts</div>
          </div>
          <button
            onClick={() => onNavigateTab('action-agent')}
            className="px-3 py-2 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs font-bold hover:bg-violet-500/30 cursor-pointer"
          >
            Launch Agent
          </button>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Saved Schemes & Recent Complaints (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* My Recent Complaints */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileWarning className="w-4 h-4 text-cyan-400" />
                My Complaints & Tracking Records
              </h3>
              <button
                onClick={() => onNavigateTab('resolution')}
                className="text-xs text-cyan-400 hover:underline font-semibold cursor-pointer"
              >
                Manage All →
              </button>
            </div>
            {complaints.length > 0 ? (
              <div className="space-y-2.5">
                {complaints.slice(0, 3).map((comp) => (
                  <div key={comp.id} className="p-4 rounded-xl frosted-card flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono-data font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                          {comp.trackingId}
                        </span>
                        <span className="text-[10px] font-mono-data px-2 py-0.5 rounded bg-white/10 text-slate-300">
                          {comp.status}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{comp.title}</h4>
                      <p className="text-xs text-slate-400">{comp.jurisdictionAuthority}</p>
                    </div>
                    <button
                      onClick={() => onNavigateTab('resolution')}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 shrink-0 cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-slate-900/50 border border-white/10 text-xs text-slate-400">
                {user
                  ? 'No active complaint records yet. Use the One-Problem-to-Action Agent or ResolutionProof to create a tracked grievance.'
                  : 'Sign in with Google to view and track your saved complaint records.'}
              </div>
            )}
          </div>

          {/* Saved Schemes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-amber-400" />
                <h3 className="text-base font-bold text-white">
                  Saved Schemes ({savedSchemes.length})
                </h3>
              </div>
            </div>

            {savedSchemes.length > 0 ? (
              <div className="space-y-3">
                {savedSchemes.map((scheme) => (
                  <div
                    key={scheme.id}
                    className="p-4 rounded-2xl frosted-card flex items-start justify-between gap-3 transition-all"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          {scheme.category}
                        </span>
                        <span className="text-[10px] text-slate-400">{scheme.level}</span>
                      </div>
                      <h4 className="font-bold text-sm text-white">{scheme.name}</h4>
                      <p className="text-xs text-slate-400 line-clamp-1">{scheme.shortDescription}</p>

                      <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400 flex-wrap">
                        <SchemeFeedbackButton scheme={scheme} variant="compact" />
                        <a
                          href={scheme.officialSource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
                        >
                          <span>{scheme.officialSource.domain}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <ReadAloudButton
                          scheme={scheme}
                          language={language}
                          variant="compact"
                          customId={`dash-scheme-${scheme.id}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              exportSchemeToPDF(scheme);
                              showToast(t.pdfExported, scheme.name, 'success');
                            } catch {
                              showToast('Failed to export PDF', undefined, 'error');
                            }
                          }}
                          className="text-slate-300 hover:text-cyan-300 flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <FileDown className="w-3 h-3 text-cyan-400" />
                          <span>PDF</span>
                        </button>
                        <a
                          href={buildWhatsAppSchemeShareUrl(scheme, language)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => showToast(t.whatsappShareOpened, scheme.name, 'success')}
                          className="text-emerald-300 hover:text-emerald-200 flex items-center gap-1 font-medium"
                        >
                          <Share2 className="w-3 h-3 text-emerald-400" />
                          <span>{t.share}</span>
                        </a>
                        <button
                          onClick={() => onConsultAI(`Explain ${scheme.name} and the checklist I need to prepare`)}
                          className="text-slate-300 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-cyan-400" />
                          <span>Ask AI</span>
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleSaveScheme(scheme.id)}
                      className="p-2 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                      title="Remove Bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-2xl frosted-card text-center space-y-2">
                <Bookmark className="w-7 h-7 text-slate-500 mx-auto" />
                <h4 className="text-sm font-bold text-white">No Schemes Saved Yet</h4>
                <p className="text-xs text-slate-400">Explore Schemes or Matcher to bookmark welfare programs.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Account Notifications & Official Circulars (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white">
                Notifications & Scheme Alerts
              </h3>
            </div>
            <button
              onClick={() => void handleSubscribeSchemeAlert()}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Watch Alert</span>
            </button>
          </div>

          {notifications.length > 0 && (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3.5 rounded-xl border space-y-1.5 ${
                    n.isRead
                      ? 'bg-slate-900/40 border-white/10 opacity-75'
                      : 'bg-cyan-950/30 border-cyan-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-data uppercase text-cyan-300 font-bold">
                      {n.category.replace('_', ' ')}
                    </span>
                    {!n.isRead && (
                      <button
                        onClick={() => void handleMarkNotificationRead(n.id)}
                        className="text-[10px] text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark Read</span>
                      </button>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-white">{n.title}</h4>
                  <p className="text-xs text-slate-400">{n.body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">
            Official Gazette & Portal Advisories
          </div>
          <div className="space-y-3">
            {UPDATES_DATABASE.slice(0, 3).map((upd) => (
              <div key={upd.id} className="p-4 rounded-xl frosted-card space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      upd.isUrgent
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {upd.category}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono-data">{upd.publishedDate}</span>
                </div>
                <h4 className="font-bold text-xs text-white leading-snug">{upd.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{upd.summary}</p>
                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 truncate max-w-[190px]">{upd.department}</span>
                  <a
                    href={upd.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold shrink-0"
                  >
                    <span>Official Notice</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
