import React from 'react';
import { ThumbsUp, ThumbsDown, Sparkles } from 'lucide-react';
import { Scheme } from '../types';
import { useSchemeFeedback } from '../context/FeedbackContext';

interface SchemeFeedbackButtonProps {
  scheme: Scheme;
  variant?: 'compact' | 'standard' | 'pill';
  showLabel?: boolean;
  className?: string;
}

export const SchemeFeedbackButton: React.FC<SchemeFeedbackButtonProps> = ({
  scheme,
  variant = 'compact',
  showLabel = false,
  className = '',
}) => {
  const { getSchemeRating, rateScheme, getRecommendationBoost } = useSchemeFeedback();
  const currentRating = getSchemeRating(scheme.id);
  const boost = getRecommendationBoost(scheme);

  const isRelevant = currentRating === 'relevant';
  const isNotRelevant = currentRating === 'not_relevant';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-950/60 border border-white/10 backdrop-blur-md ${className}`}
    >
      {/* Thumbs Up Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          rateScheme(scheme, 'relevant');
        }}
        aria-pressed={isRelevant}
        aria-label={isRelevant ? 'Remove positive relevance rating' : 'Rate this scheme as relevant'}
        title={
          isRelevant
            ? 'Marked as relevant (Boosts recommendation). Click to undo.'
            : 'Rate as relevant to boost similar recommendations'
        }
        className={`flex items-center justify-center gap-1 transition-all rounded-lg text-xs font-semibold ${
          variant === 'pill'
            ? 'px-2.5 py-1.5'
            : variant === 'standard'
            ? 'px-2.5 py-1.5'
            : 'p-1.5'
        } ${
          isRelevant
            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/50 shadow-sm shadow-emerald-500/20 ring-1 ring-emerald-400/40'
            : 'text-slate-400 hover:text-emerald-300 hover:bg-emerald-500/10'
        }`}
      >
        <ThumbsUp
          className={`${variant === 'compact' ? 'w-3.5 h-3.5' : 'w-4 h-4'} ${
            isRelevant ? 'fill-emerald-400 text-emerald-300' : ''
          }`}
        />
        {(showLabel || variant === 'pill') && (
          <span className="text-[11px] font-medium leading-none">
            {isRelevant ? 'Relevant' : 'Helpful'}
          </span>
        )}
      </button>

      {/* Thumbs Down Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          rateScheme(scheme, 'not_relevant');
        }}
        aria-pressed={isNotRelevant}
        aria-label={isNotRelevant ? 'Remove negative relevance rating' : 'Rate this scheme as not relevant'}
        title={
          isNotRelevant
            ? 'Marked as not relevant. Click to undo.'
            : 'Rate as not relevant to deprioritize in results'
        }
        className={`flex items-center justify-center gap-1 transition-all rounded-lg text-xs font-semibold ${
          variant === 'pill'
            ? 'px-2.5 py-1.5'
            : variant === 'standard'
            ? 'px-2.5 py-1.5'
            : 'p-1.5'
        } ${
          isNotRelevant
            ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50 shadow-sm shadow-rose-500/20 ring-1 ring-rose-400/40'
            : 'text-slate-400 hover:text-rose-300 hover:bg-rose-500/10'
        }`}
      >
        <ThumbsDown
          className={`${variant === 'compact' ? 'w-3.5 h-3.5' : 'w-4 h-4'} ${
            isNotRelevant ? 'fill-rose-400 text-rose-300' : ''
          }`}
        />
        {(showLabel || variant === 'pill') && (
          <span className="text-[11px] font-medium leading-none">
            {isNotRelevant ? 'Not relevant' : 'Irrelevant'}
          </span>
        )}
      </button>

      {/* Feedback boost indicator if active and boosted */}
      {isRelevant && boost > 0 && (
        <span
          title="Recommendation boosted by your feedback"
          className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-[10px] font-mono text-emerald-400 font-bold"
        >
          <Sparkles className="w-2.5 h-2.5" />
          +{boost}%
        </span>
      )}
    </div>
  );
};
