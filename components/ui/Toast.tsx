import React from 'react';
import { useStore } from '../../store/useStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { clsx } from 'clsx';

const ToastContainer: React.FC = () => {
  const { notifications, removeNotification } = useStore();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2">
      {notifications.map((note) => (
        <div
          key={note.id}
          className={clsx(
            "flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border animate-slide-up min-w-[300px]",
            note.type === 'success' && "bg-white border-green-200 text-green-800",
            note.type === 'error' && "bg-white border-red-200 text-red-800",
            note.type === 'info' && "bg-white border-indigo-200 text-indigo-800"
          )}
        >
          {note.type === 'success' && <CheckCircle size={18} className="text-green-500" />}
          {note.type === 'error' && <AlertCircle size={18} className="text-red-500" />}
          {note.type === 'info' && <Info size={18} className="text-indigo-500" />}
          
          <span className="text-sm font-medium flex-1">{note.message}</span>
          
          <button onClick={() => removeNotification(note.id)} className="opacity-50 hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
