import React from 'react';
import { 
  User, 
  Bookmark, 
  Sparkles, 
  Bell, 
  Clock, 
  ExternalLink, 
  ShieldCheck, 
  CheckCircle2, 
  Trash2, 
  Layers, 
  Edit3,
  FileDown,
  Share2
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { UPDATES_DATABASE } from '../data/updatesData';
import { TRANSLATIONS } from '../data/translations';
import { ReadAloudButton } from './ReadAloudButton';
import { exportSchemeToPDF } from '../utils/pdfExport';
import { buildWhatsAppSchemeShareUrl } from '../utils/whatsappShare';
import { useToast } from './Toast';
import { SchemeFeedbackButton } from './SchemeFeedbackButton';

interface CitizenDashboardProps {
  language: Language;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  savedSchemeIds: string[];
  onToggleSaveScheme: (schemeId: string) => void;
  onConsultAI: (query: string) => void;
  onOpenMatcher: () => void;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  language,
  userProfile,
  setUserProfile,
  savedSchemeIds,
  onToggleSaveScheme,
  onConsultAI,
  onOpenMatcher,
}) => {
  const t = TRANSLATIONS[language];
  const { showToast } = useToast();

  const savedSchemes = SCHEMES_DATABASE.filter((s) => savedSchemeIds.includes(s.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Dashboard Top Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-950 to-cyan-950/40 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-xl shadow-inner">
            <User className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold text-white">
                {userProfile.name || 'Citizen Profile'}
              </h2>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-800">
                Active Session
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {userProfile.state || 'India'} · {userProfile.occupation || 'General Inquirer'} · Age {userProfile.age || '—'}
            </p>
          </div>
        </div>

        {/* Profile Quick Action */}
        <button
          onClick={onOpenMatcher}
          className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-500 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors self-start md:self-auto"
        >
          <Edit3 className="w-4 h-4 text-cyan-400" />
          <span>Update Matching Profile</span>
        </button>
      </div>

      {/* Grid: Saved Schemes & Live Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Saved Schemes (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-amber-400" />
              <h3 className="text-lg font-bold text-white">
                Saved Bookmarks ({savedSchemes.length})
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Offline Cache Enabled
            </span>
          </div>

          {savedSchemes.length > 0 ? (
            <div className="space-y-3">
              {savedSchemes.map((scheme) => (
                <div
                  key={scheme.id}
                  className="p-4 rounded-2xl frosted-card flex items-start justify-between gap-3 transition-all"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                        {scheme.category}
                      </span>
                      <span className="text-[10px] text-slate-400">{scheme.level}</span>
                    </div>
                    <h4 className="font-bold text-sm text-white">{scheme.name}</h4>
                    {language === 'hi' && scheme.hindiName && (
                      <p className="text-xs text-slate-400 font-medium">{scheme.hindiName}</p>
                    )}
                    {language === 'kn' && scheme.kannadaName && (
                      <p className="text-xs text-slate-400 font-medium">{scheme.kannadaName}</p>
                    )}
                    <p className="text-xs text-slate-400 line-clamp-1">{scheme.shortDescription}</p>

                    <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400 flex-wrap">
                      <SchemeFeedbackButton
                        scheme={scheme}
                        variant="compact"
                      />
                      <a
                        href={scheme.officialSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <span>{scheme.officialSource.domain}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <ReadAloudButton
                        scheme={scheme}
                        language={language}
                        variant="compact"
                        customId={`dash-scheme-${scheme.id}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            exportSchemeToPDF(scheme);
                            showToast(t.pdfExported, scheme.name, 'success');
                          } catch (err) {
                            console.error('PDF export failed:', err);
                            showToast('Failed to export PDF', undefined, 'error');
                          }
                        }}
                        className="text-slate-300 hover:text-cyan-300 flex items-center gap-1 transition-colors"
                        title={t.exportPDF}
                      >
                        <FileDown className="w-3 h-3 text-cyan-400" />
                        <span>PDF</span>
                      </button>
                      <a
                        href={buildWhatsAppSchemeShareUrl(scheme, language)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => showToast(t.whatsappShareOpened, scheme.name, 'success')}
                        className="text-emerald-300 hover:text-emerald-200 flex items-center gap-1 transition-colors font-medium"
                        title={t.shareWhatsApp}
                        aria-label={`${t.shareWhatsApp}: ${scheme.name}`}
                      >
                        <Share2 className="w-3 h-3 text-emerald-400" />
                        <span>{t.share}</span>
                      </a>
                      <button
                        onClick={() => onConsultAI(`Explain ${scheme.name} and the checklist I need to prepare`)}
                        className="text-slate-300 hover:text-cyan-300 flex items-center gap-1"
                      >
                        <Sparkles className="w-3 h-3 text-cyan-400" />
                        <span>Ask AI Assistant</span>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => onToggleSaveScheme(scheme.id)}
                    className="p-2 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                    title="Remove Bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-slate-600 mx-auto" />
              <h4 className="text-sm font-bold text-white">No Schemes Saved Yet</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Explore the Scheme Finder or consult the AI Assistant to bookmark initiatives for quick reference.
              </p>
            </div>
          )}
        </div>

        {/* Right: Live Government Advisory Alerts (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">
              Civic Advisories & Deadlines
            </h3>
          </div>

          <div className="space-y-3">
            {UPDATES_DATABASE.slice(0, 3).map((upd) => (
              <div
                key={upd.id}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    upd.isUrgent ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {upd.category}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">{upd.publishedDate}</span>
                </div>

                <h4 className="font-bold text-xs text-white leading-snug">{upd.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{upd.summary}</p>

                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 truncate max-w-[200px]">{upd.department}</span>
                  <a
                    href={upd.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:underline flex items-center gap-1 font-semibold shrink-0"
                  >
                    <span>Read Advisory</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
