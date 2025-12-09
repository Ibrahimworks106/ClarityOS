import { getWeakSpotsSnapshot } from './weakSpotService';
import { useStore } from '../store/useStore';
import { StudySet, Flashcard } from '../types';

// Generate a simple study set (flashcards) from detected weak spots.
export async function generateStudySetFromWeakSpots(setTitle?: string, topK = 6) {
  const spots = await getWeakSpotsSnapshot(topK);
  const store = useStore.getState();

  const flashcards: Flashcard[] = spots.map((s, i) => ({
    id: `fc-${Date.now()}-${i}`,
    front: `What is ${s.concept}?`,
    back: `Definition: ${s.concept} — core idea. (Auto-generated, refine later.)`,
    hint: `Why it's important: ${s.reasons.join(' · ')}`,
    status: 'new'
  } as Flashcard));

  const newSet: StudySet = {
    id: `autoset-${Date.now()}`,
    title: setTitle || `AutoLearn Set — ${new Date().toLocaleDateString()}`,
    sourceId: undefined,
    dateCreated: new Date().toISOString().split('T')[0],
    notes: [],
    flashcards,
    quiz: [],
    exams: [],
    tutorHistory: [],
    progress: 0
  };

  store.addStudySet(newSet);
  store.addNotification('success', `Generated study set with ${flashcards.length} flashcards.`);

  return newSet;
}
