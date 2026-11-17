import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  Layers,
  Compass,
  FileText,
  Radar,
  Camera,
  X,
  ChevronRight,
} from 'lucide-react';

import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AIAssistant } from './components/AIAssistant';
import { ActionAgent } from './components/ActionAgent';
import { CivicPulse } from './components/CivicPulse';
import { ResolutionProof } from './components/ResolutionProof';
import { SchemeFinder } from './components/SchemeFinder';
import { SchemeMatcher } from './components/SchemeMatcher';
import { ServiceFinder } from './components/ServiceFinder';
import { OfficeFinder } from './components/OfficeFinder';
import { IndiaMapExplorer } from './components/IndiaMapExplorer';
import { DataExplorer } from './components/DataExplorer';
import { DocumentAssistant } from './components/DocumentAssistant';
import { GovernmentDirectory } from './components/GovernmentDirectory';
import { GovernmentUpdates } from './components/GovernmentUpdates';
import { CitizenDashboard } from './components/CitizenDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { SourceDrawer } from './components/SourceDrawer';
import { VoiceModal } from './components/VoiceModal';
import { Footer } from './components/Footer';
import { ScrollProgress } from './components/ScrollProgress';
import { useToast } from './components/Toast';
import { useAuth } from './context/AuthContext';

import { ActiveTab, Language, OfficialSource, UserProfile } from './types';
import { SCHEMES_DATABASE } from './data/schemesData';
import { SERVICES_DATABASE } from './data/servicesData';
import { OFFICES_DATABASE } from './data/officesData';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('govai_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [initialAIQuery, setInitialAIQuery] = useState<string>('');
  const [agentInitialProblem, setAgentInitialProblem] = useState<string>('');
  const [agentInitialLocation, setAgentInitialLocation] = useState<string>('');

  // Modals & drawers
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [commandSearch, setCommandSearch] = useState('');
  const [inspectingSource, setInspectingSource] = useState<OfficialSource | null>(null);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const { user, loadPrivateProfile, syncPrivateProfile } = useAuth();
  const { showToast } = useToast();

  // User profile state
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Priya Sharma',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    age: 24,
    education: 'Undergraduate (BA/BSc/BTech)',
    occupation: 'Student',
    annualIncome: 220000,
    category: 'OBC',
    gender: 'Female',
    isStudent: true,
    isFarmer: false,
    hasDisability: false,
    ownsLand: false,
    declaredDocuments: ['Aadhaar Card', 'Bank Passbook'],
  });

  // Saved schemes for citizen dashboard
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>([
    'pm-surya-ghar',
    'ayushman-bharat',
    'nsp-post-matric',
  ]);

  // Synchronize HTML theme class & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('theme-light');
    } else {
      root.classList.remove('dark');
      root.classList.add('theme-light');
    }
    try {
      localStorage.setItem('govai_theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  // Load Firestore private profile on sign-in
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      try {
        const stored = await loadPrivateProfile();
        if (!active || !stored) return;
        if (stored.profile) {
          setUserProfile((prev) => ({
            ...prev,
            ...stored.profile,
          }));
        }
        if (stored.savedSchemeIds && stored.savedSchemeIds.length > 0) {
          setSavedSchemeIds(stored.savedSchemeIds);
        }
      } catch (err) {
        console.warn('Unable to load private profile on sign-in:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, loadPrivateProfile]);

  // Global Keyboard shortcuts: Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
        setInspectingSource(null);
        setIsVoiceModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigateTo = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleToggleSaveScheme = (schemeId: string) => {
    setSavedSchemeIds((prev) => {
      const exists = prev.includes(schemeId);
      const next = exists ? prev.filter((id) => id !== schemeId) : [...prev, schemeId];
      if (user) {
        void syncPrivateProfile(userProfile, next).catch((err) =>
          console.warn('Cloud bookmark sync warning:', err)
        );
      }
      showToast(
        exists ? 'Bookmark removed' : 'Scheme saved',
        exists ? undefined : 'Added to your Citizen Overview',
        exists ? 'info' : 'success'
      );
      return next;
    });
  };

  const handleConsultAI = (query: string) => {
    setInitialAIQuery(query);
    navigateTo('assistant');
  };

  const handleLaunchActionAgent = (problemText: string, locationText = '') => {
    setAgentInitialProblem(problemText);
    setAgentInitialLocation(locationText);
    navigateTo('action-agent');
  };

  const handleVoiceTranscript = (transcript: string, detectedLanguage?: Language) => {
    if (detectedLanguage) setLanguage(detectedLanguage);
    setIsVoiceModalOpen(false);
    handleConsultAI(transcript);
  };

  // Command palette filtered items
  const commandResults = React.useMemo(() => {
    if (!commandSearch.trim()) return [];
    const q = commandSearch.toLowerCase();
    const schemes = SCHEMES_DATABASE.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    )
      .slice(0, 4)
      .map((s) => ({
        title: s.name,
        subtitle: `${s.category} · ${s.level}`,
        action: () => {
          navigateTo('schemes');
          setIsCommandPaletteOpen(false);
        },
      }));

    const services = SERVICES_DATABASE.filter(
      (srv) => srv.title.toLowerCase().includes(q) || srv.department.toLowerCase().includes(q)
    )
      .slice(0, 4)
      .map((srv) => ({
        title: srv.title,
        subtitle: `${srv.department} · ${srv.officialFee}`,
        action: () => {
          navigateTo('services');
          setIsCommandPaletteOpen(false);
        },
      }));

    const offices = OFFICES_DATABASE.filter(
      (o) => o.name.toLowerCase().includes(q) || o.city.toLowerCase().includes(q)
    )
      .slice(0, 3)
      .map((o) => ({
        title: o.name,
        subtitle: `${o.city}, ${o.state} · ${o.type}`,
        action: () => {
          navigateTo('offices');
          setIsCommandPaletteOpen(false);
        },
      }));

    return [...schemes, ...services, ...offices];
  }, [commandSearch]);

  return (
    <div
      className={`relative min-h-screen flex flex-col ${
        theme === 'dark' ? 'bg-[#050B1A] text-slate-100' : 'bg-[#F4F7FB] text-slate-900'
      } selection:bg-cyan-500/30 selection:text-cyan-200 transition-colors duration-300 font-sans`}
    >
      <ScrollProgress />

      {/* Atmospheric Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[620px] h-[620px] bg-cyan-500/10 rounded-full blur-[150px]" />
        <div className="absolute -bottom-40 -right-40 w-[620px] h-[620px] bg-violet-600/10 rounded-full blur-[150px]" />
      </div>

      <Navbar
        activeTab={activeTab}
        setActiveTab={navigateTo}
        language={language}
        setLanguage={setLanguage}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        userProfile={userProfile}
        theme={theme}
        setTheme={setTheme}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
      />

      <main className="relative z-10 flex-1 flex flex-col">
        {activeTab === 'home' && (
          <HeroSection
            language={language}
            onSearchSubmit={(query) => handleConsultAI(query)}
            onNavigateTab={navigateTo}
            onVoiceTrigger={() => setIsVoiceModalOpen(true)}
            reducedMotion={reducedMotion}
          />
        )}

        {activeTab === 'assistant' && (
          <AIAssistant
            language={language}
            userProfile={userProfile}
            initialQuery={initialAIQuery}
            onOpenSourceModal={(source) => setInspectingSource(source)}
            onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
            onLaunchActionAgent={(problemText) => handleLaunchActionAgent(problemText)}
          />
        )}

        {activeTab === 'action-agent' && (
          <ActionAgent
            language={language}
            userProfile={userProfile}
            initialProblem={agentInitialProblem}
            initialLocation={agentInitialLocation}
            onOpenResolutionProof={() => navigateTo('resolution')}
          />
        )}

        {activeTab === 'civicpulse' && (
          <CivicPulse
            language={language}
            onEscalateToAgent={(problemText, locationText) =>
              handleLaunchActionAgent(problemText, locationText)
            }
          />
        )}

        {activeTab === 'resolution' && (
          <ResolutionProof
            language={language}
            onLaunchActionAgent={() => navigateTo('action-agent')}
          />
        )}

        {activeTab === 'schemes' && (
          <SchemeFinder
            language={language}
            userProfile={userProfile}
            savedSchemeIds={savedSchemeIds}
            onToggleSaveScheme={handleToggleSaveScheme}
            onOpenMatcher={() => navigateTo('matcher')}
            onConsultAI={(name) =>
              handleConsultAI(`Explain the eligibility and application process for ${name}`)
            }
            onOpenSourceModal={(source) => setInspectingSource(source)}
          />
        )}

        {activeTab === 'matcher' && (
          <SchemeMatcher
            language={language}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            onConsultAI={(query) => handleConsultAI(query)}
            onSelectScheme={() => navigateTo('schemes')}
            onOpenSourceModal={(source) => setInspectingSource(source)}
          />
        )}

        {activeTab === 'services' && (
          <ServiceFinder
            language={language}
            onConsultAI={(srv) =>
              handleConsultAI(`How do I apply for ${srv} and what documents are required?`)
            }
            onOpenSourceModal={(source) => setInspectingSource(source)}
          />
        )}

        {activeTab === 'offices' && (
          <OfficeFinder
            language={language}
            onConsultAI={(query) => handleConsultAI(query)}
          />
        )}

        {activeTab === 'map' && (
          <IndiaMapExplorer
            language={language}
            onSelectStateSchemes={() => navigateTo('schemes')}
            onConsultAI={(query) => handleConsultAI(query)}
          />
        )}

        {activeTab === 'data' && (
          <DataExplorer
            language={language}
            onConsultAI={(datasetTitle) =>
              handleConsultAI(`Analyze the public trends in the ${datasetTitle} dataset.`)
            }
          />
        )}

        {activeTab === 'document' && (
          <DocumentAssistant
            language={language}
            onConsultAI={(query) => handleConsultAI(query)}
          />
        )}

        {activeTab === 'directory' && (
          <GovernmentDirectory
            language={language}
            onConsultAI={(ministry) =>
              handleConsultAI(`What citizen schemes are run by ${ministry}?`)
            }
          />
        )}

        {activeTab === 'updates' && <GovernmentUpdates language={language} />}

        {activeTab === 'dashboard' && (
          <CitizenDashboard
            language={language}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            savedSchemeIds={savedSchemeIds}
            onToggleSaveScheme={handleToggleSaveScheme}
            onConsultAI={(query) => handleConsultAI(query)}
            onOpenMatcher={() => navigateTo('matcher')}
            onNavigateTab={navigateTo}
          />
        )}

        {activeTab === 'admin' && <AdminDashboard />}
      </main>

      <Footer
        language={language}
        onNavigate={navigateTo}
        reducedMotion={reducedMotion}
        setReducedMotion={setReducedMotion}
        theme={theme}
        setTheme={setTheme}
      />

      <SourceDrawer source={inspectingSource} onClose={() => setInspectingSource(null)} />

      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onTranscriptReady={handleVoiceTranscript}
        onActionPlanReady={(problem) => {
          setIsVoiceModalOpen(false);
          handleLaunchActionAgent(problem);
        }}
        language={language}
        onLanguageChange={(lang) => setLanguage(lang)}
      />

      {/* Global Command Palette (Ctrl+K) */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/75 backdrop-blur-md">
          <div className="relative w-full max-w-xl frosted-glass-elevated rounded-3xl overflow-hidden">
            <div className="flex items-center px-5 border-b border-white/10">
              <Search className="w-4 h-4 text-cyan-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={commandSearch}
                onChange={(e) => setCommandSearch(e.target.value)}
                placeholder="Type to search schemes, services, offices, or modules..."
                className="w-full bg-transparent px-4 py-4 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                onClick={() => setIsCommandPaletteOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-3 space-y-1 text-xs">
              {commandSearch.trim() ? (
                commandResults.length > 0 ? (
                  commandResults.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={item.action}
                      className="w-full text-left p-3 rounded-2xl hover:bg-white/10 flex items-center justify-between transition-colors group cursor-pointer"
                    >
                      <div>
                        <div className="font-bold text-white group-hover:text-cyan-300">{item.title}</div>
                        <div className="text-[11px] text-slate-400">{item.subtitle}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                    </button>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-400 space-y-2">
                    <p>No immediate indexed result for &ldquo;{commandSearch}&rdquo;.</p>
                    <button
                      onClick={() => {
                        setIsCommandPaletteOpen(false);
                        handleConsultAI(commandSearch);
                      }}
                      className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30 cursor-pointer"
                    >
                      Ask GOVAI Assistant
                    </button>
                  </div>
                )
              ) : (
                <div className="p-3 space-y-3">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">
                    Quick Workspace Jump
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'action-agent' as ActiveTab, label: 'Action Agent', icon: Compass, color: 'text-cyan-400' },
                      { id: 'civicpulse' as ActiveTab, label: 'CivicPulse Map', icon: Radar, color: 'text-violet-400' },
                      { id: 'resolution' as ActiveTab, label: 'ResolutionProof', icon: Camera, color: 'text-emerald-400' },
                      { id: 'assistant' as ActiveTab, label: 'AI Assistant', icon: Sparkles, color: 'text-sky-400' },
                      { id: 'schemes' as ActiveTab, label: 'Schemes Finder', icon: Layers, color: 'text-amber-400' },
                      { id: 'document' as ActiveTab, label: 'Document AI', icon: FileText, color: 'text-indigo-400' },
                    ].map((q) => {
                      const Icon = q.icon;
                      return (
                        <button
                          key={q.id}
                          onClick={() => {
                            navigateTo(q.id);
                            setIsCommandPaletteOpen(false);
                          }}
                          className="p-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-left text-slate-200 flex items-center gap-2.5 cursor-pointer"
                        >
                          <Icon className={`w-4 h-4 ${q.color}`} />
                          <span className="font-semibold">{q.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
