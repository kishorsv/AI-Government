import React, { useState } from 'react';
import { 
  Bell, 
  Search, 
  ExternalLink, 
  ShieldCheck, 
  AlertCircle, 
  Calendar, 
  Filter,
  CheckCircle2
} from 'lucide-react';
import { GovernmentUpdate, Language } from '../types';
import { UPDATES_DATABASE } from '../data/updatesData';
import { TRANSLATIONS } from '../data/translations';

interface GovernmentUpdatesProps {
  language: Language;
}

export const GovernmentUpdates: React.FC<GovernmentUpdatesProps> = ({ language }) => {
  const t = TRANSLATIONS[language];
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Eligibility Change', 'Application Deadline', 'New Scheme', 'Policy Notice'];

  const filteredUpdates = UPDATES_DATABASE.filter((upd) => {
    if (selectedCategory !== 'All' && upd.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Bell className="w-5 h-5" />
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Government Circulars & Public Advisories
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Real-time public updates on scheme modifications, e-KYC deadlines, and official policy gazettes.
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>All Advisories Gazette Cross-Referenced</span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all shrink-0 ${
                isSelected
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Updates Timeline List */}
      <div className="space-y-4">
        {filteredUpdates.map((update) => (
          <div
            key={update.id}
            className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  update.isUrgent
                    ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                    : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                }`}>
                  {update.category}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {update.department}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Published: {update.publishedDate}</span>
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-white leading-snug">
                {update.title}
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {update.summary}
              </p>
            </div>

            {/* Source Verification Card */}
            <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Source: {update.verifiedSource.domain} ({update.verifiedSource.verificationMethod})</span>
              </div>

              <a
                href={update.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors self-start sm:self-auto"
              >
                <span>Open Official Notice</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
