import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Scheme, SchemeFeedbackEntry, SchemeRating } from '../types';
import { useToast } from '../components/Toast';

interface FeedbackContextType {
  feedbackMap: Record<string, SchemeFeedbackEntry>;
  rateScheme: (scheme: Scheme, rating: SchemeRating) => void;
  getSchemeRating: (schemeId: string) => SchemeRating | null;
  clearFeedback: (schemeId?: string) => void;
  getRecommendationBoost: (scheme: Scheme) => number;
  getPersonalizedMatchScore: (scheme: Scheme, baseScore: number) => {
    score: number;
    boost: number;
    boostReason?: string;
  };
  totalRatingsCount: number;
  positiveRatingsCount: number;
  negativeRatingsCount: number;
}

const STORAGE_KEY = 'govai_scheme_feedback_v1';

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export const FeedbackProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [feedbackMap, setFeedbackMap] = useState<Record<string, SchemeFeedbackEntry>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load feedback from localStorage:', e);
    }
    return {};
  });

  const { showToast } = useToast();

  // Persist to localStorage whenever feedbackMap changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackMap));
    } catch (e) {
      console.warn('Failed to save feedback to localStorage:', e);
    }
  }, [feedbackMap]);

  const rateScheme = useCallback(
    (scheme: Scheme, rating: SchemeRating) => {
      setFeedbackMap((prev) => {
        const current = prev[scheme.id];

        // If clicking the same rating, toggle it off (clear rating)
        if (current && current.rating === rating) {
          const next = { ...prev };
          delete next[scheme.id];
          showToast('Feedback removed', scheme.name, 'info');
          return next;
        }

        // Otherwise set or update the rating
        const updatedEntry: SchemeFeedbackEntry = {
          schemeId: scheme.id,
          schemeName: scheme.name,
          rating,
          timestamp: new Date().toISOString(),
          category: scheme.category,
          tags: scheme.tags || [],
        };

        const next = {
          ...prev,
          [scheme.id]: updatedEntry,
        };

        if (rating === 'relevant') {
          showToast(
            'Marked as relevant 👍',
            'Your feedback helps refine and prioritize similar initiatives for you.',
            'success'
          );
        } else {
          showToast(
            'Marked as not relevant 👎',
            'Recommendation score lowered for this initiative.',
            'info'
          );
        }

        return next;
      });
    },
    [showToast]
  );

  const getSchemeRating = useCallback(
    (schemeId: string): SchemeRating | null => {
      return feedbackMap[schemeId]?.rating || null;
    },
    [feedbackMap]
  );

  const clearFeedback = useCallback(
    (schemeId?: string) => {
      setFeedbackMap((prev) => {
        if (schemeId) {
          const next = { ...prev };
          delete next[schemeId];
          return next;
        }
        return {};
      });
      showToast('Feedback history reset', undefined, 'info');
    },
    [showToast]
  );

  /**
   * Calculates recommendation boost based on direct rating, category affinity, and tag affinity.
   */
  const getRecommendationBoost = useCallback(
    (scheme: Scheme): number => {
      const directRating = feedbackMap[scheme.id]?.rating;
      let boost = 0;

      // 1. Direct feedback impact
      if (directRating === 'relevant') {
        boost += 20;
      } else if (directRating === 'not_relevant') {
        boost -= 30;
      }

      // 2. Category affinity learned from citizen ratings
      const allEntries: SchemeFeedbackEntry[] = Object.values(feedbackMap);
      const categoryRatings = allEntries.filter((e) => e.category === scheme.category);
      if (categoryRatings.length > 0) {
        const positiveCategoryCount = categoryRatings.filter((e) => e.rating === 'relevant').length;
        const negativeCategoryCount = categoryRatings.filter((e) => e.rating === 'not_relevant').length;
        const netCategoryAffinity = positiveCategoryCount - negativeCategoryCount;

        // Add proportional category boost (+3 to +12) or penalty (-3 to -12)
        boost += Math.max(-12, Math.min(12, netCategoryAffinity * 4));
      }

      // 3. Tag affinity
      if (scheme.tags && scheme.tags.length > 0) {
        let tagMatches = 0;
        allEntries.forEach((entry) => {
          if (entry.rating === 'relevant' && entry.tags) {
            const shared = entry.tags.filter((t) => scheme.tags.includes(t));
            tagMatches += shared.length;
          }
        });
        boost += Math.min(8, tagMatches * 2);
      }

      return boost;
    },
    [feedbackMap]
  );

  /**
   * Computes personalized match score combining base score with recommendation feedback boost.
   */
  const getPersonalizedMatchScore = useCallback(
    (scheme: Scheme, baseScore: number) => {
      const boost = getRecommendationBoost(scheme);
      const directRating = feedbackMap[scheme.id]?.rating;
      let boostReason: string | undefined;

      if (directRating === 'relevant') {
        boostReason = 'Marked relevant by you (+20%)';
      } else if (directRating === 'not_relevant') {
        boostReason = 'Marked not relevant (-30%)';
      } else if (boost > 5) {
        boostReason = 'Recommended based on your rated interests';
      }

      const score = Math.max(5, Math.min(99, baseScore + boost));
      return { score, boost, boostReason };
    },
    [feedbackMap, getRecommendationBoost]
  );

  const allEntriesList: SchemeFeedbackEntry[] = Object.values(feedbackMap);
  const totalRatingsCount = Object.keys(feedbackMap).length;
  const positiveRatingsCount = allEntriesList.filter((e) => e.rating === 'relevant').length;
  const negativeRatingsCount = allEntriesList.filter((e) => e.rating === 'not_relevant').length;

  return (
    <FeedbackContext.Provider
      value={{
        feedbackMap,
        rateScheme,
        getSchemeRating,
        clearFeedback,
        getRecommendationBoost,
        getPersonalizedMatchScore,
        totalRatingsCount,
        positiveRatingsCount,
        negativeRatingsCount,
      }}
    >
      {children}
    </FeedbackContext.Provider>
  );
};

export const useSchemeFeedback = (): FeedbackContextType => {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error('useSchemeFeedback must be used within a FeedbackProvider');
  }
  return context;
};
