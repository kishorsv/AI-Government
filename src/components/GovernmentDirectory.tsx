import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  ExternalLink, 
  Phone, 
  MapPin, 
  Globe2, 
  ShieldCheck, 
  ChevronRight 
} from 'lucide-react';
import { Language } from '../types';
import { MINISTRIES_DATABASE } from '../data/ministriesData';
import { TRANSLATIONS } from '../data/translations';

interface GovernmentDirectoryProps {
  language: Language;
  onConsultAI: (query: string) => void;
}

export const GovernmentDirectory: React.FC<GovernmentDirectoryProps> = ({
  language,
  onConsultAI,
}) => {
  const t = TRANSLATIONS[language];
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMinistries = MINISTRIES_DATABASE.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.shortCode.toLowerCase().includes(q) ||
      m.statutoryBodies.some((b) => b.toLowerCase().includes(q)) ||
      m.keyDepartments.some((d) => d.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Building2 className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Union Ministries & Statutory Directory
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Official central secretariats, key implementing bodies, headquarters, and direct citizen helplines.
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span>Central Secretariat Indexed</span>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search ministries, departments (e.g. MeitY, UIDAI, MoHFW, NHA, CBDT, MoRTH)..."
          className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Ministries Grid */}
      <div className="space-y-6">
        {filteredMinistries.map((ministry) => (
          <div
            key={ministry.id}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                    {ministry.shortCode}
                  </span>
                  <span className="text-xs text-slate-400">Union Ministry</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {ministry.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                  <span>{ministry.headquarters}</span>
                </p>
              </div>

              <div className="flex items-center gap-2 self-start">
                <a
                  href={ministry.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Official Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Implementing Departments */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Key Departments & Platforms
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ministry.keyDepartments.map((dept, idx) => (
                  <a
                    key={idx}
                    href={dept.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs text-slate-300 flex flex-col justify-between group transition-colors"
                  >
                    <div>
                      <div className="font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center justify-between">
                        <span>{dept.name}</span>
                        <ExternalLink className="w-3 h-3 text-slate-500" />
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1 leading-snug">
                        {dept.description}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Statutory Bodies & Helpline Footer */}
            <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-slate-500 font-semibold">Statutory Bodies:</span>
                {ministry.statutoryBodies.map((b, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 text-[10px] font-mono border border-slate-800">
                    {b}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-slate-300 font-mono text-xs">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Helpline: {ministry.helpline}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
