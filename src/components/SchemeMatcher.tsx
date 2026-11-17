import React, { useState } from 'react';
import { 
  Sparkles, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  ArrowRight, 
  ExternalLink, 
  ShieldCheck, 
  RotateCcw,
  SlidersHorizontal,
  ChevronRight,
  Info,
  FileDown,
  ThumbsUp,
  ThumbsDown,
  Share2
} from 'lucide-react';
import { Language, OfficialSource, Scheme, SchemeMatchResult, UserProfile } from '../types';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { TRANSLATIONS } from '../data/translations';
import { ReadAloudButton } from './ReadAloudButton';
import { exportSchemeToPDF } from '../utils/pdfExport';
import { buildWhatsAppSchemeShareUrl } from '../utils/whatsappShare';
import { useToast } from './Toast';
import { SchemeFeedbackButton } from './SchemeFeedbackButton';
import { useSchemeFeedback } from '../context/FeedbackContext';

interface SchemeMatcherProps {
  language: Language;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onConsultAI: (query: string) => void;
  onSelectScheme: (scheme: Scheme) => void;
  onOpenSourceModal?: (source: OfficialSource) => void;
}

export const SchemeMatcher: React.FC<SchemeMatcherProps> = ({
  language,
  userProfile,
  setUserProfile,
  onConsultAI,
  onSelectScheme,
  onOpenSourceModal,
}) => {
  const t = TRANSLATIONS[language];
  const { showToast } = useToast();
  const { getSchemeRating, getRecommendationBoost, feedbackMap } = useSchemeFeedback();
  const [profileForm, setProfileForm] = useState<UserProfile>(userProfile);
  const [hasCalculated, setHasCalculated] = useState(false);

  const states = ['Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Uttar Pradesh', 'Telangana', 'Gujarat', 'Other'];
  const educationLevels = ['School (1-10th)', '10+2 / PUC', 'Undergraduate (BA/BSc/BTech)', 'Postgraduate (MA/MTech)', 'Diploma / ITI', 'Ph.D. / Research', 'None'];
  const occupations = ['Student', 'Farmer / Cultivator', 'Self-Employed / Freelancer', 'Salaried Employee', 'Daily Wage Worker', 'Business Owner', 'Unemployed Graduate'];
  const categories = ['General', 'OBC', 'SC', 'ST', 'EWS'];

  const calculateMatches = (): SchemeMatchResult[] => {
    return SCHEMES_DATABASE.map((scheme) => {
      const matchReasons: string[] = [];
      const potentialBlockers: string[] = [];
      let score = 50; // baseline

      // 1. State check
      if (scheme.level === 'Central') {
        score += 15;
        matchReasons.push('Central Government scheme open to all Indian citizens');
      } else if (scheme.applicableState) {
        if (profileForm.state && profileForm.state.toLowerCase() === scheme.applicableState.toLowerCase()) {
          score += 30;
          matchReasons.push(`Specifically benefits residents of ${scheme.applicableState}`);
        } else {
          score -= 40;
          potentialBlockers.push(`Restricted to residents of ${scheme.applicableState}`);
        }
      }

      // 2. Occupation & Education check
      if (profileForm.occupation === 'Student' && (scheme.category === 'Education' || scheme.tags.includes('Scholarship'))) {
        score += 25;
        matchReasons.push('Directly aligned with student educational support');
      }
      if (profileForm.occupation?.includes('Farmer') && scheme.category === 'Agriculture') {
        score += 30;
        matchReasons.push('Targeted farmer welfare and income support');
      }
      if (profileForm.occupation?.includes('Unemployed') && scheme.tags.includes('Youth')) {
        score += 25;
        matchReasons.push('Youth unemployment and skill development coverage');
      }

      // 3. Gender check
      if (scheme.eligibilityCriteria.gender && scheme.eligibilityCriteria.gender !== 'All') {
        if (profileForm.gender === scheme.eligibilityCriteria.gender) {
          score += 20;
          matchReasons.push(`Gender criterion satisfied (${scheme.eligibilityCriteria.gender})`);
        } else if (profileForm.gender) {
          score -= 50;
          potentialBlockers.push(`Exclusively for ${scheme.eligibilityCriteria.gender} citizens`);
        }
      }

      // 4. Income check
      if (scheme.eligibilityCriteria.incomeLimitAnnual && profileForm.annualIncome) {
        if (profileForm.annualIncome <= scheme.eligibilityCriteria.incomeLimitAnnual) {
          score += 15;
          matchReasons.push(`Income ₹${profileForm.annualIncome.toLocaleString('en-IN')} is within ₹${scheme.eligibilityCriteria.incomeLimitAnnual.toLocaleString('en-IN')} ceiling`);
        } else {
          score -= 35;
          potentialBlockers.push(`Family income exceeds the published ₹${(scheme.eligibilityCriteria.incomeLimitAnnual / 100000).toFixed(1)} Lakh limit`);
        }
      }

      // 5. Age check
      if (profileForm.age) {
        const minAge = scheme.eligibilityCriteria.ageMin ?? 0;
        const maxAge = scheme.eligibilityCriteria.ageMax ?? 100;
        if (profileForm.age >= minAge && profileForm.age <= maxAge) {
          score += 10;
          matchReasons.push(`Age (${profileForm.age} yrs) falls within the ${minAge}-${maxAge} year bracket`);
        } else {
          score -= 30;
          potentialBlockers.push(`Age bracket required is ${minAge}-${maxAge} years`);
        }
      }

      // 6. Citizen feedback & learned recommendation refinement
      const directRating = getSchemeRating(scheme.id);
      const feedbackBoost = getRecommendationBoost(scheme);

      if (directRating === 'relevant') {
        score += 20;
        matchReasons.push('Boosted: You previously marked this initiative as relevant');
      } else if (directRating === 'not_relevant') {
        score -= 30;
        potentialBlockers.push('Deprioritized: You previously rated this initiative as not relevant');
      } else if (feedbackBoost > 5) {
        score += feedbackBoost;
        matchReasons.push(`AI Recommendation Boost (+${feedbackBoost}%): High affinity with other initiatives you found relevant`);
      }

      let matchLevel: 'STRONG' | 'CONDITIONAL' | 'INSUFFICIENT_INFO' = 'INSUFFICIENT_INFO';
      if (score >= 75) {
        matchLevel = 'STRONG';
      } else if (score >= 45) {
        matchLevel = 'CONDITIONAL';
      } else {
        matchLevel = 'INSUFFICIENT_INFO';
      }

      return {
        scheme,
        matchLevel,
        matchScore: Math.max(10, Math.min(99, score)),
        matchedReasons: matchReasons.length > 0 ? matchReasons : ['Matches general demographic profile'],
        missingOrUnverifiedCriteria: potentialBlockers,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  };

  const matches = hasCalculated ? calculateMatches() : [];

  const handleRunMatcher = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile(profileForm);
    setHasCalculated(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-amber-300 text-xs font-semibold backdrop-blur-2xl">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Interactive Citizen Profiling Engine</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Find Schemes Relevant to You
        </h2>
        <p className="text-xs sm:text-sm text-slate-300">
          Enter your basic demographic profile below to calculate potential matching scores across 500+ Central and State welfare initiatives.
        </p>
      </div>

      {/* Profiling Form */}
      <form
        onSubmit={handleRunMatcher}
        className="p-6 sm:p-8 rounded-3xl bg-[#081226]/80 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-6 max-w-4xl mx-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* State of Residence */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">State of Residence</label>
            <select
              value={profileForm.state || ''}
              onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
              className="w-full px-3.5 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
              required
            >
              <option value="">Select State</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Occupation */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Occupation Category</label>
            <select
              value={profileForm.occupation || ''}
              onChange={(e) => setProfileForm({ ...profileForm, occupation: e.target.value })}
              className="w-full px-3.5 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
              required
            >
              <option value="">Select Occupation</option>
              {occupations.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          {/* Education Level */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Highest Education</label>
            <select
              value={profileForm.education || ''}
              onChange={(e) => setProfileForm({ ...profileForm, education: e.target.value })}
              className="w-full px-3.5 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="">Select Education</option>
              {educationLevels.map((ed) => (
                <option key={ed} value={ed}>{ed}</option>
              ))}
            </select>
          </div>

          {/* Age */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Age (Years)</label>
            <input
              type="number"
              min="1"
              max="110"
              value={profileForm.age || ''}
              onChange={(e) => setProfileForm({ ...profileForm, age: Number(e.target.value) })}
              placeholder="e.g. 21"
              className="w-full px-3.5 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Annual Family Income */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Annual Family Income (₹)</label>
            <input
              type="number"
              step="10000"
              value={profileForm.annualIncome || ''}
              onChange={(e) => setProfileForm({ ...profileForm, annualIncome: Number(e.target.value) })}
              placeholder="e.g. 180000"
              className="w-full px-3.5 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Social Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Social Category</label>
            <select
              value={profileForm.category || ''}
              onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value as any })}
              className="w-full px-3.5 py-3 bg-slate-950/80 border border-white/10 rounded-2xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Profile criteria is processed locally for informational matching.</span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs sm:text-sm shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Calculate Potential Matches</span>
          </button>
        </div>
      </form>

      {/* Matching Results Section */}
      {hasCalculated && (
        <div className="space-y-6 max-w-4xl mx-auto pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">
              Potential Matches ({matches.length} Schemes Analyzed)
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Sorted by Relevance Score
            </span>
          </div>

          <div className="space-y-4 tilt-card-container">
            {matches.map((item) => {
              const { scheme, matchLevel, matchScore, matchedReasons, missingOrUnverifiedCriteria } = item;
              
              const isStrong = matchLevel === 'STRONG';
              const isConditional = matchLevel === 'CONDITIONAL';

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
                    const tiltX = ((y - centerY) / centerY) * -4;
                    const tiltY = ((x - centerX) / centerX) * 4;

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
                  className={`p-6 rounded-3xl border transition-all frosted-card scheme-card-interactive ${
                    isStrong
                      ? 'border-emerald-500/40 shadow-emerald-500/10 shadow-lg'
                      : isConditional
                      ? 'border-amber-500/30'
                      : 'border-white/10 opacity-85'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      {/* Match Status Badge & Circular Percentage Ring */}
                      <div className="flex items-center gap-3 mb-2">
                        {/* Circular match SVG ring */}
                        <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                          <svg className="w-12 h-12 transform -rotate-90">
                            <circle
                              cx="24"
                              cy="24"
                              r="20"
                              stroke="rgba(255,255,255,0.1)"
                              strokeWidth="3.5"
                              fill="transparent"
                            />
                            <circle
                              cx="24"
                              cy="24"
                              r="20"
                              stroke={isStrong ? '#10B981' : isConditional ? '#F59E0B' : '#94A3B8'}
                              strokeWidth="3.5"
                              strokeDasharray={125.6}
                              strokeDashoffset={125.6 - (125.6 * matchScore) / 100}
                              strokeLinecap="round"
                              fill="transparent"
                              className="transition-all duration-1000 ease-out"
                            />
                          </svg>
                          <span className="absolute text-xs font-mono font-bold text-white">
                            {matchScore}%
                          </span>
                        </div>

                        <div>
                          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">
                            AI Relevance Estimate (Not official eligibility)
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {isStrong ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                <CheckCircle2 className="w-3 h-3" />
                                Strong match based on inputs
                              </span>
                            ) : isConditional ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                <AlertCircle className="w-3 h-3" />
                                Requires additional verification
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-slate-400 border border-white/10">
                                <HelpCircle className="w-3 h-3" />
                                Insufficient data
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Scheme Name */}
                      <h4 className="text-lg sm:text-xl font-bold text-white">
                        {scheme.name}
                      </h4>
                      {language === 'hi' && scheme.hindiName && (
                        <p className="text-xs text-slate-400 font-medium mt-0.5">{scheme.hindiName}</p>
                      )}
                      {language === 'kn' && scheme.kannadaName && (
                        <p className="text-xs text-slate-400 font-medium mt-0.5">{scheme.kannadaName}</p>
                      )}
                      <p className="text-xs text-slate-400 mt-1">
                        {scheme.ministry} · {scheme.level} ({scheme.category})
                      </p>
                    </div>

                    {/* Quick Actions: Rate Relevance + Read Aloud + PDF Export + Consult AI */}
                    <div className="flex items-center gap-2 self-start shrink-0 flex-wrap">
                      <SchemeFeedbackButton
                        scheme={scheme}
                        variant="standard"
                        showLabel={true}
                      />
                      <ReadAloudButton
                        scheme={scheme}
                        language={language}
                        variant="default"
                        customId={`matcher-scheme-${scheme.id}`}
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
                        className="py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                        title={t.exportPDF}
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <a
                        href={buildWhatsAppSchemeShareUrl(scheme, language)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => showToast(t.whatsappShareOpened, scheme.name, 'success')}
                        className="py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                        title={t.shareWhatsApp}
                        aria-label={`${t.shareWhatsApp}: ${scheme.name}`}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{t.share}</span>
                      </a>
                      <button
                        onClick={() => onConsultAI(`Explain why ${scheme.name} may be relevant for my profile (${profileForm.occupation || 'citizen'} in ${profileForm.state || 'India'})`)}
                        className="px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ask AI Why</span>
                      </button>
                    </div>
                  </div>

                  {/* Why it matched */}
                  <div className="mt-4 p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
                    <span className="text-[10px] uppercase font-bold text-cyan-300 tracking-wider">
                      Why this scheme appears potentially relevant:
                    </span>
                    <ul className="space-y-1 text-slate-200 list-disc list-inside leading-relaxed">
                      {matchedReasons.map((reason, idx) => (
                        <li key={idx}>{reason}</li>
                      ))}
                    </ul>

                    {missingOrUnverifiedCriteria.length > 0 && (
                      <div className="pt-2.5 border-t border-white/10 text-amber-300 text-xs space-y-1">
                        <span className="font-bold block text-[11px]">Caveats to verify on official portal:</span>
                        <ul className="list-disc list-inside space-y-0.5 text-amber-200/90">
                          {missingOrUnverifiedCriteria.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Mandatory Disclaimer */}
                  <div className="mt-3 text-[11px] text-slate-400 italic">
                    This scheme appears potentially relevant based on the information provided. Verify eligibility on the official source before taking action.
                  </div>

                  {/* Footer actions */}
                  <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
                    <button
                      onClick={() => onOpenSourceModal?.(scheme.officialSource)}
                      className="text-xs text-cyan-300 font-bold hover:underline flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Verified: {scheme.officialSource.domain}</span>
                    </button>

                    <button
                      onClick={() => onSelectScheme(scheme)}
                      className="text-xs text-white hover:text-cyan-300 font-bold flex items-center gap-1"
                    >
                      <span>View Full Checklist & Process</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
