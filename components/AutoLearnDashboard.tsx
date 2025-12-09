import React, { useState } from 'react';
import { analyzeDocuments } from '../services/conceptExtractor';
import { useStore } from '../store/useStore';
import { DigitalItem } from '../types';
import { getWeakSpotsSnapshot } from '../services/weakSpotService';
import { generateStudySetFromWeakSpots } from '../services/taskGenerator';
import StudyTaskCard from './StudyTaskCard';
import AutoLearnDiagnostics from './AutoLearnDiagnostics';
import { startQueue, stopQueue, isRunning } from '../services/taskQueue';
import { Zap, RefreshCw } from 'lucide-react';

const AutoLearnDashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [concepts, setConcepts] = useState<Array<{ concept: string; score: number }>>([]);
  const [summary, setSummary] = useState<string>('');
  const { items, addNotification } = useStore();
  const [weakSpots, setWeakSpots] = useState<Array<{ concept: string; score: number; docs: string[]; reasons: string[] }>>([]);
  const [generatedSet, setGeneratedSet] = useState<any | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [queueRunning, setQueueRunning] = useState<boolean>(isRunning());
  const { setActiveTab } = useStore();

  const runExtractor = async () => {
    setLoading(true);
    try {
      // Map store items into DocumentInput expected by the extractor.
      const docs = (items || []).map((it: DigitalItem) => ({ id: it.id, text: it.content || it.title || '' }));
      const res = await analyzeDocuments(docs);
      setConcepts(res.concepts);
      setSummary(res.summary);
      addNotification('success', `Auto-Learn scanned ${res.meta.scannedDocuments} documents.`);
    } catch (e) {
      addNotification('error', 'Auto-Learn failed to analyze documents.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartQueue = () => {
    startQueue(8000);
    setQueueRunning(true);
    addNotification('info', 'Auto-Learn queue started.');
  };

  const handleStopQueue = () => {
    stopQueue();
    setQueueRunning(false);
    addNotification('info', 'Auto-Learn queue stopped.');
  };

  const runWeakSpotDetection = async () => {
    setLoading(true);
    try {
      const spots = await getWeakSpotsSnapshot(10);
      setWeakSpots(spots as any);
      addNotification('info', `Detected ${spots.length} weak spots.`);
    } catch (e) {
      addNotification('error', 'Weak-spot detection failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTasks = async () => {
    setLoading(true);
    try {
      const set = await generateStudySetFromWeakSpots();
      setGeneratedSet(set);
    } catch (e) {
      addNotification('error', 'Failed to generate tasks.');
    } finally {
      setLoading(false);
    }
  };

  const openInStudyEngine = (setId?: string) => {
    // Navigate user to Study Engine where the generated set is listed.
    setActiveTab('study');
    addNotification('info', 'Opened Study Engine — your generated set is at the top of the list.');
  };

  return (
    <div className="bg-white dark:bg-dark-card p-8 rounded-2xl shadow-soft border border-neutral-100 dark:border-dark-border">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-2 flex items-center gap-3">Auto-Learn <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-semibold">Beta</span></h2>
          <p className="text-neutral-600 dark:text-neutral-300 mb-4 max-w-2xl">Auto-Learn scans your uploaded study materials, extracts concepts, detects weak areas, and auto-generates focused study tasks. This is an experimental Beta feature — results are heuristics-backed and improve with your feedback.</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-neutral-500 mb-2">Status</div>
          <div className="inline-flex items-center gap-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${queueRunning ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-600'}`}>Queue {queueRunning ? 'Running' : 'Stopped'}</div>
            <button onClick={() => { runExtractor(); }} className="px-3 py-1.5 bg-brand-600 text-white rounded-md text-sm inline-flex items-center gap-2"><Zap size={14}/> Run</button>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={runExtractor}
          className="px-4 py-2 bg-brand-600 text-white rounded-2xl hover:bg-brand-700 disabled:opacity-60 shadow"
          disabled={loading}
        >
          {loading ? 'Running…' : 'Run Concept Extractor'}
        </button>
        <button onClick={runWeakSpotDetection} className="px-4 py-2 bg-white border border-neutral-200 dark:bg-[#0F0F0F] dark:border-dark-border rounded-2xl">Detect Weak Spots</button>
        <button onClick={handleGenerateTasks} className="px-4 py-2 bg-indigo-600 text-white rounded-2xl">Generate Tasks</button>
        <button onClick={() => openInStudyEngine(generatedSet?.id)} className="px-4 py-2 bg-neutral-100 dark:bg-[#111111] rounded-2xl">Open Study Engine</button>
        <button onClick={() => { setShowDiagnostics(s => !s); }} className="px-3 py-2 bg-neutral-50 dark:bg-[#0F0F0F] rounded-2xl border">{showDiagnostics ? <span className="text-sm">Hide Diagnostics</span> : <span className="text-sm inline-flex items-center gap-2"><RefreshCw size={14}/> Diagnostics</span>}</button>
      </div>

      {summary && (
        <div className="mb-6 p-4 bg-neutral-50 dark:bg-[#0F0F0F] rounded-lg border border-neutral-100 dark:border-dark-border">
          <h4 className="font-semibold mb-2">AI Summary</h4>
          <div className="text-neutral-700 dark:text-neutral-200">{summary}</div>
        </div>
      )}

      {concepts.length > 0 && (
        <div className="mb-6">
          <h4 className="font-semibold mb-3">Extracted Concepts</h4>
          <div className="flex flex-wrap gap-2">
            {concepts.map((c, i) => (
              <div key={i} className="px-3 py-1 rounded-full bg-white dark:bg-[#111111] border border-neutral-100 dark:border-dark-border text-sm flex items-center gap-2">
                <span className="font-medium">{c.concept}</span>
                <span className="text-xs text-neutral-400">{(c.score * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6">
        <h4 className="font-semibold mb-3">Weak-Spot Detection</h4>
        <div className="flex gap-3 mb-4">
          <button onClick={runWeakSpotDetection} className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600">Detect Weak Spots</button>
          <button onClick={runExtractor} className="px-3 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700">Re-run Extraction</button>
        </div>

        {weakSpots.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {weakSpots.map((w, i) => (
                <div key={i} className="p-4 rounded-xl border border-neutral-100 dark:border-dark-border bg-white dark:bg-[#0B0B0B] shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-neutral-900 dark:text-white">{w.concept}</div>
                      <div className="text-xs text-neutral-400 mt-1">{w.reasons.join(' · ')}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-rose-600">{(w.score * 100).toFixed(0)}%</div>
                      <div className="text-xs text-neutral-400">Weakness</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
        )}
      </div>
      
      <div className="mt-6">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={handleGenerateTasks} className="px-4 py-2 bg-brand-600 text-white rounded-md">Generate Tasks</button>
          {!queueRunning ? (
            <button onClick={handleStartQueue} className="px-4 py-2 bg-green-600 text-white rounded-md">Start Queue</button>
          ) : (
            <button onClick={handleStopQueue} className="px-4 py-2 bg-red-600 text-white rounded-md">Stop Queue</button>
          )}
          <button onClick={() => setShowDiagnostics(s => !s)} className="px-4 py-2 bg-neutral-100 dark:bg-[#111111] rounded-md">{showDiagnostics ? 'Hide' : 'Show'} Diagnostics</button>
        </div>

        {generatedSet && (
          <div className="mt-4">
            <h4 className="font-semibold mb-2">Generated Study Set: {generatedSet.title}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {generatedSet.flashcards.map((fc: any) => (
                <StudyTaskCard key={fc.id} card={fc} />
              ))}
            </div>
          </div>
        )}

        {showDiagnostics && (
          <div className="mt-6">
            <AutoLearnDiagnostics />
          </div>
        )}
      </div>
    </div>
  );
};

export default AutoLearnDashboard;
