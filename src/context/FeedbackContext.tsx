import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Scheme, SchemeFeedbackEntry, SchemeRating } from '../types';
import { useToast } from '../components/Toast';
import { useAuth } from './AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface FeedbackContextType {
  feedbackMap: Record<string, SchemeFeedbackEntry>;
  rateScheme: (scheme: Scheme, rating: SchemeRating) => void;
  getSchemeRating: (schemeId: string) => SchemeRating | null;
  clearFeedback: (schemeId?: string) => void;
  getRecommendationBoost: (scheme: Scheme) => number;
  getPersonalizedMatchScore: (
    scheme: Scheme,
    baseScore: number
  ) => {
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
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore parse issues
    }
    return {};
  });

  const { showToast } = useToast();
  const { user, authReady } = useAuth();

  // Sync from Firestore when user signs in
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const path = 'schemeFeedback';
    (async () => {
      try {
        const q = query(collection(db, path), where('uid', '==', user.uid));
        const snap = await getDocs(q);
        if (!active) return;
        const remoteMap: Record<string, SchemeFeedbackEntry> = {};
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          remoteMap[d.schemeId] = {
            schemeId: d.schemeId,
            schemeName: d.schemeName,
            rating: d.rating === 'up' ? 'relevant' : 'not_relevant',
            timestamp: new Date().toISOString(),
            category: d.category,
            tags: [],
          };
        });
        if (Object.keys(remoteMap).length > 0) {
          setFeedbackMap((prev) => ({ ...prev, ...remoteMap }));
        }
      } catch (err) {
        console.warn('Scheme feedback remote sync warning:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackMap));
    } catch {
      // Ignore storage errors
    }
  }, [feedbackMap]);

  const persistRemoteRating = useCallback(
    async (scheme: Scheme, rating: SchemeRating | null) => {
      if (!user || !user.emailVerified) return;
      const docId = `${user.uid}_${scheme.id}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
      const path = `schemeFeedback/${docId}`;
      try {
        if (!rating) {
          await deleteDoc(doc(db, 'schemeFeedback', docId));
          return;
        }
        await setDoc(doc(db, 'schemeFeedback', docId), {
          uid: user.uid,
          schemeId: scheme.id.slice(0, 100),
          schemeName: scheme.name.slice(0, 200),
          category: scheme.category.slice(0, 80),
          rating: rating === 'relevant' ? 'up' : 'down',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user]
  );

  const rateScheme = useCallback(
    (scheme: Scheme, rating: SchemeRating) => {
      setFeedbackMap((prev) => {
        const current = prev[scheme.id];
        if (current && current.rating === rating) {
          const next = { ...prev };
          delete next[scheme.id];
          showToast('Feedback removed', scheme.name, 'info');
          void persistRemoteRating(scheme, null);
          return next;
        }

        const updatedEntry: SchemeFeedbackEntry = {
          schemeId: scheme.id,
          schemeName: scheme.name,
          rating,
          timestamp: new Date().toISOString(),
          category: scheme.category,
          tags: scheme.tags || [],
        };

        void persistRemoteRating(scheme, rating);

        if (rating === 'relevant') {
          showToast(
            'Marked as relevant',
            'Your feedback helps refine and prioritize similar initiatives.',
            'success'
          );
        } else {
          showToast(
            'Marked as not relevant',
            'Recommendation score lowered for this initiative.',
            'info'
          );
        }

        return { ...prev, [scheme.id]: updatedEntry };
      });
    },
    [persistRemoteRating, showToast]
  );

  const getSchemeRating = useCallback(
    (schemeId: string): SchemeRating | null => feedbackMap[schemeId]?.rating || null,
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

  const getRecommendationBoost = useCallback(
    (scheme: Scheme): number => {
      const directRating = feedbackMap[scheme.id]?.rating;
      let boost = 0;

      if (directRating === 'relevant') boost += 20;
      else if (directRating === 'not_relevant') boost -= 30;

      const allEntries: SchemeFeedbackEntry[] = Object.values(feedbackMap);
      const categoryRatings = allEntries.filter((e) => e.category === scheme.category);
      if (categoryRatings.length > 0) {
        const pos = categoryRatings.filter((e) => e.rating === 'relevant').length;
        const neg = categoryRatings.filter((e) => e.rating === 'not_relevant').length;
        boost += Math.max(-12, Math.min(12, (pos - neg) * 4));
      }

      if (scheme.tags && scheme.tags.length > 0) {
        let tagMatches = 0;
        allEntries.forEach((entry) => {
          if (entry.rating === 'relevant' && entry.tags) {
            tagMatches += entry.tags.filter((t) => scheme.tags.includes(t)).length;
          }
        });
        boost += Math.min(8, tagMatches * 2);
      }

      return boost;
    },
    [feedbackMap]
  );

  const getPersonalizedMatchScore = useCallback(
    (scheme: Scheme, baseScore: number) => {
      const boost = getRecommendationBoost(scheme);
      const directRating = feedbackMap[scheme.id]?.rating;
      let boostReason: string | undefined;

      if (directRating === 'relevant') boostReason = 'Marked relevant by you (+20%)';
      else if (directRating === 'not_relevant') boostReason = 'Marked not relevant (-30%)';
      else if (boost > 5) boostReason = 'Recommended based on your rated interests';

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
  if (!context) throw new Error('useSchemeFeedback must be used within a FeedbackProvider');
  return context;
};
