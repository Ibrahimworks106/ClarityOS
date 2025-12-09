import { getConcepts } from './graphBuilder';
import { StudySet, Flashcard } from '../types';
import { useStore } from '../store/useStore';

export interface WeakSpot {
  concept: string;
  score: number; // 0-1, higher => weaker
  docs: string[];
  reasons: string[];
}

// Phase 1 heuristic-based weak-spot detection.
// Uses concept weights, document frequency, and flashcard mastery from study sets.
export async function detectWeakSpots(topK = 8): Promise<WeakSpot[]> {
  const concepts = getConcepts();
  // Read studySets from global store snapshot
  const { studySets } = useStore.getState();

  // Helper to compute mastery ratio for a concept across flashcards
  function computeMastery(conceptLabel: string) {
    let total = 0;
    let mastered = 0;
    for (const s of studySets as StudySet[]) {
      for (const f of s.flashcards as Flashcard[]) {
        const text = (f.front + ' ' + f.back).toLowerCase();
        if (text.includes(conceptLabel.toLowerCase().split(' ')[0])) {
          total++;
          if (f.status === 'mastered') mastered++;
        }
      }
    }
    if (total === 0) return { total: 0, mastered: 0, ratio: 0.15 }; // unknown => low mastery
    return { total, mastered, ratio: mastered / total };
  }

  // Compute raw scores
  const scored = concepts.map(c => {
    const mastery = computeMastery(c.label);
    // Higher weight indicates concept importance; more docs increases attention.
    const docsCount = (c.docs || []).length;

    // Heuristic: base weakness is inverse of mastery
    const base = 1 - mastery.ratio; // 0..1

    // amplify by document frequency (log-scale)
    const freqFactor = Math.log1p(docsCount + 1);

    // concept importance dampener (normalize weight)
    const importance = Math.min(1, (c.weight || 1) / 5);

    // raw score
    const raw = base * (1 + freqFactor * 0.3) * (1 + (1 - importance) * 0.5);

    return { concept: c.label, raw, docs: c.docs || [], mastery, weight: c.weight };
  });

  // normalize
  const maxRaw = scored.reduce((m, s) => Math.max(m, s.raw), 0) || 1;
  const withScore: WeakSpot[] = scored.map(s => ({
    concept: s.concept,
    score: Math.min(1, s.raw / maxRaw),
    docs: s.docs,
    reasons: [
      `Document frequency: ${s.docs.length}`,
      `Mastery ratio: ${(s.mastery.ratio * 100).toFixed(0)}%`,
      `Concept weight: ${s.weight}`
    ]
  }));

  withScore.sort((a, b) => b.score - a.score);
  return withScore.slice(0, topK);
}

export async function getWeakSpotsSnapshot(topK = 8) {
  return detectWeakSpots(topK);
}
