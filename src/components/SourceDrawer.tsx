import React, { useEffect } from 'react';
import { 
  ShieldCheck, 
  ExternalLink, 
  X, 
  Calendar, 
  Building2, 
  CheckCircle2, 
  FileCheck2, 
  Lock,
  Globe2,
  Copy,
  Info
} from 'lucide-react';
import { OfficialSource } from '../types';
import { useToast } from './Toast';

interface SourceDrawerProps {
  source: OfficialSource | null;
  onClose: () => void;
  citationContext?: string;
}

export const SourceDrawer: React.FC<SourceDrawerProps> = ({
  source,
  onClose,
  citationContext,
}) => {
  const { showToast } = useToast();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!source) return null;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(source.url);
    showToast('Source link copied', source.domain, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#070E20]/95 border-l border-white/15 backdrop-blur-2xl shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
          
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Verified Official Source
                  </div>
                  <h3 className="text-lg font-bold text-white leading-snug">
                    {source.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Verification Metadata Box */}
            <div className="space-y-3 p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-slate-400">Domain Authority</span>
                <span className="font-mono text-cyan-300 font-semibold flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-400" />
                  {source.domain}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-slate-400">Authority / Ministry</span>
                <span className="font-semibold text-slate-200 text-right max-w-[200px] truncate">
                  {source.ministryOrDepartment}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-slate-400">Verification Protocol</span>
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-[10px] font-bold">
                  {source.verificationMethod}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Last Verified Date</span>
                <span className="font-mono text-slate-300 flex items-center gap-1 text-[11px]">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  {source.lastVerifiedDate}
                </span>
              </div>
            </div>

            {/* Information Used by AI */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wide">
                <FileCheck2 className="w-4 h-4 text-cyan-400" />
                <span>Information Verified & Indexed</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-xs text-slate-300 leading-relaxed space-y-2">
                <p>
                  {citationContext || 'Statutory eligibility criteria, official application guidelines, required document checklists, and citizen benefit limits directly retrieved from authenticated government portals.'}
                </p>
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-2 border-t border-white/10">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Cross-checked against the National Informatics Centre (NIC) database registry.</span>
                </div>
              </div>
            </div>

            {/* Civic Transparency Note */}
            <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-200 leading-relaxed flex items-start gap-2">
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                GovAI presents synthesized information for citizen convenience. Always complete legal submissions directly on the official government URL.
              </span>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-6 border-t border-white/10 space-y-2">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all active:scale-[0.98]"
            >
              <span>Open Official Portal</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={handleCopyUrl}
              className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 border border-white/10 transition-colors"
            >
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy Portal URL</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
