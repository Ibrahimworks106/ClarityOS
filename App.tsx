import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FileList from './components/FileList';
import AiTwin from './components/AiTwin';
import FileImport from './components/FileImport';
import Settings from './components/Settings';
import Login from './components/Login';
import Onboarding from './components/Onboarding';
import LandingPage from './components/LandingPage';
import StudyEngine from './components/StudyEngine';
import NotesWorkspace from './components/NotesWorkspace';
import PDFViewer from './components/PDFViewer';
import AutoLearnDashboard from './components/AutoLearnDashboard';
import ToastContainer from './components/ui/Toast';
import { useStore } from './store/useStore';
import { generateClaritySummary, analyzeClutter } from './services/geminiService';

const App: React.FC = () => {
  const {
    isAuthenticated,
    isOnboarded,
    activeTab,
    items,
    setItems,
    setAiSummary,
    addNotification,
    settings
  } = useStore();

  const [view, setView] = useState<'landing' | 'login'>('landing');

  // Theme Application Effect
  useEffect(() => {
    const root = window.document.documentElement;
    const theme = settings.appearance.theme;

    // Determine if we should show dark mode
    const isDark =
      theme === 'dark' ||
      (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.appearance.theme]);

  // Initial AI Analysis
  useEffect(() => {
    // Only analyze if authenticated AND onboarded to prevent running analysis during onboarding
    if (items.length === 0 || !isAuthenticated || !isOnboarded) return;

    const initAnalysis = async () => {
      // 1. Generate Summary
      const summary = await generateClaritySummary(items);
      setAiSummary(summary);

      // 2. Identify Clutter (Simulation of background process)
      const clutterAnalysis = await analyzeClutter(items);
      if (clutterAnalysis.clutterIds.length > 0) {
        setItems(items.map(item => ({
          ...item,
          isClutter: clutterAnalysis.clutterIds.includes(item.id)
        })));
        addNotification('info', `ClarityAI detected ${clutterAnalysis.clutterIds.length} potential clutter items.`);
      }
    };

    initAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, isAuthenticated, isOnboarded]);

  // --- ROUTING LOGIC ---

  if (!isAuthenticated) {
    if (view === 'login') return <Login onBack={() => setView('landing')} />;
    return <LandingPage onGetStarted={() => setView('login')} />;
  }

  if (!isOnboarded) {
    return <Onboarding />;
  }

  return (
    <div className="flex h-screen bg-neutral-50 dark:bg-black text-neutral-800 dark:text-[#F5F5F5] font-sans selection:bg-brand-100 dark:selection:bg-brand-900/30 overflow-hidden">

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar relative flex flex-col">
        <div className="flex-1 p-8 lg:p-12 pb-24 max-w-[1600px] mx-auto w-full">
          {activeTab === 'guide' && <FileImport />}

          {activeTab === 'dashboard' && <Dashboard />}

          {activeTab === 'files' && <FileList />}

          {activeTab === 'settings' && <Settings />}

          {activeTab === 'study' && <StudyEngine />}

          {activeTab === 'notes' && <NotesWorkspace />}

          {activeTab === 'autolearn' && <AutoLearnDashboard />}

          {activeTab === 'document' && (
            <div className="h-[85vh] rounded-2xl overflow-hidden border border-neutral-200 dark:border-dark-border">
              <PDFViewer
                url="https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf"
                docId="sample-doc-1"
              />
            </div>
          )}

          {/* Placeholder for future tabs */}
          {(activeTab === 'emails' || activeTab === 'media' || activeTab === 'collections') && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
              <div className="bg-white dark:bg-dark-card p-10 rounded-[2rem] shadow-soft border border-neutral-100 dark:border-dark-border max-w-md transition-colors">
                <div className="w-20 h-20 bg-neutral-50 dark:bg-[#1A1A1A] rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-400 dark:text-neutral-500 text-3xl shadow-inner">
                  🚧
                </div>
                <h3 className="text-2xl font-bold text-neutral-800 dark:text-white mb-3">Module Locked</h3>
                <p className="text-neutral-500 dark:text-[#BBBBBB] mb-8 leading-relaxed">The {activeTab} module is coming in ClarityOS v1.5. Our AI is currently learning how to optimize this data type.</p>
                <button
                  onClick={() => useStore.getState().setActiveTab('dashboard')}
                  className="text-brand-600 dark:text-brand-400 font-bold hover:text-brand-800 dark:hover:text-brand-300 underline underline-offset-4"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Right Sidebar (AI Twin) - Always mounted for persistent chat */}
      <AiTwin />

    </div>
  );
};

export default App;