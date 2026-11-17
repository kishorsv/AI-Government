import React from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { ActiveTab, Language } from '../types';

interface FooterProps {
  language: Language;
  onNavigate: (tab: ActiveTab) => void;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  reducedMotion,
  setReducedMotion,
  theme,
  setTheme,
}) => {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050B1A]/95 text-slate-400 backdrop-blur-2xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500/25 to-violet-600/25 border border-cyan-400/35">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <span className="font-extrabold text-xl text-white tracking-tight">GOVAI NEXUS</span>
                <span className="ml-2 text-[10px] uppercase font-mono-data px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Citizen AI
                </span>
              </div>
            </div>

            <h3 className="text-xl font-extrabold text-white tracking-tight leading-snug">
              Government Intelligence. Citizen Empowerment. Real-World Impact.
            </h3>

            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              Independent citizen intelligence platform uniting welfare discovery, predictive infrastructure reporting, evidence tracking, and 6-language voice access.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified .gov.in / .nic.in Referrals · Citizen Confirmation Gate</span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
            <div className="space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">
                Innovation Modules
              </div>
              <ul className="space-y-2">
                <li><button onClick={() => onNavigate('action-agent')} className="hover:text-cyan-300 cursor-pointer">One-Problem-to-Action</button></li>
                <li><button onClick={() => onNavigate('civicpulse')} className="hover:text-cyan-300 cursor-pointer">CivicPulse Predictive Map</button></li>
                <li><button onClick={() => onNavigate('resolution')} className="hover:text-cyan-300 cursor-pointer">ResolutionProof Vault</button></li>
                <li><button onClick={() => onNavigate('matcher')} className="hover:text-cyan-300 cursor-pointer">Invisible Benefits Matcher</button></li>
                <li><button onClick={() => onNavigate('document')} className="hover:text-cyan-300 cursor-pointer">Document Readiness AI</button></li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">
                Services & Data
              </div>
              <ul className="space-y-2">
                <li><button onClick={() => onNavigate('assistant')} className="hover:text-cyan-300 cursor-pointer">AI Government Assistant</button></li>
                <li><button onClick={() => onNavigate('schemes')} className="hover:text-cyan-300 cursor-pointer">Welfare Schemes Finder</button></li>
                <li><button onClick={() => onNavigate('services')} className="hover:text-cyan-300 cursor-pointer">Digital Services Catalog</button></li>
                <li><button onClick={() => onNavigate('offices')} className="hover:text-cyan-300 cursor-pointer">Geo Office Locator</button></li>
                <li><button onClick={() => onNavigate('data')} className="hover:text-cyan-300 cursor-pointer">Open Data Explorer</button></li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-bold text-white uppercase tracking-wider text-[11px]">
                Display Controls
              </div>
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={() => setReducedMotion(!reducedMotion)}
                  className="w-full text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 flex items-center justify-between cursor-pointer"
                >
                  <span className="text-[11px]">Motion:</span>
                  <span className={`text-[10px] font-mono-data font-bold px-2 py-0.5 rounded ${reducedMotion ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                    {reducedMotion ? 'Reduced' : 'Smooth'}
                  </span>
                </button>
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="w-full text-left p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 flex items-center justify-between cursor-pointer"
                >
                  <span className="text-[11px]">Theme:</span>
                  <span className="text-[10px] font-mono-data font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                    {theme === 'dark' ? 'Midnight Navy' : 'Daylight Mode'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <span>
            Independent civic technology platform. Does not represent or impersonate any Union or State Government ministry.
          </span>
          <div className="flex items-center gap-5 text-[11px]">
            <span>Private PII Isolation</span>
            <span>Confirmed Citizen Portal Handoff</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
