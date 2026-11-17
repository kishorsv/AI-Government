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
  ChevronDown,
  ChevronUp,
  Building2, 
  UserCheck, 
  Calendar, 
  FileText, 
  X,
  SlidersHorizontal,
  Info,
  FileDown,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  TrendingUp,
  CheckCircle2,
  Coins,
  Users,
  Maximize2,
  Minimize2,
  ListChecks,
  Share2
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Language, OfficialSource, Scheme, UserProfile } from '../types';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { TRANSLATIONS } from '../data/translations';
import { useToast } from './Toast';
import { ReadAloudButton } from './ReadAloudButton';
import { exportSchemeToPDF } from '../utils/pdfExport';
import { buildWhatsAppSchemeShareUrl } from '../utils/whatsappShare';
import { SchemeFeedbackButton } from './SchemeFeedbackButton';
import { useSchemeFeedback } from '../context/FeedbackContext';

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
  const { 
    feedbackMap, 
    getPersonalizedMatchScore, 
    getSchemeRating, 
    getRecommendationBoost, 
    totalRatingsCount, 
    positiveRatingsCount, 
    negativeRatingsCount,
    clearFeedback 
  } = useSchemeFeedback();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'personalized' | 'match' | 'popular' | 'az'>('personalized');
  const [selectedSchemeForModal, setSelectedSchemeForModal] = useState<Scheme | null>(null);
  const [expandedSchemeIds, setExpandedSchemeIds] = useState<Set<string>>(new Set());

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

  // Helper to compute base dynamic match estimate
  const getBaseMatchScore = (scheme: Scheme) => {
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
    const list = SCHEMES_DATABASE.filter((scheme) => {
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

    // Sort the list based on selected criterion
    return list.sort((a, b) => {
      if (sortBy === 'personalized') {
        const aBase = getBaseMatchScore(a);
        const bBase = getBaseMatchScore(b);
        const aScore = getPersonalizedMatchScore(a, aBase).score;
        const bScore = getPersonalizedMatchScore(b, bBase).score;
        return bScore - aScore;
      }
      if (sortBy === 'match') {
        return getBaseMatchScore(b) - getBaseMatchScore(a);
      }
      if (sortBy === 'popular') {
        if (a.isPopular && !b.isPopular) return -1;
        if (!a.isPopular && b.isPopular) return 1;
        return getBaseMatchScore(b) - getBaseMatchScore(a);
      }
      if (sortBy === 'az') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });
  }, [selectedCategory, selectedLevel, selectedState, searchQuery, sortBy, feedbackMap, userProfile]);

  const toggleSchemeExpanded = (schemeId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setExpandedSchemeIds((prev) => {
      const next = new Set(prev);
      if (next.has(schemeId)) {
        next.delete(schemeId);
      } else {
        next.add(schemeId);
      }
      return next;
    });
  };

  const isAllExpanded = filteredSchemes.length > 0 && filteredSchemes.every((s) => expandedSchemeIds.has(s.id));
  const toggleExpandAll = () => {
    if (isAllExpanded) {
      setExpandedSchemeIds(new Set());
    } else {
      setExpandedSchemeIds(new Set(filteredSchemes.map((s) => s.id)));
    }
  };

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

          {/* Sort By Selector */}
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-3 bg-slate-950/80 border border-cyan-500/30 text-cyan-300 rounded-2xl text-xs font-semibold focus:outline-none focus:border-cyan-400"
              aria-label="Sort schemes"
            >
              <option value="personalized">✨ {t.sortByPersonalized}</option>
              <option value="match">🎯 {t.sortByMatch}</option>
              <option value="popular">🔥 Most Popular</option>
              <option value="az">🔤 {t.sortByAZ}</option>
            </select>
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

        {/* Feedback Refinement Indicator Banner if user has rated schemes */}
        {totalRatingsCount > 0 && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-cyan-950/40 border border-cyan-500/25 text-xs text-cyan-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>
                <strong>{t.feedbackRefined}</strong> ({positiveRatingsCount} marked relevant, {negativeRatingsCount} deprioritized)
              </span>
            </div>
            <button
              onClick={() => clearFeedback()}
              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-300 transition-colors underline font-medium self-end sm:self-auto"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t.clearFeedback}</span>
            </button>
          </div>
        )}

        {/* Category Filter Pills and View Density / Expand All Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1 border-t border-white/5">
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

          {/* Quick Expand All / Collapse All */}
          {filteredSchemes.length > 0 && (
            <button
              onClick={toggleExpandAll}
              className="self-end sm:self-center shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-cyan-500/15 text-slate-300 hover:text-cyan-300 border border-white/10 hover:border-cyan-500/30 text-xs font-medium transition-all"
              title={isAllExpanded ? 'Collapse all cards' : 'Expand all cards to show full benefits and eligibility'}
            >
              {isAllExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Collapse All Cards</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Expand All Details ({filteredSchemes.length})</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Schemes Grid with 3D Tilt and Elevation Card Styling */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 tilt-card-container items-start">
        {filteredSchemes.map((scheme) => {
          const isSaved = savedSchemeIds.includes(scheme.id);
          const baseMatch = getBaseMatchScore(scheme);
          const { score: matchScore, boost, boostReason } = getPersonalizedMatchScore(scheme, baseMatch);
          const userRating = getSchemeRating(scheme.id);
          const isExpanded = expandedSchemeIds.has(scheme.id);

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
                {/* Header: Category, Level, Feedback Rating & Action Buttons */}
                <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {scheme.category}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-white/5 text-slate-300 border border-white/10">
                      {scheme.level === 'State' ? scheme.applicableState : 'Central'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Relevance Feedback Thumbs Up / Thumbs Down */}
                    <SchemeFeedbackButton
                      scheme={scheme}
                      variant="compact"
                    />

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
                      onClick={(e) => {
                        e.stopPropagation();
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

                {/* Feedback status badge / Match affinity pill */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300">
                    Estimated Match: <strong className="text-cyan-300">{matchScore}%</strong>
                  </span>
                  {userRating === 'relevant' && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                      <ThumbsUp className="w-2.5 h-2.5 fill-emerald-300" /> Marked Relevant
                    </span>
                  )}
                  {userRating === 'not_relevant' && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                      <ThumbsDown className="w-2.5 h-2.5 fill-rose-300" /> Not Relevant
                    </span>
                  )}
                  {!userRating && boost > 5 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" /> AI Recommended (+{boost}%)
                    </span>
                  )}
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

                {/* Benefits Section: Collapsed Preview vs Expanded Full List */}
                <div className="space-y-1.5 bg-slate-950/70 p-3.5 rounded-2xl border border-white/10 text-xs transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      {isExpanded ? `${t.allKeyBenefits} (${scheme.benefits.length})` : 'Key Benefit'}
                    </span>
                    {!isExpanded && scheme.benefits.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => toggleSchemeExpanded(scheme.id, e)}
                        className="text-[10px] text-cyan-300 hover:text-cyan-200 font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/25 transition-colors flex items-center gap-1"
                        title="Click to expand all benefits inline"
                      >
                        <span>+{scheme.benefits.length - 1} more</span>
                        <ChevronDown className="w-3 h-3 text-cyan-400" />
                      </button>
                    )}
                  </div>

                  {!isExpanded ? (
                    <p className="text-slate-200 line-clamp-2 leading-relaxed">
                      {scheme.benefits[0]}
                    </p>
                  ) : (
                    <div className="space-y-2 mt-2 pt-2 border-t border-white/10">
                      {scheme.benefits.map((benefit, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-slate-200 text-xs leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Eligibility Requirements: Collapsed Overview vs Expanded Full Breakdown */}
                <div className="text-xs text-slate-400 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                      {isExpanded ? t.eligibilityCriteriaTitle : 'Eligibility Overview'}
                    </span>
                  </div>

                  <p className={`text-slate-300 text-xs leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                    {scheme.eligibilityCriteria.summary}
                  </p>

                  {/* Extra Structured Criteria revealed when Expanded */}
                  {isExpanded && (
                    <div className="space-y-2.5 pt-2.5 border-t border-white/10">
                      {/* Structured Criteria Badges Grid */}
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        {/* Income limit */}
                        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-0.5">
                          <div className="flex items-center gap-1 text-[10px] text-amber-300 font-semibold">
                            <Coins className="w-3 h-3" />
                            <span>{t.incomeCeilingLabel}</span>
                          </div>
                          <p className="text-slate-200 font-medium text-[11px] truncate">
                            {scheme.eligibilityCriteria.incomeLimitAnnual
                              ? `≤ ₹${(scheme.eligibilityCriteria.incomeLimitAnnual / 100000).toFixed(1)} Lakh / yr`
                              : 'No income ceiling'}
                          </p>
                        </div>

                        {/* Age limits */}
                        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-0.5">
                          <div className="flex items-center gap-1 text-[10px] text-cyan-300 font-semibold">
                            <Calendar className="w-3 h-3" />
                            <span>{t.ageBracketLabel}</span>
                          </div>
                          <p className="text-slate-200 font-medium text-[11px] truncate">
                            {scheme.eligibilityCriteria.ageMin || scheme.eligibilityCriteria.ageMax
                              ? `${scheme.eligibilityCriteria.ageMin ?? 0} - ${scheme.eligibilityCriteria.ageMax ?? 'Open'} yrs`
                              : 'All Age Groups'}
                          </p>
                        </div>
                      </div>

                      {/* Required Documents Checklist */}
                      {scheme.requiredDocuments && scheme.requiredDocuments.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <ListChecks className="w-3 h-3 text-emerald-400" />
                            {t.requiredDocsLabel}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {scheme.requiredDocuments.map((doc, dIdx) => (
                              <span
                                key={dIdx}
                                className="text-[10px] px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium"
                              >
                                ✓ {doc}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline Collapsible Toggle Button */}
                <button
                  type="button"
                  onClick={(e) => toggleSchemeExpanded(scheme.id, e)}
                  className={`w-full py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all group/expand ${
                    isExpanded 
                      ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300' 
                      : 'bg-white/[0.03] hover:bg-cyan-500/10 border-white/10 hover:border-cyan-500/30 text-slate-300 hover:text-cyan-300'
                  }`}
                  aria-expanded={isExpanded}
                >
                  <div className="flex items-center gap-1.5">
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5 text-cyan-400 transition-transform group-hover/expand:-translate-y-0.5" />
                        <span>{t.collapseCard}</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5 text-cyan-400 transition-transform group-hover/expand:translate-y-0.5" />
                        <span>{t.expandBenefitsEligibility}</span>
                      </>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-normal">
                    {isExpanded ? 'Fold preview' : `+${scheme.benefits.length - 1} benefits & criteria`}
                  </span>
                </button>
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

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSchemeForModal(scheme);
                    }}
                    className="flex-1 min-w-[96px] py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors border border-white/10"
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
                  <a
                    href={buildWhatsAppSchemeShareUrl(scheme, language)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      showToast(t.whatsappShareOpened, scheme.name, 'success');
                    }}
                    className="py-2 px-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1 transition-all"
                    title={t.shareWhatsApp}
                    aria-label={`${t.shareWhatsApp}: ${scheme.name}`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="text-[11px]">{t.share}</span>
                  </a>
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
                <SchemeFeedbackButton
                  scheme={selectedSchemeForModal}
                  variant="pill"
                  showLabel={true}
                />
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
                <a
                  href={buildWhatsAppSchemeShareUrl(selectedSchemeForModal, language)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => showToast(t.whatsappShareOpened, selectedSchemeForModal.name, 'success')}
                  className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  title={t.shareWhatsApp}
                  aria-label={`${t.shareWhatsApp}: ${selectedSchemeForModal.name}`}
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.share}</span>
                </a>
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
