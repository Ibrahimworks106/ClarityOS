import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { CheckCircle, AlertCircle, Zap, FileText, ArrowRight, Folder, Sparkles, Plus, Play, Notebook, UploadCloud, Search } from 'lucide-react';
import { useStore } from '../store/useStore';
import { analyzeClutter } from '../services/geminiService';
import { clsx } from 'clsx';

const Dashboard: React.FC = () => {
  const { stats, items, aiSummary, setActiveTab, setItems, updateStats, addNotification, settings } = useStore();
  const clutterItems = items.filter(i => i.isClutter);
  const clutterCount = clutterItems.length;
  
  const scoreData = [
    { name: 'Clarity', value: stats.score },
    { name: 'Clutter', value: 100 - stats.score }
  ];
  
  const COLORS = ['#6366F1', '#E5E7EB']; // brand-500, neutral-200

  // Time-based greeting
  const getGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) return 'Good morning';
      if (hour < 18) return 'Good afternoon';
      return 'Good evening';
  };

  const handleQuickDeclutter = () => {
    if (clutterCount === 0) return;
    const remainingItems = items.filter(i => !i.isClutter);
    setItems(remainingItems);
    const newFilesCleaned = stats.filesCleaned + clutterCount;
    const newScore = Math.min(100, stats.score + (clutterCount * 5));
    updateStats({ score: newScore, filesCleaned: newFilesCleaned });
    addNotification('success', `Cleaned ${clutterCount} clutter items successfully.`);
  };

  // Get recent item
  const recentItem = items.length > 0 ? items[0] : null;

  return (
    <div className="space-y-10 animate-fade-in max-w-7xl mx-auto">
      
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
           <h1 className="text-3xl font-bold text-neutral-900 dark:text-white tracking-tight">
               {getGreeting()}, {settings.account.name.split(' ')[0] || 'Explorer'}.
           </h1>
           <p className="text-neutral-500 dark:text-[#BBBBBB] mt-2 text-lg">
               Ready to organize your digital life?
           </p>
        </div>
        <div className="hidden md:flex items-center gap-3 bg-white dark:bg-dark-card p-2 pl-4 rounded-full border border-neutral-200 dark:border-dark-border shadow-sm">
           <div className="flex items-center gap-2 text-sm font-medium text-brand-600 dark:text-brand-400">
              <Zap size={16} fill="currentColor" />
              <span>System Optimized</span>
           </div>
           <div className="h-4 w-[1px] bg-neutral-200 dark:bg-dark-border mx-1"></div>
           <span className="text-xs text-neutral-400 font-medium pr-2">v0.3 Beta</span>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-8">
            
            {/* Quick Actions Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'New Note', icon: Notebook, action: () => setActiveTab('notes'), color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                    { label: 'Upload File', icon: UploadCloud, action: () => setActiveTab('guide'), color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
                    { label: 'Start Quiz', icon: Play, action: () => setActiveTab('study'), color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
                    { label: 'Search', icon: Search, action: () => setActiveTab('files'), color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
                ].map((action, idx) => (
                    <button 
                        key={idx}
                        onClick={action.action}
                        className="flex flex-col items-center justify-center gap-3 p-6 rounded-3xl bg-white dark:bg-dark-card border border-neutral-100 dark:border-dark-border shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all duration-300 group"
                    >
                        <div className={clsx("w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110", action.bg, action.color)}>
                            <action.icon size={24} />
                        </div>
                        <span className="text-sm font-semibold text-neutral-700 dark:text-[#F5F5F5]">{action.label}</span>
                    </button>
                ))}
            </div>

            {/* Jump Back In & AI Insight */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Continue Card */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-3xl border border-neutral-100 dark:border-dark-border shadow-soft flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-neutral-800 dark:text-white flex items-center gap-2">
                            <span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse"></span>
                            Jump Back In
                        </h3>
                    </div>
                    {recentItem ? (
                        <div className="flex-1 bg-neutral-50 dark:bg-[#1A1A1A] rounded-2xl p-4 border border-neutral-100 dark:border-dark-border flex items-center gap-4 cursor-pointer hover:border-brand-200 dark:hover:border-brand-800 transition-colors group" onClick={() => setActiveTab('files')}>
                            <div className="w-12 h-12 rounded-xl bg-white dark:bg-black flex items-center justify-center text-brand-500 shadow-sm group-hover:scale-105 transition-transform">
                                <FileText size={24} />
                            </div>
                            <div className="min-w-0">
                                <h4 className="font-semibold text-neutral-900 dark:text-white truncate">{recentItem.title}</h4>
                                <p className="text-xs text-neutral-500 dark:text-[#888888] mt-0.5">Edited {recentItem.date}</p>
                            </div>
                            <div className="ml-auto text-neutral-300 group-hover:text-brand-500 transition-colors">
                                <ArrowRight size={20} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 bg-neutral-50 dark:bg-[#1A1A1A] rounded-2xl border border-dashed border-neutral-200 dark:border-dark-border">
                            <p className="text-sm">No recent activity</p>
                        </div>
                    )}
                </div>

                {/* AI Summary Card */}
                <div className="bg-gradient-to-br from-brand-600 to-brand-800 dark:from-neon-pink dark:to-neon-purple p-6 rounded-3xl text-white shadow-glow dark:shadow-neon relative overflow-hidden flex flex-col">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    <div className="flex items-center gap-3 mb-4 relative z-10">
                        <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                            <Sparkles size={18} className="text-brand-100" />
                        </div>
                        <h3 className="font-bold text-lg">Daily Insight</h3>
                    </div>
                    <div className="flex-1 relative z-10">
                        <p className="text-brand-50 text-sm leading-relaxed line-clamp-3">
                            {aiSummary || "Analyzing your workspace to provide actionable insights..."}
                        </p>
                    </div>
                    {aiSummary && (
                        <button className="mt-4 text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1 hover:gap-2 transition-all w-fit">
                            Read Full Report <ArrowRight size={12} />
                        </button>
                    )}
                </div>
            </div>

            {/* Smart Collections */}
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-neutral-800 dark:text-white">Smart Collections</h3>
                    <button onClick={() => setActiveTab('collections')} className="text-brand-600 dark:text-brand-400 text-sm font-medium hover:underline">View All</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['Important', 'Work', 'Personal', 'Receipts'].map((folder) => (
                        <div key={folder} className="group bg-white dark:bg-dark-card p-4 rounded-2xl border border-neutral-100 dark:border-dark-border hover:border-brand-200 dark:hover:border-brand-800 transition-all cursor-pointer shadow-sm hover:shadow-md">
                            <div className="flex justify-between items-start mb-3">
                                <Folder size={20} className="text-brand-300 dark:text-brand-600 group-hover:text-brand-500 transition-colors" />
                                <span className="text-[10px] font-bold bg-neutral-100 dark:bg-[#222222] text-neutral-500 px-2 py-0.5 rounded-full">Auto</span>
                            </div>
                            <h4 className="font-semibold text-neutral-700 dark:text-[#F5F5F5] text-sm">{folder}</h4>
                            <p className="text-[10px] text-neutral-400 dark:text-[#888888] mt-1">Updated today</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Right Column (1/3) */}
        <div className="space-y-8">
            
            {/* Clarity Score Card */}
            <div className="bg-white dark:bg-dark-card p-8 rounded-[2rem] border border-neutral-100 dark:border-dark-border shadow-soft flex flex-col items-center text-center relative overflow-hidden">
                <div className="relative w-48 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={scoreData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                startAngle={90}
                                endAngle={-270}
                                dataKey="value"
                                stroke="none"
                                cornerRadius={10}
                                paddingAngle={5}
                            >
                                {scoreData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold text-neutral-900 dark:text-white">{stats.score}</span>
                        <span className="text-xs font-medium text-neutral-400 uppercase tracking-wide mt-1">Clarity Score</span>
                    </div>
                </div>
                
                <div className="mt-2 w-full">
                    <div className="flex justify-between items-center text-sm font-medium mb-2">
                        <span className="text-neutral-500">Workspace Health</span>
                        <span className="text-brand-600 dark:text-brand-400">Excellent</span>
                    </div>
                    <div className="w-full bg-neutral-100 dark:bg-[#222222] rounded-full h-2 overflow-hidden">
                        <div className="bg-brand-500 h-full rounded-full" style={{ width: `${stats.score}%` }}></div>
                    </div>
                </div>
            </div>

            {/* Clutter Monitor */}
            <div className={clsx(
                "p-6 rounded-[2rem] border shadow-soft transition-all",
                clutterCount > 0 
                    ? "bg-amber-50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-800/30" 
                    : "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/30"
            )}>
                <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-white dark:bg-black rounded-xl shadow-sm">
                        {clutterCount > 0 ? <AlertCircle size={20} className="text-amber-500" /> : <CheckCircle size={20} className="text-emerald-500" />}
                    </div>
                    <span className={clsx("text-xs font-bold px-3 py-1 rounded-full", clutterCount > 0 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700")}>
                        {clutterCount > 0 ? 'Action Needed' : 'All Clear'}
                    </span>
                </div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-1">
                    {clutterCount > 0 ? `${clutterCount} Clutter Items` : "Zero Clutter Detected"}
                </h3>
                <p className="text-sm text-neutral-500 dark:text-[#BBBBBB] mb-6 leading-relaxed">
                    {clutterCount > 0 ? "Duplicate files and unused screenshots found." : "Your digital space is pristine and optimized."}
                </p>
                {clutterCount > 0 && (
                    <button 
                        onClick={handleQuickDeclutter}
                        className="w-full py-3 bg-white dark:bg-black text-amber-600 dark:text-amber-400 font-bold rounded-xl shadow-sm border border-amber-100 dark:border-amber-800 hover:bg-amber-50 transition-colors text-sm"
                    >
                        Auto-Clean Now
                    </button>
                )}
            </div>

            {/* Storage Mini-Card */}
            <div className="bg-white dark:bg-dark-card p-6 rounded-[2rem] border border-neutral-100 dark:border-dark-border shadow-soft flex items-center justify-between">
                <div>
                    <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Storage Saved</p>
                    <h4 className="text-xl font-bold text-neutral-800 dark:text-white">{stats.storageSaved}</h4>
                </div>
                <div className="w-12 h-12 bg-neutral-50 dark:bg-[#1A1A1A] rounded-full flex items-center justify-center text-neutral-400">
                    <Folder size={20} />
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;