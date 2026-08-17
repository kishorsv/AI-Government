import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Search, 
  Globe2, 
  User, 
  ShieldCheck, 
  Layers, 
  Building2, 
  FileText, 
  BarChart3, 
  MapPin, 
  Bell, 
  Menu, 
  X, 
  SlidersHorizontal,
  Compass,
  Cpu,
  Moon,
  Sun,
  ChevronDown
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenCommandPalette: () => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  isAdminMode: boolean;
  setIsAdminMode: (admin: boolean) => void;
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
  onOpenVoiceModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  onOpenCommandPalette,
  userProfile,
  isAdminMode,
  setIsAdminMode,
  theme,
  setTheme,
  onOpenVoiceModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPod|iPhone|iPad/.test(navigator.platform));
    }
  }, []);

  const navItems = [
    { id: 'assistant', label: t.navAssistant, icon: Sparkles, isAi: true },
    { id: 'schemes', label: t.navSchemes, icon: Layers },
    { id: 'matcher', label: 'Match For Me', icon: Compass },
    { id: 'services', label: t.navServices, icon: Building2 },
    { id: 'map', label: t.navMap, icon: MapPin },
    { id: 'data', label: t.navData, icon: BarChart3 },
    { id: 'doc-assistant', label: t.navDocAssistant, icon: FileText },
  ];

  const languages: { code: Language; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'EN' },
    { code: 'hi', label: 'Hindi', native: 'हिंदी' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#050B1A]/85 backdrop-blur-2xl transition-all">
      {/* Top subtle disclaimer ticker */}
      <div className="w-full bg-[#030712]/90 border-b border-white/[0.05] px-4 py-1 text-center text-[11px] text-slate-400 font-medium tracking-wide flex items-center justify-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span>{t.officialNotice}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo */}
          <div 
            onClick={() => setActiveTab('hero')} 
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600/30 to-cyan-500/20 border border-cyan-400/30 shadow-[0_0_20px_rgba(56,189,248,0.15)] group-hover:scale-105 transition-all">
              {/* India Tricolor minimal dot strip */}
              <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-sm" />
                <span className="w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm" />
              </div>
              <Sparkles className="w-5 h-5 text-cyan-400 group-hover:rotate-12 transition-transform" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                  GovAI
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-bold hidden sm:inline-block">
                  Intelligence
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden md:block">
                Official Services · Schemes · Documents
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ${
                    isActive
                      ? 'text-cyan-300 bg-cyan-500/15 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent'
                  }`}
                  data-ai-element={item.isAi ? 'true' : undefined}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Search Trigger, Language & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Global Search Bar (⌘K) */}
            <button
              onClick={onOpenCommandPalette}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-slate-400 hover:text-slate-200 transition-colors shadow-inner"
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[11px] pr-2">Search schemes & services...</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/10 text-slate-300 border border-white/15">
                {isMac ? '⌘K' : 'Ctrl+K'}
              </kbd>
            </button>

            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-colors"
              >
                <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>{languages.find((l) => l.code === language)?.native}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-32 py-1 bg-[#0A1128]/95 border border-white/15 rounded-2xl shadow-2xl backdrop-blur-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between transition-colors ${
                        language === lang.code
                          ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{lang.label}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{lang.native}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Citizen Profile / Dashboard Shortcut */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-sm'
                  : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300'
              }`}
              title="Citizen Command Center"
            >
              <User className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold hidden md:inline-block">{userProfile.name?.split(' ')[0] || 'Citizen'}</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>

        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-white/10 space-y-1 animate-in slide-in-from-top-2 duration-200">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 transition-colors ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-2 border-t border-white/10 flex items-center justify-between px-2">
              <button
                onClick={() => {
                  onOpenCommandPalette();
                  setMobileMenuOpen(false);
                }}
                className="text-xs text-cyan-400 font-semibold flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Command (⌘K)</span>
              </button>

              <button
                onClick={() => {
                  setIsAdminMode(!isAdminMode);
                  setMobileMenuOpen(false);
                }}
                className="text-[11px] text-slate-400 font-mono"
              >
                {isAdminMode ? 'Exit Admin' : 'Admin Audit'}
              </button>
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
