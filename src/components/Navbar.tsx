import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Search,
  Globe2,
  User,
  Layers,
  Building2,
  FileText,
  BarChart3,
  MapPin,
  Menu,
  X,
  Compass,
  Moon,
  Sun,
  ChevronDown,
  Radar,
  Camera,
  Mic,
  ShieldCheck,
  LogIn,
  LogOut,
  Bell,
} from 'lucide-react';
import { ActiveTab, Language, UserProfile } from '../types';
import { getT } from '../data/translations';
import { SUPPORTED_LANGUAGES } from '../utils/speech';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onOpenCommandPalette: () => void;
  userProfile: UserProfile;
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
  theme,
  setTheme,
  onOpenVoiceModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);

  const t = getT(language);
  const { user, isAdmin, signInWithGoogle, logout, signingIn } = useAuth();

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPod|iPhone|iPad/.test(navigator.platform));
    }
  }, []);

  const primaryItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'action-agent', label: 'Action Agent', icon: Compass },
    { id: 'civicpulse', label: 'CivicPulse', icon: Radar },
    { id: 'resolution', label: 'ResolutionProof', icon: Camera },
    { id: 'assistant', label: t.navAssistant, icon: Sparkles },
    { id: 'schemes', label: t.navSchemes, icon: Layers },
    { id: 'document', label: 'Document AI', icon: FileText },
  ];

  const secondaryItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'matcher', label: 'Invisible Benefits Matcher', icon: Sparkles },
    { id: 'services', label: t.navServices, icon: Building2 },
    { id: 'offices', label: t.navOffices, icon: MapPin },
    { id: 'map', label: t.navMap, icon: MapPin },
    { id: 'data', label: t.navData, icon: BarChart3 },
    { id: 'directory', label: 'Ministries & Departments', icon: Building2 },
    { id: 'updates', label: 'Gazettes & Updates', icon: Bell },
    { id: 'dashboard', label: 'Citizen Overview & Alerts', icon: User },
    ...(isAdmin ? [{ id: 'admin' as ActiveTab, label: 'Government Resource Intel', icon: ShieldCheck }] : []),
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMoreDropdownOpen(false);
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#050B1A]/90 backdrop-blur-2xl transition-all">
      {/* Transparent Non-Government Identity Strip */}
      <div className="w-full bg-[#030712]/90 border-b border-white/[0.05] px-4 py-1 text-center text-[11px] text-slate-400 font-medium tracking-wide">
        <span>{t.officialNotice}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo */}
          <button
            onClick={() => handleSelectTab('home')}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0 text-left"
          >
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/25 to-violet-600/25 border border-cyan-400/35">
              <Sparkles className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base text-white tracking-tight">GOVAI NEXUS</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden xl:block">
                Citizen Intelligence Platform
              </p>
            </div>
          </button>

          {/* Desktop Primary Nav + Organized More Dropdown */}
          <nav className="hidden lg:flex items-center gap-1">
            {primaryItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-cyan-300 bg-cyan-500/15 border border-cyan-500/40'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* More Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  secondaryItems.some((s) => s.id === activeTab)
                    ? 'text-cyan-300 bg-cyan-500/15 border border-cyan-500/40'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent'
                }`}
              >
                <span>Modules</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {moreDropdownOpen && (
                <div className="absolute left-0 mt-2 w-64 py-1.5 frosted-glass-elevated rounded-2xl z-50">
                  {secondaryItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectTab(item.id)}
                        className={`w-full px-3.5 py-2 text-left text-xs font-medium flex items-center gap-2.5 cursor-pointer ${
                          activeTab === item.id
                            ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                            : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search Button */}
            <button
              onClick={onOpenCommandPalette}
              className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              title="Search Workspace"
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <kbd className="text-[10px] font-mono-data text-slate-300">{isMac ? '⌘K' : 'Ctrl+K'}</kbd>
            </button>

            {/* JanVoice Button */}
            {onOpenVoiceModal && (
              <button
                onClick={onOpenVoiceModal}
                className="p-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 cursor-pointer"
                title="JanVoice Multilingual Voice Assistant"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 cursor-pointer"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-cyan-400" />}
            </button>

            {/* 6-Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-bold text-slate-300 flex items-center gap-1 cursor-pointer"
              >
                <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
                <span className="uppercase">{language}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 py-1.5 frosted-glass-elevated rounded-2xl z-50">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between cursor-pointer ${
                        language === lang.code
                          ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{lang.name}</span>
                      <span className="text-[11px] text-slate-400">{lang.nativeName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auth / Citizen Account Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="p-1.5 pr-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-5 h-5 rounded-lg object-cover" />
                  ) : (
                    <User className="w-4 h-4 text-cyan-400" />
                  )}
                  <span className="hidden md:inline max-w-[90px] truncate">
                    {user.displayName?.split(' ')[0] || userProfile.name.split(' ')[0]}
                  </span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 py-1.5 frosted-glass-elevated rounded-2xl z-50">
                    <div className="px-3.5 py-2 border-b border-white/10">
                      <div className="text-xs font-bold text-white truncate">{user.displayName}</div>
                      <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
                    </div>
                    <button
                      onClick={() => handleSelectTab('dashboard')}
                      className="w-full px-3.5 py-2 text-left text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Citizen Overview</span>
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => handleSelectTab('admin')}
                        className="w-full px-3.5 py-2 text-left text-xs text-emerald-300 hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Resource Intelligence (Admin)</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        void logout();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs text-rose-300 hover:bg-white/10 flex items-center gap-2 cursor-pointer border-t border-white/10 mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => void signInWithGoogle()}
                disabled={signingIn}
                className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{signingIn ? 'Signing in...' : 'Sign In'}</span>
              </button>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-white/10 grid grid-cols-2 gap-1.5">
            {[...primaryItems, ...secondaryItems].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center gap-2 cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
