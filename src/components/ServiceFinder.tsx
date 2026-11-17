import React, { useState, useMemo } from 'react';
import {
  Compass,
  Search,
  Clock,
  IndianRupee,
  ExternalLink,
  ShieldCheck,
  CheckCircle,
  Sparkles,
  ChevronRight,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { Language, OfficialSource, ServiceItem } from '../types';
import { SERVICES_DATABASE } from '../data/servicesData';
import { getT } from '../data/translations';

interface ServiceFinderProps {
  language: Language;
  onConsultAI: (serviceTitle: string) => void;
  onOpenSourceModal?: (source: OfficialSource) => void;
}

export const ServiceFinder: React.FC<ServiceFinderProps> = ({
  language,
  onConsultAI,
  onOpenSourceModal,
}) => {
  const t = getT(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedServiceForModal, setSelectedServiceForModal] = useState<ServiceItem | null>(null);

  const categories = [
    'All',
    'Identity',
    'Transport',
    'Education',
    'Certificates',
    'Business',
    'Health',
    'Agriculture',
  ];

  const filteredServices = useMemo(() => {
    return SERVICES_DATABASE.filter((srv) => {
      if (selectedCategory !== 'All' && srv.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          srv.title.toLowerCase().includes(q) ||
          srv.description.toLowerCase().includes(q) ||
          srv.department.toLowerCase().includes(q) ||
          srv.eligibility.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t.serviceFinderTitle}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Direct access to official citizen portals, required documents, turnaround timelines, and statutory fees.
          </p>
        </div>

        <div className="text-xs text-slate-300 bg-white/[0.04] px-4 py-2.5 rounded-2xl border border-white/10 flex items-center gap-2 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Verified routes to .gov.in & UMANG portals</span>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="p-5 rounded-3xl frosted-glass space-y-4 shadow-xl">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search citizen services (e.g., Aadhaar, Driving License, Income Certificate, Passport)..."
            className="w-full pl-10 pr-4 py-3 bg-slate-950/75 border border-white/10 rounded-2xl text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/80"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-medium shrink-0 mr-1 flex items-center gap-1 text-[11px]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" /> Category:
          </span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl shrink-0 text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] border border-white/10'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filteredServices.length === 0 ? (
        <div className="p-10 rounded-3xl frosted-glass text-center text-sm text-slate-400">
          No citizen services matched your current filter. Try clearing your search query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="frosted-card rounded-3xl p-6 flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase font-mono-data font-bold px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    {service.category}
                  </span>
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {service.mode}
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    {service.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>
                  <div className="text-[11px] text-slate-400 mt-2 font-medium">{service.department}</div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950/65 border border-white/10 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate font-mono-data">{service.processingTimeDays} Days Target</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <IndianRupee className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{service.officialFee}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-white/10 flex items-center gap-2">
                <button
                  onClick={() => setSelectedServiceForModal(service)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors border border-white/10 cursor-pointer"
                >
                  <span>Checklist & Guide</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onConsultAI(`How do I apply for ${service.title} and what documents are required?`)}
                  className="p-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs transition-colors cursor-pointer"
                  title="Ask GOVAI NEXUS for step-by-step guidance"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedServiceForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl max-h-[90vh] bg-[#070E20]/95 border border-white/15 rounded-3xl shadow-2xl overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase font-mono-data font-bold px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {selectedServiceForModal.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-1.5">
                  {selectedServiceForModal.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedServiceForModal.department}</p>
              </div>

              <button
                onClick={() => setSelectedServiceForModal(null)}
                className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close service guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-300">
              <p className="leading-relaxed">{selectedServiceForModal.description}</p>

              <div className="space-y-2">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                  Eligibility & Required Documents
                </span>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <p>
                    <span className="font-bold text-white">Eligibility:</span> {selectedServiceForModal.eligibility}
                  </p>
                  <div className="pt-2 border-t border-white/5">
                    <span className="font-bold text-white block mb-1">Required Documents Checklist:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedServiceForModal.requiredDocuments.map((docItem, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-slate-200 text-xs border border-white/10"
                        >
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                          {docItem}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Application Steps
                </span>
                <div className="space-y-2">
                  {(selectedServiceForModal.stepsToApply || []).map((stepText, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-xs shrink-0 border border-cyan-500/40 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-xs text-slate-200 leading-snug">{stepText}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const query = `Provide comprehensive instructions and document checklist for ${selectedServiceForModal.title}`;
                    setSelectedServiceForModal(null);
                    onConsultAI(query);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-cyan-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask GOVAI Assistant</span>
                </button>
                {onOpenSourceModal && selectedServiceForModal.officialSource && (
                  <button
                    onClick={() => onOpenSourceModal(selectedServiceForModal.officialSource)}
                    className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-emerald-300 font-semibold text-xs border border-emerald-500/30 cursor-pointer"
                  >
                    Inspect Source
                  </button>
                )}
              </div>

              <a
                href={selectedServiceForModal.officialPortal}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
              >
                <span>Open Authorized Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
