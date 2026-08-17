import React from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Compass, 
  Building2, 
  MapPin, 
  BarChart3, 
  FileText, 
  ExternalLink,
  Lock,
  Globe2,
  Sliders
} from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface FooterProps {
  language: Language;
  onNavigate: (tab: string) => void;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onNavigate,
  reducedMotion,
  setReducedMotion,
  theme,
  setTheme,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050B1A]/95 text-slate-400 backdrop-blur-2xl transition-colors">
      
      {/* Top Editorial Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-white/10">
          
          {/* Brand & Editorial Column (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600/40 to-cyan-500/20 border border-cyan-400/30 shadow-lg">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <span className="font-extrabold text-xl text-white tracking-tight">AI Government Assistant</span>
                <span className="ml-2 text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  GovAI
                </span>
              </div>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
              Government information, made understandable.
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              A high-precision civic-tech platform powered by generative intelligence, official gazettes, and open data archives to simplify public welfare discovery.
            </p>

            {/* Trust Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Verified Official Source Whitelist (.gov.in & .nic.in)</span>
            </div>
          </div>

          {/* Quick Links (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
            
            {/* Column 1: Core Navigation */}
            <div className="space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">
                Civic Services
              </div>
              <ul className="space-y-2.5">
                <li>
                  <button onClick={() => onNavigate('assistant')} className="hover:text-cyan-300 transition-colors">
                    AI Assistant
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('schemes')} className="hover:text-cyan-300 transition-colors">
                    Schemes Finder
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('matcher')} className="hover:text-cyan-300 transition-colors">
                    Citizen Profiling Matcher
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('services')} className="hover:text-cyan-300 transition-colors">
                    Public Services Directory
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('offices')} className="hover:text-cyan-300 transition-colors">
                    Office Locator (RTO / Passport / UIDAI)
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 2: Data & Document Tools */}
            <div className="space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">
                Intelligence Tools
              </div>
              <ul className="space-y-2.5">
                <li>
                  <button onClick={() => onNavigate('map')} className="hover:text-cyan-300 transition-colors">
                    Interactive India 3D Map
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('data')} className="hover:text-cyan-300 transition-colors">
                    Open Government Data
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('doc-assistant')} className="hover:text-cyan-300 transition-colors">
                    Document Clause Analyzer
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('directory')} className="hover:text-cyan-300 transition-colors">
                    Ministries & Departments
                  </button>
                </li>
                <li>
                  <button onClick={() => onNavigate('updates')} className="hover:text-cyan-300 transition-colors">
                    Gazettes & Advisories
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Accessibility & System */}
            <div className="space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">
                Experience Settings
              </div>
              <div className="space-y-3 pt-1">
                {/* Motion Mode Toggle */}
                <button
                  onClick={() => setReducedMotion(!reducedMotion)}
                  className="w-full text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 flex items-center justify-between transition-colors"
                >
                  <span className="text-[11px]">Motion:</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${reducedMotion ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                    {reducedMotion ? 'Reduced' : 'Cinematic'}
                  </span>
                </button>

                {/* Theme Mode Toggle */}
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="w-full text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 flex items-center justify-between transition-colors"
                >
                  <span className="text-[11px]">Visual Theme:</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                    {theme === 'dark' ? 'Midnight Navy' : 'Daylight White'}
                  </span>
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Bottom Legal & Civic Disclaimer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <span>
              Independent civic-tech project. Not affiliated with or endorsed by any government entity.
            </span>
          </div>

          <div className="flex items-center gap-6 text-[11px]">
            <span>Privacy First (Local Profiling)</span>
            <span>WCAG 2.1 AA Compliant</span>
            <span>Digital India Initiative Aligned</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
