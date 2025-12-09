import React from 'react';
import { Flashcard } from '../types';
import { useStore } from '../store/useStore';
import { CheckCircle, BookOpen } from 'lucide-react';

const StudyTaskCard: React.FC<{ card: Flashcard }> = ({ card }) => {
  const { addNotification, setActiveTab } = useStore();

  return (
    <div className="p-4 rounded-2xl border border-neutral-100 dark:border-dark-border bg-white dark:bg-[#0B0B0B] shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-neutral-900 dark:text-white">{card.front}</div>
          <div className="text-xs text-neutral-400 mt-1">{card.hint}</div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={() => { addNotification('success', 'Marked as studied (stub)'); }}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-full text-sm"
          >
            <CheckCircle size={14} /> Mark
          </button>
          <button
            onClick={() => { setActiveTab('study'); addNotification('info', 'Opened Study Engine'); }}
            className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100 dark:bg-[#111111] rounded-full text-sm"
          >
            <BookOpen size={14} /> Open
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudyTaskCard;
