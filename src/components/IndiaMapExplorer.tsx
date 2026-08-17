import React, { useState } from 'react';
import { 
  MapPin, 
  ExternalLink, 
  Layers, 
  Building2, 
  Phone, 
  CheckCircle2, 
  Sparkles, 
  Globe2,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { Language } from '../types';
import { STATES_DATABASE } from '../data/ministriesData';
import { TRANSLATIONS } from '../data/translations';

interface IndiaMapExplorerProps {
  language: Language;
  onSelectStateSchemes: (stateName: string) => void;
  onConsultAI: (query: string) => void;
}

export const IndiaMapExplorer: React.FC<IndiaMapExplorerProps> = ({
  language,
  onSelectStateSchemes,
  onConsultAI,
}) => {
  const t = TRANSLATIONS[language];
  const [selectedStateCode, setSelectedStateCode] = useState<string>('KA');

  const selectedState = STATES_DATABASE.find((s) => s.code === selectedStateCode) || STATES_DATABASE[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <MapPin className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              State & Union Territory Explorer
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Explore state-specific welfare portals, flagship local schemes, land registries, and district services.
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-cyan-400" />
          <span>28 States & 8 Union Territories Indexed</span>
        </div>
      </div>

      {/* State Selection Grid & State Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* State Selector Buttons Grid (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Select State / Region
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STATES_DATABASE.map((state) => {
              const isSelected = selectedStateCode === state.code;
              return (
                <button
                  key={state.code}
                  onClick={() => setSelectedStateCode(state.code)}
                  className={`p-3.5 rounded-xl text-left border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-gradient-to-br from-cyan-950/80 to-slate-900 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{state.name}</span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">
                      {state.code}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
                    <span>{state.activeSchemesCount}+ Schemes</span>
                    <span className="text-slate-500">{state.districtsCount} Districts</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Note */}
          <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/80 text-xs text-slate-400 space-y-1">
            <span className="font-bold text-slate-300 block">Did you know?</span>
            <p>
              Under Indian federalism, agriculture, public health, land revenue, and local transport are primarily administered by respective state governments.
            </p>
          </div>
        </div>

        {/* State Detail Inspection Panel (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
            
            {/* Detail Top Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-black text-white">{selectedState.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 font-bold border border-cyan-800">
                    State Portal Verified
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Capital: <span className="text-slate-200 font-semibold">{selectedState.capital}</span> · Helpline: <span className="text-amber-400 font-mono">{selectedState.helpline}</span>
                </p>
              </div>

              <button
                onClick={() => onSelectStateSchemes(selectedState.name)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md self-start shrink-0"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>View {selectedState.name} Schemes</span>
              </button>
            </div>

            {/* Flagship State Schemes */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                Flagship State Welfare Initiatives
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedState.popularSchemes.map((scheme, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{scheme}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Official State Portals */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Official Digital Portals
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={selectedState.servicesPortal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors"
                >
                  <div>
                    <div className="font-bold text-white">Citizen Services Portal</div>
                    <div className="text-[11px] text-slate-500 truncate">{selectedState.servicesPortal}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
                </a>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex items-center justify-between text-slate-300">
                  <div>
                    <div className="font-bold text-white">Digital Land Registry</div>
                    <div className="text-[11px] text-slate-500 truncate">{selectedState.landRecordsPortal}</div>
                  </div>
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>
              </div>
            </div>

            {/* AI Assistant Quick Prompt */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-slate-950 to-cyan-950/40 border border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                <span className="font-bold text-cyan-300 block">Need specific guidance for {selectedState.name}?</span>
                <span>Ask GovAI to summarize caste, income, or subsidy guidelines for {selectedState.name}.</span>
              </div>
              <button
                onClick={() => onConsultAI(`What are the major citizen schemes and certificate requirements in ${selectedState.name}?`)}
                className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 hover:bg-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask GovAI for {selectedState.name}</span>
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
