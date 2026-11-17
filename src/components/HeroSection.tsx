import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  ArrowRight,
  ShieldCheck,
  Mic,
  MapPin,
  BarChart3,
  Lock,
  Compass,
  Radar,
  Camera,
  FileCheck,
  Languages,
  Activity,
  ExternalLink,
  CheckCircle2,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import { ActiveTab, Language } from '../types';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { SERVICES_DATABASE } from '../data/servicesData';
import { OFFICES_DATABASE } from '../data/officesData';
import { STATES_DATABASE } from '../data/ministriesData';
import { BASELINE_CIVIC_ADVISORIES, OFFICIAL_PORTAL_INTEGRATIONS } from '../data/portalsData';

interface HeroSectionProps {
  language: Language;
  onSearchSubmit: (query: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onVoiceTrigger?: () => void;
  reducedMotion?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearchSubmit,
  onNavigateTab,
  onVoiceTrigger,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [selectedStateCode, setSelectedStateCode] = useState<string>('KA');
  const [isMac, setIsMac] = useState(false);

  const placeholders = [
    'My street has recurring drainage blockage near Bellandur...',
    'Check eligibility for college scholarships or PM-KISAN...',
    'Verify my Income Certificate readiness before submitting...',
    'Find a Passport Seva Kendra or RTO office near me...',
  ];

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPod|iPhone|iPad/.test(navigator.platform));
    }
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim() || placeholders[placeholderIndex];
    onSearchSubmit(query);
  };

  const activeState = STATES_DATABASE.find((s) => s.code === selectedStateCode) || STATES_DATABASE[0];

  const innovationModules: {
    tab: ActiveTab;
    title: string;
    tag: string;
    desc: string;
    icon: React.FC<{ className?: string }>;
    accent: string;
  }[] = [
    {
      tab: 'action-agent',
      title: 'One-Problem-to-Action Agent',
      tag: '10-Step Plan',
      desc: 'Converts plain citizen issues into jurisdiction lookup, draft grievances, and confirmed tracking records.',
      icon: Compass,
      accent: 'text-cyan-400',
    },
    {
      tab: 'civicpulse',
      title: 'CivicPulse Predictive Map',
      tag: 'Geo Intelligence',
      desc: 'Tracks water leaks, potholes, drainage, and streetlights—clearly separating verified, unverified, and AI hotspots.',
      icon: Radar,
      accent: 'text-violet-400',
    },
    {
      tab: 'matcher',
      title: 'Invisible Benefits Engine',
      tag: 'Eligibility Diff',
      desc: 'Matches your profile against welfare criteria, highlights missing documents, and avoids false guarantees.',
      icon: Sparkles,
      accent: 'text-amber-400',
    },
    {
      tab: 'resolution',
      title: 'ResolutionProof Vault',
      tag: 'Evidence Audit',
      desc: 'Maintains GNX tracking IDs, before/after photos, citizen ratings, and reassessment escalation logs.',
      icon: Camera,
      accent: 'text-emerald-400',
    },
    {
      tab: 'document',
      title: 'Document Readiness AI',
      tag: 'OCR + Expiry',
      desc: 'Checks uploaded notices/certificates for missing fields, expiry dates, checklists, and 0–100 readiness.',
      icon: FileCheck,
      accent: 'text-sky-400',
    },
    {
      tab: 'admin',
      title: 'Resource Intelligence',
      tag: 'Admin RBAC',
      desc: 'Aggregates district clusters, repeat grievances, scheme feedback demand, and department priorities.',
      icon: BarChart3,
      accent: 'text-indigo-400',
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* 1 & 2. Hero Section: GOVAI NEXUS & Headline */}
      <section className="relative pt-14 pb-16 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono-data uppercase tracking-widest text-cyan-400">
              <ShieldCheck className="w-4 h-4" />
              <span>GOVAI NEXUS · Citizen Intelligence Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08]">
              Government Intelligence.{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400">
                Citizen Empowerment.
              </span>{' '}
              Real-World Impact.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Navigate {SCHEMES_DATABASE.length}+ verified Indian welfare programs, prepare grievance actions with jurisdiction lookup, check document readiness, and inspect predictive civic infrastructure alerts across 6 Indian languages.
            </p>

            {/* Primary Search / Action Prompt */}
            <form onSubmit={handleFormSubmit} className="space-y-3">
              <div className="relative flex items-center frosted-glass-elevated rounded-2xl p-1.5">
                <Search className="ml-3.5 w-5 h-5 text-cyan-400 shrink-0" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={placeholders[placeholderIndex]}
                  className="w-full bg-transparent px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
                <div className="flex items-center gap-1.5 pr-1">
                  {onVoiceTrigger && (
                    <button
                      type="button"
                      onClick={onVoiceTrigger}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-cyan-300 border border-white/10 transition-colors cursor-pointer"
                      title="Open JanVoice 6-Language Assistant"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>Ask GOVAI</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 flex-wrap gap-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('action-agent')}
                    className="text-cyan-400 hover:underline font-semibold cursor-pointer"
                  >
                    Try 10-Step Problem Agent →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('civicpulse')}
                    className="text-violet-400 hover:underline font-semibold cursor-pointer"
                  >
                    Report Civic Issue →
                  </button>
                </div>
                <span className="font-mono-data hidden sm:inline">
                  {isMac ? '⌘K' : 'Ctrl+K'} Quick Command Search
                </span>
              </div>
            </form>
          </div>

          {/* 3. Interactive Animated India Map & Regional Switcher (5 cols) */}
          <div className="lg:col-span-5 frosted-glass-elevated rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  Interactive Regional Intelligence
                </h2>
                <p className="text-[11px] text-slate-400">Select a hub to inspect schemes & civic signals</p>
              </div>
              <button
                onClick={() => onNavigateTab('map')}
                className="text-[11px] font-bold text-cyan-400 hover:underline cursor-pointer"
              >
                Full State Atlas →
              </button>
            </div>

            {/* Interactive SVG Map Silhouette with clickable state hubs */}
            <div className="relative h-56 rounded-2xl bg-slate-950/75 border border-white/10 flex items-center justify-between px-4 overflow-hidden">
              <svg viewBox="0 0 260 280" className="h-52 w-48 shrink-0">
                <path
                  d="M120 18 L155 44 L168 82 L202 104 L215 134 L188 156 L176 190 L144 228 L122 262 L100 228 L80 184 L52 154 L62 114 L46 88 L88 64 Z"
                  fill="rgba(34, 211, 238, 0.08)"
                  stroke="rgba(34, 211, 238, 0.45)"
                  strokeWidth="1.5"
                />
                {[
                  { code: 'DL', cx: 112, cy: 76, label: 'Delhi' },
                  { code: 'RJ', cx: 80, cy: 102, label: 'Jaipur' },
                  { code: 'MH', cx: 92, cy: 158, label: 'Mumbai' },
                  { code: 'TS', cx: 128, cy: 174, label: 'Hyderabad' },
                  { code: 'KA', cx: 108, cy: 208, label: 'Bengaluru' },
                  { code: 'TN', cx: 132, cy: 234, label: 'Chennai' },
                ].map((pt) => {
                  const active = selectedStateCode === pt.code;
                  return (
                    <g
                      key={pt.code}
                      className="cursor-pointer"
                      onClick={() => setSelectedStateCode(pt.code)}
                    >
                      {active && (
                        <circle cx={pt.cx} cy={pt.cy} r="11" fill="rgba(34, 211, 238, 0.25)" />
                      )}
                      <circle
                        cx={pt.cx}
                        cy={pt.cy}
                        r={active ? 6 : 4}
                        fill={active ? '#22d3ee' : '#8b5cf6'}
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="flex-1 space-y-2 pl-2">
                <div className="text-[11px] font-mono-data text-cyan-400 font-bold">
                  {activeState.name} ({activeState.code})
                </div>
                <div className="text-xs font-bold text-white">Capital: {activeState.capital}</div>
                <div className="text-[11px] text-slate-400">
                  {activeState.activeSchemesCount}+ Schemes · Helpline {activeState.helpline}
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {STATES_DATABASE.slice(0, 6).map((st) => (
                    <button
                      key={st.code}
                      onClick={() => setSelectedStateCode(st.code)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono-data font-bold cursor-pointer ${
                        selectedStateCode === st.code
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                      }`}
                    >
                      {st.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Live Civic Intelligence Preview Strip */}
            <div className="p-3.5 rounded-2xl bg-slate-950/75 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-violet-400" />
                  Live CivicPulse Signals
                </span>
                <button
                  onClick={() => onNavigateTab('civicpulse')}
                  className="text-[11px] text-cyan-400 hover:underline font-semibold cursor-pointer"
                >
                  Open Live Map →
                </button>
              </div>
              <div className="space-y-1.5">
                {BASELINE_CIVIC_ADVISORIES.slice(0, 2).map((item) => (
                  <div key={item.id} className="text-[11px] flex items-center justify-between gap-2 text-slate-300">
                    <span className="truncate">{item.title}</span>
                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-mono-data uppercase ${
                        item.sourceType === 'verified'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-violet-500/20 text-violet-300'
                      }`}
                    >
                      {item.sourceType === 'verified' ? 'Verified Baseline' : 'AI Prediction'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Innovation Feature Showcase */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono-data uppercase tracking-wider text-cyan-400">
              7 Interconnected Modules
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Citizen Intelligence Architecture
            </h2>
          </div>
          {onVoiceTrigger && (
            <button
              onClick={onVoiceTrigger}
              className="px-4 py-2 rounded-xl bg-violet-500/20 border border-violet-500/40 hover:bg-violet-500/30 text-violet-300 text-xs font-bold flex items-center gap-2 self-start cursor-pointer"
            >
              <Languages className="w-4 h-4" />
              <span>JanVoice: EN · HI · KN · TA · TE · ML</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {innovationModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.tab}
                onClick={() => onNavigateTab(mod.tab)}
                className="p-6 rounded-2xl frosted-card text-left space-y-3 group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl bg-white/5 border border-white/10 ${mod.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono-data uppercase text-slate-400">{mod.tag}</span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {mod.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. How the Platform Works */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 border-y border-white/10 bg-slate-950/40">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold text-white">How GOVAI NEXUS Works</h2>
            <p className="text-xs text-slate-400">
              Transparent workflow preserving citizen confirmation before external submission
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Describe or Upload', desc: 'Speak in 6 languages, fill your profile, or capture an infrastructure photo/notice.' },
              { step: '02', title: 'AI Classification & Diff', desc: 'Gemini identifies category, duplicate hints, jurisdiction, or missing document fields.' },
              { step: '03', title: 'Citizen Confirmation', desc: 'Review and edit drafts yourself—GOVAI never impersonates an authority or auto-submits.' },
              { step: '04', title: 'Track & Verify Proof', desc: 'Submit on official .gov.in portals and store GNX evidence + before/after photos.' },
            ].map((s) => (
              <div key={s.step} className="p-5 rounded-2xl frosted-card space-y-2">
                <span className="text-xs font-mono-data font-black text-cyan-400">STEP {s.step}</span>
                <h3 className="text-sm font-bold text-white">{s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Official Government Services & Portals Discovery */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-white">
              Official Indian Digital Governance Portals
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Direct verified outbound links with clear disclosure where third-party APIs require government authorization
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('services')}
            className="text-xs font-bold text-cyan-400 hover:underline self-start sm:self-auto cursor-pointer"
          >
            Browse All Public Services →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OFFICIAL_PORTAL_INTEGRATIONS.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl frosted-card space-y-2 group block"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-white group-hover:text-cyan-300">
                  {portal.shortName}
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300" />
              </div>
              <div className="text-[11px] font-mono-data text-cyan-400">{portal.domain}</div>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{portal.purpose}</p>
              <div className="text-[10px] text-slate-500 pt-1 border-t border-white/10">
                {portal.statusNote}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 8. Impact Dashboard & Catalog Overview */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-6 sm:p-8 rounded-3xl frosted-glass-elevated border border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="text-3xl font-black text-white">{SCHEMES_DATABASE.length}</div>
            <div className="text-xs font-bold text-cyan-400 mt-1">Indexed Welfare Schemes</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Central & State gazette records</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">{SERVICES_DATABASE.length}</div>
            <div className="text-xs font-bold text-violet-400 mt-1">Digital Citizen Services</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Statutory fees & step checklists</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">{OFFICES_DATABASE.length}</div>
            <div className="text-xs font-bold text-emerald-400 mt-1">Geo-Located Offices</div>
            <div className="text-[11px] text-slate-400 mt-0.5">RTO, PSK, Aadhaar & Collectorates</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">6</div>
            <div className="text-xs font-bold text-amber-400 mt-1">JanVoice Languages</div>
            <div className="text-[11px] text-slate-400 mt-0.5">EN, HI, KN, TA, TE, ML</div>
          </div>
        </div>
      </section>

      {/* 9. Trust, Transparency & Privacy */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="p-6 sm:p-8 rounded-3xl frosted-card border border-emerald-500/25 space-y-5">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono-data uppercase font-bold">
            <Lock className="w-4 h-4" />
            <span>Trust, Transparency & Citizen Data Privacy</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
            <div className="space-y-1.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Clear Source Separation
              </div>
              <p className="text-slate-400 leading-relaxed">
                Verified government circulars, unverified citizen CivicPulse reports, and AI-generated predictions are always displayed with separate badges.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                No Portal Impersonation
              </div>
              <p className="text-slate-400 leading-relaxed">
                GOVAI NEXUS is an independent platform. Draft complaints and scheme checklists require your explicit review before opening official government sites.
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                Isolated PII & Server Keys
              </div>
              <p className="text-slate-400 leading-relaxed">
                Gemini AI keys run exclusively server-side. Citizen profile data is scoped strictly to your authenticated UID in Firestore.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Final Get Started CTA */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          Ready to solve a civic issue or uncover eligible benefits?
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onNavigateTab('action-agent')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Launch Action Agent</span>
          </button>
          <button
            onClick={() => onNavigateTab('matcher')}
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Discover My Benefits</span>
          </button>
          <button
            onClick={() => onNavigateTab('document')}
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <FileCheck className="w-4 h-4 text-emerald-400" />
            <span>Check Document Readiness</span>
          </button>
        </div>
      </section>
    </div>
  );
};
