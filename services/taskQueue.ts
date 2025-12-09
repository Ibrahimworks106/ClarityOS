import { useStore } from '../store/useStore';
import { filterDueCards } from './scheduler';

let _interval: any = null;
let _running = false;

export function startQueue(pollMs = 10000) {
  if (_running) return;
  _running = true;
  const store = useStore.getState();

  const tick = async () => {
    const state = useStore.getState();
    const sets = state.studySets || [];
    for (const s of sets) {
      const due = filterDueCards(s.flashcards || []);
      if (due.length > 0) {
        // Notify user about due cards
        state.addNotification('info', `Study Set "${s.title}" has ${due.length} due card(s).`);
      }
    }
  };

  // Run immediately then set interval
  tick();
  _interval = setInterval(tick, pollMs);
}

export function stopQueue() {
  if (!_running) return;
  _running = false;
  if (_interval) clearInterval(_interval);
  _interval = null;
}

export function isRunning() {
  return _running;
}
