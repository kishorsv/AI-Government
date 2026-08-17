import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Search, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  Layers, 
  GraduationCap, 
  Coins, 
  Code2, 
  Home, 
  HeartPulse, 
  Wheat, 
  Mic,
  Zap,
  Building2,
  FileCheck,
  Globe,
  MapPin,
  BarChart3,
  Lock,
  Compass
} from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface HeroSectionProps {
  language: Language;
  onSearchSubmit: (query: string) => void;
  onExploreServices: () => void;
  onAskGovAI: () => void;
  onVoiceTrigger?: () => void;
  onOpenSourceModal?: (source: any) => void;
  reducedMotion?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  language,
  onSearchSubmit,
  onExploreServices,
  onAskGovAI,
  onVoiceTrigger,
  reducedMotion = false,
}) => {
  const t = TRANSLATIONS[language];
  const [searchInput, setSearchInput] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMac, setIsMac] = useState(false);

  // 3D Tilt Coordinates
  const heroRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const placeholders = [
    'Find scholarships for college students in Karnataka...',
    'What schemes may I be eligible for under PM-KISAN?',
    'How do I apply for a Caste & Income certificate online?',
    'Find a Passport Seva Kendra or RTO office near me...',
    'Explain Ayushman Bharat ₹5 Lakh health insurance cover...',
    'How to install rooftop solar with PM Surya Ghar ₹78,000 subsidy?',
  ];

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPod|iPhone|iPad/.test(navigator.platform));
    }

    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Math.max(-4, Math.min(4, y * -8)),
      y: Math.max(-4, Math.min(4, x * 8)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim() || placeholders[placeholderIndex];
    onSearchSubmit(query);
  };

  const quickCategories = [
    { label: 'Scholarships', icon: GraduationCap, query: 'Scholarships for students in higher education' },
    { label: 'Financial Support', icon: Coins, query: 'Direct financial assistance and DBT schemes' },
    { label: 'Skill & Employment', icon: Code2, query: 'Youth skill development and employment allowance' },
    { label: 'Rooftop Solar & Housing', icon: Home, query: 'PM Surya Ghar rooftop solar and PMAY housing' },
    { label: 'Healthcare Coverage', icon: HeartPulse, query: 'Ayushman Bharat free hospital treatment cover' },
    { label: 'Agriculture & PM-KISAN', icon: Wheat, query: 'PM-KISAN ₹6,000 farmer welfare benefits' },
  ];

  return (
    <section 
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[92vh] flex flex-col items-center justify-center pt-8 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Background Animated Digital India Grid & Atmospheric Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft atmospheric gradient orbs */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-cyan-500/15 via-blue-600/10 to-transparent rounded-full blur-[140px] opacity-80" />
        <div className="absolute top-1/3 -left-40 w-96 h-96 bg-orange-500/10 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-[140px]" />

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-noise opacity-40" />

        {/* Interactive Subtle 3D Vector India Map Silhouette in Background */}
        <div 
          className="absolute inset-0 flex items-center justify-center opacity-[0.14] transition-transform duration-300 ease-out"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x * 0.7}deg) rotateY(${tilt.y * 0.7}deg) scale(1.05)`,
          }}
        >
          <svg
            className="w-[580px] h-[580px] text-cyan-300 stroke-current fill-none stroke-[1.2]"
            viewBox="0 0 400 400"
          >
            {/* Abstract India outline geometry */}
            <path
              d="M200 40 L230 70 L250 110 L280 130 L310 160 L290 200 L320 230 L270 280 L230 330 L200 380 L170 330 L140 270 L110 240 L130 190 L100 150 L140 110 L170 60 Z"
              strokeDasharray="4 4"
              className="animate-pulse"
              style={{ animationDuration: '6s' }}
            />
            {/* Digital connection nodes & data streams */}
            <circle cx="200" cy="120" r="4" fill="#38BDF8" className="animate-ping" style={{ animationDuration: '3s' }} />
            <circle cx="150" cy="220" r="3" fill="#F97316" />
            <circle cx="260" cy="230" r="3.5" fill="#10B981" />
            <circle cx="200" cy="300" r="4" fill="#38BDF8" />
            <line x1="200" y1="120" x2="150" y2="220" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="200" y1="120" x2="260" y2="230" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="150" y1="220" x2="200" y2="300" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="260" y1="230" x2="200" y2="300" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1" strokeDasharray="2 2" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto w-full text-center space-y-8">
        
        {/* Top Trust Eyebrow Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-2xl shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10B981]" />
          <span className="text-xs font-semibold text-slate-200 tracking-wide">
            Verified Indian Government Services & Schemes Intelligence
          </span>
        </div>

        {/* Cinematic Display Typography */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1]">
            Understand Government. <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-300 to-orange-400">
              Access What Matters.
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Your conversational companion for 500+ Central and State welfare schemes, verified public services, official document clauses, and statutory office locators.
          </p>
        </div>

        {/* 05 — HERO GLASS AI PANEL with 3D Tilt */}
        <div 
          className="max-w-3xl mx-auto transition-transform duration-200 ease-out"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          <div className={`p-6 sm:p-8 rounded-3xl bg-[#081226]/80 border transition-all duration-300 backdrop-blur-2xl shadow-2xl relative ${
            isSearchFocused
              ? 'border-cyan-400/60 shadow-[0_0_50px_rgba(56,189,248,0.2)] scale-[1.01]'
              : 'border-white/15 hover:border-white/25 shadow-black/60'
          }`}>
            
            {/* Header in Panel */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 text-left">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold text-cyan-300 tracking-wider">
                    ✦ AI GOVERNMENT ASSISTANT
                  </div>
                  <div className="text-sm font-bold text-white">What can I help you find today?</div>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>100% NIC Verified Sources</span>
              </div>
            </div>

            {/* Main Interactive Search Input Form */}
            <form onSubmit={handleFormSubmit} className="relative space-y-4">
              <div className="relative flex items-center">
                <Search className={`absolute left-4 w-5 h-5 transition-colors ${isSearchFocused ? 'text-cyan-400' : 'text-slate-400'}`} />
                
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  placeholder={placeholders[placeholderIndex]}
                  className="w-full pl-12 pr-28 py-4 bg-slate-950/80 border border-white/15 rounded-2xl text-sm sm:text-base text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/80 focus:ring-2 focus:ring-cyan-400/20 transition-all"
                />

                {/* Right Input Triggers (Voice & Enter/Kbd) */}
                <div className="absolute right-3 flex items-center gap-1.5">
                  {onVoiceTrigger && (
                    <button
                      type="button"
                      onClick={onVoiceTrigger}
                      className="p-2 rounded-xl bg-white/10 hover:bg-cyan-500/20 text-cyan-300 border border-white/10 transition-colors"
                      title="Ask by Voice"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold transition-all shadow-md active:scale-95 flex items-center justify-center"
                    title="Submit query"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quick Action Magnetic Pills */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-2">
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="text-slate-400 text-[11px] font-medium mr-1">Quick Discovery:</span>
                  <button
                    type="button"
                    onClick={() => onSearchSubmit('Find college scholarship schemes')}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all text-xs font-semibold"
                  >
                    Scholarships
                  </button>
                  <button
                    type="button"
                    onClick={() => onSearchSubmit('PM Surya Ghar solar rooftop subsidy')}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all text-xs font-semibold"
                  >
                    Solar Subsidies
                  </button>
                  <button
                    type="button"
                    onClick={() => onSearchSubmit('Ayushman Bharat hospital benefits')}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all text-xs font-semibold"
                  >
                    Health Card
                  </button>
                </div>

                <div className="text-[11px] font-mono text-slate-500 hidden sm:block">
                  Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-300">{isMac ? 'Return ↵' : 'Enter ↵'}</kbd>
                </div>
              </div>
            </form>

          </div>
        </div>

        {/* 18 — BENTO UI FEATURE TILES (Cinematic Bento Grid) */}
        <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left max-w-5xl mx-auto">
          
          {/* Bento Tile 1: AI Scheme Matching */}
          <div 
            onClick={onAskGovAI}
            className="p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-cyan-500/40 backdrop-blur-xl transition-all cursor-pointer group space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 group-hover:scale-110 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                AI Engine
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-cyan-300 transition-colors">
                Personalized Eligibility
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Match your profile with Central & State benefits instantly.
              </p>
            </div>
          </div>

          {/* Bento Tile 2: Interactive 3D India Map */}
          <div 
            onClick={onExploreServices}
            className="p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-orange-500/40 backdrop-blur-xl transition-all cursor-pointer group space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400 group-hover:scale-110 transition-transform">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-orange-500/20 text-orange-300">
                28 States + 8 UTs
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-orange-300 transition-colors">
                State Portal Directory
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Deep links to official state welfare initiatives.
              </p>
            </div>
          </div>

          {/* Bento Tile 3: Open Government Data */}
          <div 
            onClick={onExploreServices}
            className="p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-blue-500/40 backdrop-blur-xl transition-all cursor-pointer group space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                data.gov.in
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-blue-300 transition-colors">
                Live Data & Trends
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Visualizing national education, solar, and health metrics.
              </p>
            </div>
          </div>

          {/* Bento Tile 4: Source Verification Protocol */}
          <div 
            onClick={onAskGovAI}
            className="p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-emerald-500/40 backdrop-blur-xl transition-all cursor-pointer group space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                ✓ Whitelisted
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                Trust & Verification
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Zero hallucination policy with gazette audit timestamps.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
