import React from 'react';
import { LayoutGrid, FileText, Mail, Image, Settings, Sparkles, FolderOpen, Layers, BookOpen, GraduationCap, NotebookPen, LogOut, Brain } from 'lucide-react';
import { useStore } from '../store/useStore';
import { clsx } from 'clsx';

const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, items, settings, logout } = useStore();

  const groups = [
    {
      label: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
        { id: 'notes', label: 'Notes', icon: NotebookPen },
        { id: 'study', label: 'Study Engine', icon: GraduationCap },
        { id: 'files', label: 'All Files', icon: FolderOpen },
      ]
    },
    {
      label: 'Intelligence',
      items: [
        { id: 'emails', label: 'Inbox Summary', icon: Mail },
        { id: 'media', label: 'Visual Assets', icon: Image },
        { id: 'collections', label: 'Collections', icon: Layers },
        { id: 'autolearn', label: 'Auto-Learn', icon: Brain },
      ]
    },
    {
        label: 'System',
        items: [
            { id: 'guide', label: 'Import Guide', icon: BookOpen },
            { id: 'settings', label: 'Settings', icon: Settings },
        ]
    }
  ];

  return (
    <aside className="w-[280px] h-screen bg-[#FAFAFA] dark:bg-black border-r border-neutral-200 dark:border-dark-border flex flex-col sticky top-0 left-0 z-20 transition-colors duration-300">
      {/* Brand Header */}
      <div className="p-8 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20 text-white">
              <Sparkles size={20} fill="currentColor" className="text-white/90" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-neutral-900 dark:text-white tracking-tight leading-none">ClarityOS</h1>
            <p className="text-[11px] font-medium text-neutral-400 dark:text-[#666666] mt-1 uppercase tracking-wider">Premium Beta</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-8 no-scrollbar">
        {groups.map((group, idx) => (
            <div key={idx}>
                <h3 className="px-4 text-[11px] font-bold text-neutral-400 dark:text-[#666666] uppercase tracking-wider mb-2">
                    {group.label}
                </h3>
                <div className="space-y-1">
                    {group.items.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={clsx(
                                "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium group",
                                activeTab === item.id
                                ? "bg-white dark:bg-[#1A1A1A] text-brand-600 dark:text-brand-400 shadow-soft dark:shadow-none border border-transparent dark:border-dark-border"
                                : "text-neutral-500 dark:text-[#BBBBBB] hover:bg-neutral-100 dark:hover:bg-[#111111] hover:text-neutral-900 dark:hover:text-white"
                            )}
                        >
                            <item.icon 
                                size={18} 
                                className={clsx(
                                    "transition-colors", 
                                    activeTab === item.id ? "text-brand-500 dark:text-brand-400" : "text-neutral-400 dark:text-[#666666] group-hover:text-neutral-600 dark:group-hover:text-white"
                                )} 
                            />
                            <span>{item.label}</span>
                            {activeTab === item.id && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500 dark:bg-brand-400 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        ))}
      </div>

      {/* Profile Footer */}
      <div className="p-4 border-t border-neutral-200 dark:border-dark-border">
        <div className="bg-white dark:bg-dark-card p-3 rounded-2xl border border-neutral-100 dark:border-dark-border shadow-sm flex items-center gap-3 group cursor-pointer hover:border-brand-200 dark:hover:border-brand-900 transition-colors" onClick={() => setActiveTab('settings')}>
           <div className="w-9 h-9 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center text-brand-600 dark:text-brand-400 font-bold text-sm">
              {settings.account.name ? settings.account.name.charAt(0) : 'U'}
           </div>
           <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-neutral-800 dark:text-white truncate">
                  {settings.account.name || 'User'}
              </p>
              <p className="text-[10px] text-neutral-400 dark:text-[#888888] truncate">
                  {settings.account.email || 'Free Plan'}
              </p>
           </div>
           <button onClick={(e) => { e.stopPropagation(); logout(); }} className="text-neutral-400 dark:text-[#666666] hover:text-red-500 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-[#222222] transition-colors">
               <LogOut size={16} />
           </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;