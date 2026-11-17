import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  ChevronRight,
  FileDown,
  Share2,
  BellRing,
  FileWarning,
  ExternalLink,
} from 'lucide-react';
import { Language, OfficialSource, Scheme, SchemeMatchResult, UserProfile } from '../types';
import { SCHEMES_DATABASE } from '../data/schemesData';
import { UPDATES_DATABASE } from '../data/updatesData';
import { getT } from '../data/translations';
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

const COMMON_DOCUMENTS = [
  'Aadhaar Card',
  'Income Certificate',
  'Caste Certificate',
  'Bank Passbook',
  'Ration Card',
  'Land RTC / Khata',
  'Domicile Certificate',
  'Student ID / Marks Card',
];

export const SchemeMatcher: React.FC<SchemeMatcherProps> = ({
  language,
  userProfile,
  setUserProfile,
  onConsultAI,
  onSelectScheme,
  onOpenSourceModal,
}) => {
  const t = getT(language);
  const { showToast } = useToast();
  const { getSchemeRating, getRecommendationBoost } = useSchemeFeedback();
  const [profileForm, setProfileForm] = useState<UserProfile>({
    ...userProfile,
    declaredDocuments: userProfile.declaredDocuments || ['Aadhaar Card', 'Bank Passbook'],
  });
  const [hasCalculated, setHasCalculated] = useState(false);

  const states = ['Karnataka', 'Maharashtra', 'Delhi', 'Tamil Nadu', 'Uttar Pradesh', 'Telangana', 'Gujarat', 'Other'];
  const educationLevels = [
    'School (1-10th)',
    '10+2 / PUC',
    'Undergraduate (BA/BSc/BTech)',
    'Postgraduate (MA/MTech)',
    'Diploma / ITI',
    'Ph.D. / Research',
    'None',
  ];
  const occupations = [
    'Student',
    'Farmer / Cultivator',
    'Self-Employed / Freelancer',
    'Salaried Employee',
    'Daily Wage Worker',
    'Business Owner',
    'Unemployed Graduate',
  ];
  const categories = ['General', 'OBC', 'SC', 'ST', 'EWS'];

  const toggleDeclaredDoc = (docName: string) => {
    setProfileForm((prev) => {
      const current = prev.declaredDocuments || [];
      const next = current.includes(docName)
        ? current.filter((d) => d !== docName)
        : [...current, docName];
      return { ...prev, declaredDocuments: next };
    });
  };

  const calculateMatches = (): SchemeMatchResult[] => {
    const ownedDocs = (profileForm.declaredDocuments || []).map((d) => d.toLowerCase());

    return SCHEMES_DATABASE.map((scheme) => {
      const matchReasons: string[] = [];
      const potentialBlockers: string[] = [];
      let score = 50;

      if (scheme.level === 'Central') {
        score += 15;
        matchReasons.push('Central Government scheme open across Indian states');
      } else if (scheme.applicableState) {
        if (profileForm.state && profileForm.state.toLowerCase() === scheme.applicableState.toLowerCase()) {
          score += 30;
          matchReasons.push(`Matches your declared state: ${scheme.applicableState}`);
        } else {
          score -= 40;
          potentialBlockers.push(`Restricted to residents of ${scheme.applicableState}`);
        }
      }

      if (
        (profileForm.occupation === 'Student' || profileForm.isStudent) &&
        (scheme.category === 'Education' || scheme.tags.includes('Scholarship'))
      ) {
        score += 22;
        matchReasons.push('Matches student & educational support profile');
      }
      if ((profileForm.occupation?.includes('Farmer') || profileForm.isFarmer) && scheme.category === 'Agriculture') {
        score += 28;
        matchReasons.push('Matches farmer & agricultural income profile');
      }
      if (profileForm.occupation?.includes('Unemployed') && scheme.tags.includes('Youth')) {
        score += 22;
        matchReasons.push('Aligned with youth employment and skill allowances');
      }

      if (scheme.eligibilityCriteria.gender && scheme.eligibilityCriteria.gender !== 'All') {
        if (profileForm.gender === scheme.eligibilityCriteria.gender) {
          score += 18;
          matchReasons.push(`Gender criterion matched (${scheme.eligibilityCriteria.gender})`);
        } else if (profileForm.gender && profileForm.gender !== 'Prefer not to say') {
          score -= 45;
          potentialBlockers.push(`Intended for ${scheme.eligibilityCriteria.gender} applicants`);
        }
      }

      if (scheme.eligibilityCriteria.incomeLimitAnnual && profileForm.annualIncome >= 0) {
        if (profileForm.annualIncome <= scheme.eligibilityCriteria.incomeLimitAnnual) {
          score += 15;
          matchReasons.push(
            `Declared annual income ₹${profileForm.annualIncome.toLocaleString('en-IN')} is within ₹${scheme.eligibilityCriteria.incomeLimitAnnual.toLocaleString('en-IN')} ceiling`
          );
        } else {
          score -= 35;
          potentialBlockers.push(
            `Declared income exceeds ₹${(scheme.eligibilityCriteria.incomeLimitAnnual / 100000).toFixed(1)} Lakh ceiling`
          );
        }
      }

      if (profileForm.age) {
        const minAge = scheme.eligibilityCriteria.ageMin ?? 0;
        const maxAge = scheme.eligibilityCriteria.ageMax ?? 100;
        if (profileForm.age >= minAge && profileForm.age <= maxAge) {
          score += 10;
          matchReasons.push(`Age (${profileForm.age} yrs) fits published ${minAge}–${maxAge} range`);
        } else {
          score -= 30;
          potentialBlockers.push(`Published age range is ${minAge}–${maxAge} years`);
        }
      }

      // Compute Missing Documents gap against declared documents
      const missingDocuments = scheme.requiredDocuments.filter((reqDoc) => {
        const reqLower = reqDoc.toLowerCase();
        return !ownedDocs.some((owned) => {
          const keyword = owned.split(' ')[0];
          return reqLower.includes(keyword);
        });
      });

      const directRating = getSchemeRating(scheme.id);
      const feedbackBoost = getRecommendationBoost(scheme);
      if (directRating === 'relevant') {
        score += 18;
        matchReasons.push('Prioritized based on your positive relevance rating');
      } else if (directRating === 'not_relevant') {
        score -= 30;
        potentialBlockers.push('Deprioritized per your previous feedback');
      } else if (feedbackBoost > 5) {
        score += feedbackBoost;
        matchReasons.push(`Boosted (+${feedbackBoost}%) from related category interest`);
      }

      const matchLevel: 'STRONG' | 'CONDITIONAL' | 'INSUFFICIENT_INFO' =
        score >= 75 ? 'STRONG' : score >= 45 ? 'CONDITIONAL' : 'INSUFFICIENT_INFO';

      return {
        scheme,
        matchLevel,
        matchScore: Math.max(10, Math.min(99, score)),
        matchedReasons: matchReasons.length > 0 ? matchReasons : ['General demographic profile match'],
        missingOrUnverifiedCriteria: potentialBlockers,
        missingDocuments,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  };

  const matches = hasCalculated ? calculateMatches() : [];

  const relevantUpdates = useMemo(() => {
    return UPDATES_DATABASE.filter(
      (u) => !u.applicableState || !profileForm.state || u.applicableState === profileForm.state
    ).slice(0, 3);
  }, [profileForm.state]);

  const handleRunMatcher = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile(profileForm);
    setHasCalculated(true);
    showToast('Discovery Completed', 'Missing documents and relevance scores computed.', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-cyan-300 text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>Invisible Benefits Discovery Engine</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Discover Schemes &amp; Missing Document Gaps
        </h2>
        <p className="text-xs sm:text-sm text-slate-300">
          Analyze your voluntarily entered profile to uncover overlooked Central and State benefits, income &amp; education requirements, missing documents, and official application portals.
        </p>
      </div>

      {/* Profiling Form */}
      <form
        onSubmit={handleRunMatcher}
        className="p-6 sm:p-8 rounded-3xl frosted-glass-elevated space-y-6 max-w-4xl mx-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">State of Residence</label>
            <select
              value={profileForm.state || ''}
              onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
              required
            >
              <option value="">Select State</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Occupation</label>
            <select
              value={profileForm.occupation || ''}
              onChange={(e) => setProfileForm({ ...profileForm, occupation: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
              required
            >
              <option value="">Select Occupation</option>
              {occupations.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Highest Education</label>
            <select
              value={profileForm.education || ''}
              onChange={(e) => setProfileForm({ ...profileForm, education: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="">Select Education</option>
              {educationLevels.map((ed) => (
                <option key={ed} value={ed}>
                  {ed}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Age (Years)</label>
            <input
              type="number"
              min="1"
              max="110"
              value={profileForm.age || ''}
              onChange={(e) => setProfileForm({ ...profileForm, age: Number(e.target.value) })}
              placeholder="e.g. 21"
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Annual Family Income (₹)</label>
            <input
              type="number"
              step="10000"
              value={profileForm.annualIncome ?? ''}
              onChange={(e) => setProfileForm({ ...profileForm, annualIncome: Number(e.target.value) })}
              placeholder="e.g. 180000"
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Social Category</label>
            <select
              value={profileForm.category || ''}
              onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value as any })}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Declared Documents Selector */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <span className="text-xs font-bold text-slate-300 block">
            Documents You Currently Hold (for Missing Document Gap Detection):
          </span>
          <div className="flex flex-wrap gap-2">
            {COMMON_DOCUMENTS.map((docName) => {
              const selected = (profileForm.declaredDocuments || []).includes(docName);
              return (
                <button
                  type="button"
                  key={docName}
                  onClick={() => toggleDeclaredDoc(docName)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-white'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {docName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Results are informational estimates — never an official eligibility guarantee.</span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Analyze Eligible Schemes</span>
          </button>
        </div>
      </form>

      {/* Relevant Updates Notification Bar */}
      {hasCalculated && relevantUpdates.length > 0 && (
        <div className="max-w-4xl mx-auto p-4 rounded-2xl bg-violet-500/10 border border-violet-500/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-violet-300 uppercase tracking-wider">
            <BellRing className="w-4 h-4" />
            <span>Relevant Scheme Updates for {profileForm.state || 'India'}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {relevantUpdates.map((upd) => (
              <a
                key={upd.id}
                href={upd.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl bg-slate-950/60 border border-white/10 hover:border-violet-400/50 text-xs space-y-1 transition-colors"
              >
                <div className="font-bold text-white line-clamp-1">{upd.title}</div>
                <div className="text-[11px] text-slate-400 line-clamp-2">{upd.summary}</div>
                <div className="text-[10px] text-cyan-300 font-semibold flex items-center gap-1">
                  <span>Official Notice</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Matching Results */}
      {hasCalculated && (
        <div className="space-y-5 max-w-4xl mx-auto pt-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xl font-bold text-white">
              Discovered Schemes ({matches.length} Analyzed)
            </h3>
            <span className="text-xs text-slate-400 font-mono-data">Sorted by Profile & Document Fit</span>
          </div>

          <div className="space-y-4">
            {matches.map((item) => {
              const {
                scheme,
                matchLevel,
                matchScore,
                matchedReasons,
                missingOrUnverifiedCriteria,
                missingDocuments = [],
              } = item;
              const isStrong = matchLevel === 'STRONG';
              const isConditional = matchLevel === 'CONDITIONAL';

              return (
                <div
                  key={scheme.id}
                  className={`p-6 rounded-3xl border frosted-card scheme-card-interactive ${
                    isStrong ? 'border-emerald-500/40' : isConditional ? 'border-amber-500/30' : 'border-white/10 opacity-90'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                          <svg className="w-12 h-12 transform -rotate-90">
                            <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.1)" strokeWidth="3.5" fill="transparent" />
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
                            />
                          </svg>
                          <span className="absolute text-xs font-mono-data font-bold text-white">{matchScore}%</span>
                        </div>

                        <div>
                          <div className="text-[10px] font-mono-data text-slate-400 uppercase tracking-wide">
                            Estimated Relevance (Verify on Official Portal)
                          </div>
                          <div className="mt-0.5">
                            {isStrong ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                                <CheckCircle2 className="w-3 h-3" /> Strong profile alignment
                              </span>
                            ) : isConditional ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                                <AlertCircle className="w-3 h-3" /> Conditional — check missing criteria
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-white/10 text-slate-400">
                                <HelpCircle className="w-3 h-3" /> Needs verification
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <h4 className="text-lg sm:text-xl font-bold text-white">{scheme.name}</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        {scheme.ministry} · {scheme.level} ({scheme.category})
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start shrink-0 flex-wrap">
                      <SchemeFeedbackButton scheme={scheme} variant="standard" showLabel={true} />
                      <ReadAloudButton
                        scheme={scheme}
                        language={language}
                        variant="default"
                        customId={`matcher-scheme-${scheme.id}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          exportSchemeToPDF(scheme);
                          showToast(t.pdfExported, scheme.name, 'success');
                        }}
                        className="py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <a
                        href={buildWhatsAppSchemeShareUrl(scheme, language)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => showToast(t.whatsappShareOpened, scheme.name, 'success')}
                        className="py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{t.share}</span>
                      </a>
                      <button
                        onClick={() =>
                          onConsultAI(
                            `Explain eligibility, income/education rules, and application steps for ${scheme.name}`
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ask AI</span>
                      </button>
                    </div>
                  </div>

                  {/* Eligibility, Income/Education, & Missing Documents Breakdown */}
                  <div className="mt-4 p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 border-b border-white/10">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400">Income Requirement</span>
                        <div className="font-semibold text-white">
                          {scheme.eligibilityCriteria.incomeLimitAnnual
                            ? `Up to ₹${scheme.eligibilityCriteria.incomeLimitAnnual.toLocaleString('en-IN')} / year`
                            : 'Check official notification (no blanket cap stated)'}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400">Education / Target Group</span>
                        <div className="font-semibold text-white">
                          {scheme.eligibilityCriteria.educationLevel?.join(', ') || scheme.eligibilityCriteria.summary}
                        </div>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-cyan-300 tracking-wider">
                        Why this appears relevant
                      </span>
                      <ul className="mt-1 space-y-1 text-slate-200 list-disc list-inside">
                        {matchedReasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </div>

                    {missingDocuments.length > 0 && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                        <span className="font-bold text-amber-300 flex items-center gap-1.5 text-[11px]">
                          <FileWarning className="w-3.5 h-3.5" />
                          Potentially Missing Documents ({missingDocuments.length}):
                        </span>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {missingDocuments.map((docItem, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-slate-950/60 border border-amber-500/30 text-amber-200 text-[11px]"
                            >
                              {docItem}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {missingOrUnverifiedCriteria.length > 0 && (
                      <div className="pt-2 border-t border-white/10 text-amber-300 space-y-1">
                        <span className="font-bold block text-[11px]">Eligibility Caveats:</span>
                        <ul className="list-disc list-inside space-y-0.5 text-amber-200/90">
                          {missingOrUnverifiedCriteria.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 text-[11px] text-slate-400 italic">
                    Advisory notice: Final eligibility is determined solely by the official sanctioning authority when applying on the government portal.
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <a
                        href={scheme.officialSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-cyan-300 font-bold hover:underline flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Apply on {scheme.officialSource.domain}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      {onOpenSourceModal && (
                        <button
                          type="button"
                          onClick={() => onOpenSourceModal(scheme.officialSource)}
                          className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                        >
                          Source Audit
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => onSelectScheme(scheme)}
                      className="text-xs text-white hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>View Full Checklist & Steps</span>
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
