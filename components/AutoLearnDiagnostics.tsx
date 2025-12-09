import React, { useEffect, useState } from 'react';
import { getAllVectors } from '../services/vectorStore';
import { getConcepts, clearGraph } from '../services/graphBuilder';
import { useStore } from '../store/useStore';
import { clearStore as clearVectors } from '../services/vectorStore';

const AutoLearnDiagnostics: React.FC = () => {
  const [vectors, setVectors] = useState<any[]>([]);
  const [concepts, setConcepts] = useState<any[]>([]);
  const { studySets, addNotification } = useStore();

  const refresh = async () => {
    const vs = await getAllVectors();
    setVectors(vs.slice(0, 30));
    setConcepts(getConcepts());
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClear = () => {
    clearVectors();
    clearGraph();
    setVectors([]);
    setConcepts([]);
    addNotification('success', 'Cleared in-memory vectors and graph.');
  };

  return (
    <div className="mt-6 p-4 bg-white dark:bg-dark-card rounded-lg border border-neutral-100 dark:border-dark-border">
      <h4 className="font-semibold mb-3">Diagnostics</h4>
      <div className="mb-3 text-sm text-neutral-600 dark:text-neutral-300">Vectors: {vectors.length} (showing up to 30)</div>
      <div className="mb-3 text-sm text-neutral-600 dark:text-neutral-300">Concept Nodes: {concepts.length}</div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <h5 className="font-medium mb-2">Sample Vectors</h5>
          <div className="space-y-2 max-h-48 overflow-y-auto p-2 bg-neutral-50 dark:bg-[#0E0E0E] rounded">
            {vectors.map(v => (
              <div key={v.id} className="text-xs text-neutral-500">{v.id} — len {v.vector?.length || 0}</div>
            ))}
          </div>
        </div>

        <div>
          <h5 className="font-medium mb-2">Concepts</h5>
          <div className="space-y-2 max-h-48 overflow-y-auto p-2 bg-neutral-50 dark:bg-[#0E0E0E] rounded text-xs">
            {concepts.map(c => (
              <div key={c.id} className="text-neutral-500">{c.label} — weight {c.weight} — docs {c.docs?.length || 0}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button onClick={refresh} className="px-3 py-1.5 bg-brand-600 text-white rounded">Refresh</button>
        <button onClick={handleClear} className="px-3 py-1.5 bg-red-500 text-white rounded">Clear Stores</button>
      </div>

      <div className="mt-4 text-sm">
        <h5 className="font-medium mb-2">Study Sets Snapshot</h5>
        <div className="space-y-2 max-h-48 overflow-y-auto p-2 bg-neutral-50 dark:bg-[#0E0E0E] rounded text-xs text-neutral-500">
          {studySets.map(s => (
            <div key={s.id}>{s.title} — {s.flashcards.length} cards</div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AutoLearnDiagnostics;
