import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Layers, 
  Sparkles, 
  ExternalLink, 
  CheckCircle, 
  ShieldCheck, 
  Bookmark, 
  BookmarkCheck, 
  ChevronRight, 
  Building2, 
  UserCheck, 
  Calendar, 
  FileText, 
  X,
  SlidersHorizontal,
  Info,
  FileDown
} from 'lucide-react';
import { Language, OfficialSource, Scheme, UserProfile } from '../types';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { TRANSLATIONS } from '../data/translations';
import { useToast } from './Toast';
import { ReadAloudButton } from './ReadAloudButton';
import { exportSchemeToPDF } from '../utils/pdfExport';

interface SchemeFinderProps {
  language: Language;
  userProfile: UserProfile;
  savedSchemeIds: string[];
  onToggleSaveScheme: (schemeId: string) => void;
  onOpenMatcher: () => void;
  onConsultAI: (schemeName: string) => void;
  onOpenSourceModal?: (source: OfficialSource) => void;
}

export const SchemeFinder: React.FC<SchemeFinderProps> = ({
  language,
  userProfile,
  savedSchemeIds,
  onToggleSaveScheme,
  onOpenMatcher,
  onConsultAI,
  onOpenSourceModal,
}) => {
  const t = TRANSLATIONS[language];
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedSchemeForModal, setSelectedSchemeForModal] = useState<Scheme | null>(null);

  const categories = [
    'All',
    'Agriculture',
    'Education',
    'Health',
    'Housing',
    'Financial & Social Welfare',
    'Skill & Employment',
    'Women & Child',
    'Business & MSME',
  ];

  const statesList = [
    'All',
    'Karnataka',
    'Maharashtra',
    'Delhi',
    'Tamil Nadu',
    'Uttar Pradesh',
    'Telangana',
    'Gujarat',
  ];

  // Helper to compute dynamic match estimate
  const getMatchScore = (scheme: Scheme) => {
    let score = 50;
    if (userProfile.state && (scheme.applicableState === userProfile.state || scheme.level === 'Central')) {
      score += 20;
    }
    if (userProfile.isStudent && scheme.category === 'Education') score += 25;
    if (userProfile.isFarmer && scheme.category === 'Agriculture') score += 25;
    if (scheme.eligibilityCriteria.incomeLimitAnnual && userProfile.annualIncome <= scheme.eligibilityCriteria.incomeLimitAnnual) {
      score += 15;
    }
    return Math.min(96, score);
  };

  const filteredSchemes = useMemo(() => {
    return SCHEMES_DATABASE.filter((scheme) => {
      // Category filter
      if (selectedCategory !== 'All' && scheme.category !== selectedCategory) {
        return false;
      }
      // Level filter
      if (selectedLevel !== 'All' && scheme.level !== selectedLevel) {
        return false;
      }
      // State filter
      if (selectedState !== 'All') {
        if (scheme.level === 'State' && scheme.applicableState !== selectedState) {
          return false;
        }
      }
      // Search text
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = scheme.name.toLowerCase().includes(q);
        const matchesDesc = scheme.shortDescription.toLowerCase().includes(q);
        const matchesTags = scheme.tags.some((t) => t.toLowerCase().includes(q));
        const matchesMinistry = scheme.ministry.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesTags && !matchesMinistry) {
          return false;
        }
      }
      return true;
    });
  }, [selectedCategory, selectedLevel, selectedState, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header with Search & Matcher CTA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Layers className="w-6 h-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t.schemeFinderTitle}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            {t.schemeFinderSub} ({filteredSchemes.length} verified initiatives available)
          </p>
        </div>

        {/* Action Button: Matcher */}
        <button
          onClick={onOpenMatcher}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-orange-500/20 transition-all active:scale-95 self-start md:self-auto"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>Profile Matcher Engine</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-5 rounded-3xl bg-[#081226]/80 border border-white/10 space-y-4 backdrop-blur-2xl shadow-xl">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search schemes by keyword, ministry, benefits (e.g. Kisan, Scholarship, Solar)..."
              className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/30"
            />
          </div>

          {/* Level Filter */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-4 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="All">All Levels (Central & State)</option>
            <option value="Central">Central Govt Schemes</option>
            <option value="State">State Govt Schemes</option>
          </select>

          {/* State Filter */}
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-4 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            {statesList.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All States & UTs' : `State: ${st}`}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-medium shrink-0 mr-1 flex items-center gap-1.5 text-[11px]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" /> Category:
          </span>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl shrink-0 text-xs font-semibold transition-all ${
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

      {/* Schemes Grid with 3D Tilt and Elevation Card Styling */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 tilt-card-container">
        {filteredSchemes.map((scheme) => {
          const isSaved = savedSchemeIds.includes(scheme.id);
          const matchScore = getMatchScore(scheme);

          return (
            <div
              key={scheme.id}
              onMouseMove={(e) => {
                const card = e.currentTarget;
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const tiltX = ((y - centerY) / centerY) * -5;
                const tiltY = ((x - centerX) / centerX) * 5;

                card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}`);
                card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}`);
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
              }}
              onMouseLeave={(e) => {
                const card = e.currentTarget;
                card.style.setProperty('--tilt-x', '0');
                card.style.setProperty('--tilt-y', '0');
                card.style.removeProperty('--mouse-x');
                card.style.removeProperty('--mouse-y');
              }}
              className="frosted-card scheme-card-interactive rounded-3xl p-6 flex flex-col justify-between space-y-4 relative group cursor-pointer"
              onClick={() => setSelectedSchemeForModal(scheme)}
            >
              <div className="space-y-3.5 pop-3d">
                {/* Header: Category, Level & Match Ring */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {scheme.category}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-white/5 text-slate-300 border border-white/10">
                      {scheme.level === 'State' ? scheme.applicableState : 'Central'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Read Aloud Button */}
                    <ReadAloudButton
                      scheme={scheme}
                      language={language}
                      variant="icon-only"
                      customId={`scheme-top-${scheme.id}`}
                    />

                    {/* PDF Export Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        try {
                          exportSchemeToPDF(scheme);
                          showToast(t.pdfExported, scheme.name, 'success');
                        } catch (err) {
                          console.error('PDF export failed:', err);
                          showToast('Failed to export PDF', undefined, 'error');
                        }
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-white/10 transition-colors border border-transparent hover:border-cyan-500/30"
                      title={t.exportPDF}
                      aria-label={`${t.exportPDF} for ${scheme.name}`}
                    >
                      <FileDown className="w-4 h-4" />
                    </button>

                    {/* Bookmark button */}
                    <button
                      onClick={() => {
                        onToggleSaveScheme(scheme.id);
                        showToast(isSaved ? 'Removed from saved' : 'Scheme saved to Citizen Dashboard', scheme.name, 'success');
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-amber-400 hover:bg-white/10 transition-colors"
                      title={isSaved ? 'Remove from Saved' : 'Save Scheme'}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-amber-400 fill-amber-400" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Scheme Name */}
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-white group-hover:text-cyan-300 transition-colors leading-snug">
                    {scheme.name}
                  </h3>
                  {language === 'hi' && scheme.hindiName && (
                    <p className="text-xs text-slate-400 font-medium mt-0.5">{scheme.hindiName}</p>
                  )}
                  {language === 'kn' && scheme.kannadaName && (
                    <p className="text-xs text-slate-400 font-medium mt-0.5">{scheme.kannadaName}</p>
                  )}
                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                    {scheme.shortDescription}
                  </p>
                </div>

                {/* Benefits Highlights */}
                <div className="space-y-1 bg-slate-950/70 p-3.5 rounded-2xl border border-white/10 text-xs">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    Key Benefit
                  </span>
                  <p className="text-slate-200 line-clamp-2 leading-relaxed">
                    {scheme.benefits[0]}
                  </p>
                </div>

                {/* Eligibility Summary */}
                <div className="text-xs text-slate-400 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    Eligibility Overview
                  </span>
                  <p className="line-clamp-2 text-slate-300 text-xs leading-relaxed">
                    {scheme.eligibilityCriteria.summary}
                  </p>
                </div>
              </div>

              {/* Card Footer: Source Status & Actions */}
              <div className="pt-3.5 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSourceModal?.(scheme.officialSource);
                    }}
                    className="flex items-center gap-1.5 text-cyan-300 hover:underline"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{scheme.officialSource.domain}</span>
                  </button>
                  <span className="text-[10px] text-slate-500">Verified: {scheme.officialSource.lastVerifiedDate}</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSchemeForModal(scheme);
                    }}
                    className="flex-1 min-w-[90px] py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors border border-white/10"
                  >
                    <span>Full Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <div onClick={(e) => e.stopPropagation()}>
                    <ReadAloudButton
                      scheme={scheme}
                      language={language}
                      variant="compact"
                      customId={`finder-footer-${scheme.id}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      try {
                        exportSchemeToPDF(scheme);
                        showToast(t.pdfExported, scheme.name, 'success');
                      } catch (err) {
                        console.error('PDF export failed:', err);
                        showToast('Failed to export PDF', undefined, 'error');
                      }
                    }}
                    className="py-2 px-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center justify-center gap-1 transition-all"
                    title={t.exportPDF}
                    aria-label={`${t.exportPDF} for ${scheme.name}`}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span className="text-[11px]">PDF</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onConsultAI(`Explain ${scheme.name} and how I can apply`);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-cyan-500/15 border border-cyan-500/30 hover:bg-cyan-500/25 text-cyan-300 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    title="Ask GovAI about this scheme"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Ask AI</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Scheme Modal */}
      {selectedSchemeForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-3xl max-h-[90vh] bg-[#070E20]/95 border border-white/15 rounded-3xl shadow-2xl overflow-y-auto p-6 sm:p-8 space-y-6">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {selectedSchemeForModal.category}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                    {selectedSchemeForModal.fundingType}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  {selectedSchemeForModal.name}
                </h3>
                {language === 'hi' && selectedSchemeForModal.hindiName && (
                  <p className="text-sm text-cyan-300 font-medium mt-0.5">{selectedSchemeForModal.hindiName}</p>
                )}
                {language === 'kn' && selectedSchemeForModal.kannadaName && (
                  <p className="text-sm text-cyan-300 font-medium mt-0.5">{selectedSchemeForModal.kannadaName}</p>
                )}
                <p className="text-xs text-slate-400 mt-1">
                  {selectedSchemeForModal.ministry} · {selectedSchemeForModal.department}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <ReadAloudButton
                  scheme={selectedSchemeForModal}
                  language={language}
                  variant="default"
                  customId={`modal-${selectedSchemeForModal.id}`}
                />
                <button
                  type="button"
                  onClick={() => {
                    try {
                      exportSchemeToPDF(selectedSchemeForModal);
                      showToast(t.pdfExported, selectedSchemeForModal.name, 'success');
                    } catch (err) {
                      console.error('PDF export failed:', err);
                      showToast('Failed to export PDF', undefined, 'error');
                    }
                  }}
                  className="py-2 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  title={t.exportPDF}
                >
                  <FileDown className="w-4 h-4" />
                  <span>{t.exportPDF}</span>
                </button>
                <button
                  onClick={() => setSelectedSchemeForModal(null)}
                  className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scheme Benefits */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                Financial & Welfare Benefits
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {selectedSchemeForModal.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Eligibility Details */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Eligibility Conditions
              </h4>
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-xs sm:text-sm text-slate-200 space-y-2 leading-relaxed">
                <p>{selectedSchemeForModal.eligibilityCriteria.summary}</p>
                {selectedSchemeForModal.eligibilityCriteria.incomeLimitAnnual && (
                  <div className="text-xs text-slate-400 pt-2 border-t border-white/5">
                    <span className="font-bold text-slate-300">Income Limit: </span>
                    <span>Up to ₹{(selectedSchemeForModal.eligibilityCriteria.incomeLimitAnnual / 100000).toFixed(1)} Lakh / year</span>
                  </div>
                )}
              </div>
            </div>

            {/* Required Documents Checklist */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Required Documents Checklist
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedSchemeForModal.requiredDocuments.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-900/80 border border-white/10 text-xs text-slate-200 flex items-center gap-2.5"
                  >
                    <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Application Walkthrough */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Step-by-Step Official Application Process
              </h4>
              <div className="space-y-2">
                {selectedSchemeForModal.applicationProcess.map((step) => (
                  <div
                    key={step.step}
                    className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-xs flex items-start gap-3"
                  >
                    <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-xs shrink-0 border border-cyan-500/40 mt-0.5">
                      {step.step}
                    </span>
                    <div>
                      <div className="font-bold text-white text-xs sm:text-sm">{step.title}</div>
                      <p className="text-slate-400 mt-1 leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Portal Verification Box */}
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Official Government Source Verified</span>
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {selectedSchemeForModal.officialSource.title} ({selectedSchemeForModal.officialSource.domain})
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const src = selectedSchemeForModal.officialSource;
                    setSelectedSchemeForModal(null);
                    onOpenSourceModal?.(src);
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-colors"
                >
                  Inspect Source
                </button>
                <a
                  href={selectedSchemeForModal.officialSource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                >
                  <span>Visit Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
