import { Flashcard } from '../types';

export type Rating = 'again' | 'hard' | 'good' | 'easy';

function ratingToQuality(r: Rating) {
  switch (r) {
    case 'again': return 0;
    case 'hard': return 3;
    case 'good': return 4;
    case 'easy': return 5;
    default: return 0;
  }
}

// SM-2 inspired scheduler. Mutates minimal fields and returns update object.
export function srsUpdate(card: Flashcard, rating: Rating) {
  const q = ratingToQuality(rating);

  const prevEF = typeof card.easeFactor === 'number' ? card.easeFactor : 2.5;
  const prevReps = typeof (card as any).repetitions === 'number' ? (card as any).repetitions : 0;
  const prevInterval = typeof card.interval === 'number' ? card.interval : 0;

  let ef = prevEF;
  // update ease factor only when quality >= 3
  ef = ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (ef < 1.3) ef = 1.3;

  let repetitions = prevReps;
  let interval = prevInterval;

  if (q < 3) {
    repetitions = 0;
    interval = 0; // due now / again
  } else {
    repetitions = prevReps + 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.round((prevInterval || 6) * ef);
  }

  const nextDue = new Date();
  // interval 0 means review today (set dueDate to today)
  nextDue.setDate(nextDue.getDate() + (interval > 0 ? interval : 0));

  // status mapping
  let status: Flashcard['status'] = 'learning';
  if (repetitions >= 3 && q >= 4) status = 'mastered';
  else if (q >= 3) status = 'review';

  return {
    interval,
    easeFactor: parseFloat(ef.toFixed(2)),
    repetitions,
    dueDate: nextDue.toISOString(),
    status,
    lastReviewed: new Date().toISOString()
  };
}

// Return cards that are due (dueDate <= today) from a study set.
export function filterDueCards(cards: Flashcard[]) {
  const now = new Date();
  return cards.filter(c => {
    if (!c.dueDate) return true; // no schedule => due
    const d = new Date(c.dueDate);
    return d <= now;
  });
}

export function scheduleAll(cards: Flashcard[], startInDays = 0) {
  const scheduled = cards.map((c, i) => {
    const interval = i === 0 ? 1 : (i === 1 ? 3 : 7 * (i - 1));
    const due = new Date();
    due.setDate(due.getDate() + startInDays + interval);
    return { ...c, interval, dueDate: due.toISOString(), status: 'new' } as Flashcard;
  });
  return scheduled;
}
