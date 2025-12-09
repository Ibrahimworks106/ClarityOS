import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { 
    Check, 
    ArrowRight, 
    Cloud, 
    Github, 
    Loader2,
    Shield,
    Folder,
    Box,
    CheckCircle,
    X,
    Filter,
    User
} from 'lucide-react';
import { ItemType } from '../types';
import { clsx } from 'clsx';
import { mockDriveFolders, mockGitHubRepos, simulateApiCall, mockGoogleAccounts, mockGitHubAccounts } from '../services/mockDataService';

const Onboarding: React.FC = () => {
  const { completeOnboarding, settings, connectIntegration, addItem, addNotification } = useStore();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  
  // State for selections
  const [availableFolders, setAvailableFolders] = useState<any[]>([]);
  const [availableRepos, setAvailableRepos] = useState<any[]>([]);
  
  const [selectedFolders, setSelectedFolders] = useState<Set<string>>(new Set());
  const [selectedRepos, setSelectedRepos] = useState<Set<string>>(new Set());
  
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  // Auth Modal
  const [showAuthModal, setShowAuthModal] = useState<'google' | 'github' | null>(null);

  // STEP 2: Fetch Mock Data when entering step
  useEffect(() => {
      if (step === 2) {
          const loadData = async () => {
              setIsLoadingData(true);
              if (settings.integrations.google.isConnected) {
                  const folders = await simulateApiCall(mockDriveFolders);
                  setAvailableFolders(folders);
                  // Default select first two
                  setSelectedFolders(new Set([folders[0].id, folders[1].id]));
              }
              if (settings.integrations.github.isConnected) {
                  const repos = await simulateApiCall(mockGitHubRepos);
                  setAvailableRepos(repos);
                  setSelectedRepos(new Set([repos[0].id]));
              }
              setIsLoadingData(false);
          };
          loadData();
      }
  }, [step, settings.integrations]);

  const toggleFolder = (id: string) => {
      const newSet = new Set(selectedFolders);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedFolders(newSet);
  };

  const toggleRepo = (id: string) => {
      const newSet = new Set(selectedRepos);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedRepos(newSet);
  };

  const handleConnectClick = (provider: 'google' | 'github') => {
      setShowAuthModal(provider);
  };

  const completeAuth = async (account: any) => {
      const provider = showAuthModal;
      if (!provider) return;

      setShowAuthModal(null);
      await simulateApiCall(null, 1000);
      
      connectIntegration(provider, { 
          email: account.email || account.username + '@github.com',
          name: account.name,
          avatar: account.avatar
      });
      addNotification('success', `${provider === 'google' ? 'Google' : 'GitHub'} Connected`);
  };

  const startImport = async () => {
    setStep(3);
    
    // Simulate Progress
    let p = 0;
    const interval = setInterval(() => {
        p += Math.random() * 5;
        if (p > 90) p = 90;
        setImportProgress(p);
    }, 200);

    // Mock Import Logic
    await new Promise(r => setTimeout(r, 3000));
    clearInterval(interval);
    setImportProgress(100);

    // 1. Process Google Drive
    if (settings.integrations.google.isConnected) {
        // Find selected folder names
        const foldersToImport = availableFolders.filter(f => selectedFolders.has(f.id));
        
        foldersToImport.forEach(folder => {
            // Generate some mock files for each folder
            for(let i=0; i<3; i++) {
                addItem({
                    id: Math.random().toString(36).substring(7),
                    title: `${folder.name} - Doc ${i+1}.pdf`,
                    type: ItemType.FILE,
                    date: 'Today',
                    size: '1.5 MB',
                    tags: ['google-drive', 'imported'],
                    folder: folder.name,
                    isClutter: false
                });
            }
        });
    }

    // 2. Process GitHub
    if (settings.integrations.github.isConnected) {
        const reposToImport = availableRepos.filter(r => selectedRepos.has(r.id));
        
        reposToImport.forEach(repo => {
             addItem({
                id: Math.random().toString(36).substring(7),
                title: `${repo.name} / README.md`,
                type: ItemType.NOTE,
                date: 'Just now',
                size: '2 KB',
                tags: ['github', 'documentation'],
                isClutter: false
             });
        });
    }

    // Finish
    setTimeout(() => {
        completeOnboarding();
        addNotification('success', 'Import complete!');
    }, 1000);
  };

  const StepIndicator = ({ num, active, completed }: { num: number, active: boolean, completed: boolean }) => (
    <div className="flex items-center">
        <div className={clsx(
            "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300",
            completed ? "bg-green-500 text-white" : active ? "bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-900/30" : "bg-slate-200 dark:bg-slate-700 text-slate-500"
        )}>
            {completed ? <Check size={14} /> : num}
        </div>
        {num < 3 && (
            <div className={clsx("w-12 h-0.5 mx-2 transition-colors duration-300", completed ? "bg-green-500" : "bg-slate-200 dark:bg-slate-700")} />
        )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6 font-sans">
      
      {/* Auth Modal */}
      {showAuthModal && (
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 animate-scale-in">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                      <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                          Connect {showAuthModal === 'google' ? 'Google' : 'GitHub'}
                      </h3>
                      <button onClick={() => setShowAuthModal(null)} className="text-slate-400 hover:text-slate-600">
                          <X size={18} />
                      </button>
                  </div>
                  <div className="p-2">
                      <p className="px-4 py-2 text-xs text-slate-500 uppercase tracking-wider font-bold">Select Account</p>
                      <div className="space-y-1">
                          {(showAuthModal === 'google' ? mockGoogleAccounts : mockGitHubAccounts).map((acc: any, idx) => (
                              <button 
                                key={idx}
                                onClick={() => completeAuth(acc)}
                                className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-xl transition-colors text-left group"
                              >
                                  <img src={acc.avatar} alt="" className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-600" />
                                  <div className="flex-1 min-w-0">
                                      <p className="font-medium text-slate-800 dark:text-white truncate">{acc.name}</p>
                                      <p className="text-sm text-slate-500 truncate">{acc.email || acc.username}</p>
                                  </div>
                                  <ArrowRight size={16} className="text-slate-300 group-hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-all" />
                              </button>
                          ))}
                      </div>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 text-center">
                        <p className="text-xs text-slate-400">
                            ClarityOS will access your files and calendar to organize your digital life.
                        </p>
                  </div>
              </div>
          </div>
      )}

      <div className="w-full max-w-4xl bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden flex flex-col min-h-[600px] animate-fade-in transition-colors">
        
        {/* Header */}
        <div className="p-8 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800">
            <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Import Wizard</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Step {step} of 3: {step === 1 ? 'Connect' : step === 2 ? 'Select' : 'Sync'}</p>
            </div>
            <div className="flex">
                <StepIndicator num={1} active={step === 1} completed={step > 1} />
                <StepIndicator num={2} active={step === 2} completed={step > 2} />
                <StepIndicator num={3} active={step === 3} completed={step > 3} />
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-8 flex flex-col overflow-y-auto">
            
            {/* STEP 1: IMPORT SOURCES */}
            {step === 1 && (
                <div className="flex-1 flex flex-col animate-slide-up max-w-2xl mx-auto w-full">
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Connect Your Data</h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-8">Link your accounts to allow ClarityOS to organize your files.</p>

                    <div className="grid gap-4 mb-8">
                        {/* Google Option */}
                        <div className={clsx(
                            "flex items-center gap-4 p-6 rounded-2xl border-2 transition-all",
                            settings.integrations.google.isConnected
                                ? "border-green-500 bg-green-50 dark:bg-green-900/10" 
                                : "border-slate-100 dark:border-slate-700"
                        )}>
                             <div className="w-14 h-14 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center shadow-sm">
                                <Cloud className={settings.integrations.google.isConnected ? "text-green-600" : "text-slate-400"} size={28} />
                             </div>
                             <div className="flex-1">
                                <h4 className="font-bold text-slate-800 dark:text-white text-lg">Google Drive</h4>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Docs, Sheets, Slides & PDFs</p>
                             </div>
                             <button 
                                onClick={() => !settings.integrations.google.isConnected && handleConnectClick('google')}
                                className={clsx(
                                    "px-4 py-2 rounded-lg font-medium text-sm transition-colors",
                                    settings.integrations.google.isConnected
                                        ? "bg-white text-green-700 shadow-sm cursor-default"
                                        : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
                                )}
                             >
                                {settings.integrations.google.isConnected ? 'Connected' : 'Connect'}
                             </button>
                        </div>

                        {/* GitHub Option */}
                        <div className={clsx(
                            "flex items-center gap-4 p-6 rounded-2xl border-2 transition-all",
                            settings.integrations.github.isConnected
                                ? "border-green-500 bg-green-50 dark:bg-green-900/10" 
                                : "border-slate-100 dark:border-slate-700"
                        )}>
                             <div className="w-14 h-14 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center shadow-sm">
                                <Github className={settings.integrations.github.isConnected ? "text-green-600" : "text-slate-400"} size={28} />
                             </div>
                             <div className="flex-1">
                                <h4 className="font-bold text-slate-800 dark:text-white text-lg">GitHub</h4>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Repositories & Code</p>
                             </div>
                             <button 
                                onClick={() => !settings.integrations.github.isConnected && handleConnectClick('github')}
                                className={clsx(
                                    "px-4 py-2 rounded-lg font-medium text-sm transition-colors",
                                    settings.integrations.github.isConnected
                                        ? "bg-white text-green-700 shadow-sm cursor-default"
                                        : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
                                )}
                             >
                                {settings.integrations.github.isConnected ? 'Connected' : 'Connect'}
                             </button>
                        </div>
                    </div>

                    <div className="mt-auto flex justify-end pt-8">
                        <button 
                            onClick={() => setStep(2)}
                            disabled={!settings.integrations.google.isConnected && !settings.integrations.github.isConnected}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-200 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next Step <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* STEP 2: GRANULAR SELECTION */}
            {step === 2 && (
                <div className="flex-1 flex flex-col animate-slide-up h-full">
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Choose What to Import</h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-6">Select specific folders and repositories. We won't touch anything else.</p>

                    {isLoadingData ? (
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
                            <p className="text-slate-500">Fetching metadata...</p>
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto space-y-8 pr-2">
                            {/* Google Drive Section */}
                            {settings.integrations.google.isConnected && (
                                <div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <Cloud size={20} className="text-indigo-600" />
                                        <h4 className="font-bold text-slate-800 dark:text-white">Google Drive Folders</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {availableFolders.map(folder => (
                                            <div 
                                                key={folder.id}
                                                onClick={() => toggleFolder(folder.id)}
                                                className={clsx(
                                                    "p-4 rounded-xl border-2 cursor-pointer flex items-center gap-3 transition-all",
                                                    selectedFolders.has(folder.id) 
                                                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" 
                                                        : "border-slate-100 dark:border-slate-700 hover:border-indigo-200"
                                                )}
                                            >
                                                <div className={clsx("w-5 h-5 rounded border flex items-center justify-center transition-colors", selectedFolders.has(folder.id) ? "bg-indigo-600 border-indigo-600" : "border-slate-300 bg-white")}>
                                                    {selectedFolders.has(folder.id) && <Check size={12} className="text-white" />}
                                                </div>
                                                <Folder className={selectedFolders.has(folder.id) ? "text-indigo-600" : "text-slate-400"} size={20} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-sm truncate dark:text-slate-200">{folder.name}</p>
                                                    <p className="text-xs text-slate-400">{folder.size} • {folder.fileCount} files</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* GitHub Section */}
                            {settings.integrations.github.isConnected && (
                                <div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <Github size={20} className="text-slate-800 dark:text-white" />
                                        <h4 className="font-bold text-slate-800 dark:text-white">GitHub Repositories</h4>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {availableRepos.map(repo => (
                                            <div 
                                                key={repo.id}
                                                onClick={() => toggleRepo(repo.id)}
                                                className={clsx(
                                                    "p-4 rounded-xl border-2 cursor-pointer flex items-center gap-3 transition-all",
                                                    selectedRepos.has(repo.id) 
                                                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" 
                                                        : "border-slate-100 dark:border-slate-700 hover:border-indigo-200"
                                                )}
                                            >
                                                <div className={clsx("w-5 h-5 rounded border flex items-center justify-center transition-colors", selectedRepos.has(repo.id) ? "bg-indigo-600 border-indigo-600" : "border-slate-300 bg-white")}>
                                                    {selectedRepos.has(repo.id) && <Check size={12} className="text-white" />}
                                                </div>
                                                <Box className={selectedRepos.has(repo.id) ? "text-indigo-600" : "text-slate-400"} size={20} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-sm truncate dark:text-slate-200">{repo.name}</p>
                                                    <p className="text-xs text-slate-400">{repo.language} • {repo.privacy}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-auto flex justify-between pt-8 border-t border-slate-100 dark:border-slate-700">
                        <button 
                             onClick={() => setStep(1)}
                             className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white font-medium"
                        >
                            Back
                        </button>
                        <div className="flex items-center gap-4">
                            <span className="text-xs text-slate-400">
                                Selected: {selectedFolders.size} folders, {selectedRepos.size} repos
                            </span>
                            <button 
                                onClick={startImport}
                                disabled={selectedFolders.size === 0 && selectedRepos.size === 0}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-200 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Start Import <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* STEP 3: PROCESSING */}
            {step === 3 && (
                <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">
                    <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mb-6 relative">
                        {importProgress < 100 ? (
                            <Loader2 size={48} className="text-indigo-600 dark:text-indigo-400 animate-spin" />
                        ) : (
                            <CheckCircle size={48} className="text-green-500 animate-scale-in" />
                        )}
                        <div className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-900 rounded-full opacity-50"></div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
                        {importProgress < 100 ? 'Importing your data...' : 'All set!'}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-10 max-w-sm">
                        {importProgress < 100 
                            ? 'We are downloading files, extracting text, and generating AI summaries.' 
                            : 'Your digital twin is now populated and ready.'}
                    </p>

                    <div className="w-full max-w-lg bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden mb-4 p-0.5">
                        <div 
                            className="h-full bg-indigo-600 rounded-full transition-all duration-300 ease-out"
                            style={{ width: `${importProgress}%` }}
                        ></div>
                    </div>
                    
                    <div className="flex gap-12 text-xs font-medium text-slate-400 mt-2">
                        <div className="flex flex-col items-center gap-2">
                            <div className={clsx("w-2 h-2 rounded-full", importProgress > 10 ? "bg-green-500" : "bg-slate-300")}></div>
                            <span>Connecting</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className={clsx("w-2 h-2 rounded-full", importProgress > 50 ? "bg-green-500" : "bg-slate-300")}></div>
                            <span>Downloading</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className={clsx("w-2 h-2 rounded-full", importProgress > 90 ? "bg-green-500" : "bg-slate-300")}></div>
                            <span>Indexing</span>
                        </div>
                    </div>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};

export default Onboarding;