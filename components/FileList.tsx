import React, { useState } from 'react';
import { DigitalItem } from '../types';
import { File, Folder, MoreHorizontal, Sparkles, Filter, Search } from 'lucide-react';
import { organizeItems } from '../services/geminiService';
import { useStore } from '../store/useStore';

const FileList: React.FC = () => {
  const { items, addNotification } = useStore();
  const [isOrganizing, setIsOrganizing] = useState(false);
  const [folders, setFolders] = useState<{name: string, items: DigitalItem[]}[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAutoOrganize = async () => {
    setIsOrganizing(true);
    addNotification('info', 'AI is analyzing file semantics...');
    try {
        const organizationPlan = await organizeItems(filteredItems);
        
        // Transform the flat list into the suggested folder structure for display
        const newFolders = organizationPlan.map(plan => ({
            name: plan.folderName,
            items: filteredItems.filter(item => plan.itemIds.includes(item.id))
        }));

        // Add an "Uncategorized" folder for leftovers
        const categorizedIds = new Set(organizationPlan.flatMap(p => p.itemIds));
        const uncategorized = filteredItems.filter(item => !categorizedIds.has(item.id));
        
        if (uncategorized.length > 0) {
            newFolders.push({ name: 'General / Unsorted', items: uncategorized });
        }

        setFolders(newFolders);
        addNotification('success', 'Files organized into smart collections.');
    } catch (e) {
        console.error("Auto organize failed", e);
        addNotification('error', 'Failed to organize files.');
    } finally {
        setIsOrganizing(false);
    }
  };

  const renderContent = () => {
    // FOLDER VIEW
    if (folders.length > 0) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                {folders.map((folder, idx) => (
                    <div key={idx} className="bg-white dark:bg-dark-card p-5 rounded-2xl border border-slate-100 dark:border-dark-border shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-4 text-indigo-600 dark:text-indigo-400 border-b border-slate-50 dark:border-dark-border pb-3">
                            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-2 rounded-lg">
                                <Folder size={20} fill="currentColor" className="text-indigo-400" />
                            </div>
                            <h3 className="font-semibold text-slate-800 dark:text-white">{folder.name}</h3>
                            <span className="text-xs bg-slate-100 dark:bg-[#222222] px-2 py-0.5 rounded text-slate-500 dark:text-[#BBBBBB] ml-auto font-medium">{folder.items.length} items</span>
                        </div>
                        <div className="space-y-3">
                            {folder.items.slice(0, 5).map(item => (
                                <div key={item.id} className="flex items-center gap-3 text-sm text-slate-600 dark:text-[#BBBBBB] group cursor-pointer hover:bg-slate-50 dark:hover:bg-[#222222] p-1.5 rounded-lg -mx-1.5 transition-colors">
                                    <File size={16} className="text-slate-400 group-hover:text-indigo-500" />
                                    <span className="truncate flex-1">{item.title}</span>
                                    <span className="text-[10px] text-slate-400">{item.size || 'N/A'}</span>
                                </div>
                            ))}
                            {folder.items.length > 5 && (
                                <div className="text-xs text-indigo-500 font-medium pl-8 cursor-pointer hover:underline">+ {folder.items.length - 5} more files</div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    // LIST VIEW
    return (
        <div className="bg-white dark:bg-dark-card rounded-2xl border border-slate-100 dark:border-dark-border shadow-sm overflow-hidden animate-fade-in">
            <table className="w-full text-left">
                <thead className="bg-slate-50/80 dark:bg-[#111111] text-slate-500 dark:text-[#888888] text-xs uppercase font-medium">
                    <tr>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-dark-border">
                    {filteredItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-[#222222] transition-colors group">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40 transition-colors">
                                        <File size={16} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-700 dark:text-white">{item.title}</p>
                                        <p className="text-xs text-slate-400 hidden group-hover:block">{item.size || 'Unknown Size'}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-500 dark:text-[#BBBBBB]">{item.date}</td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-[#333333] text-slate-800 dark:text-white capitalize">
                                    {item.type.toLowerCase()}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button className="text-slate-400 hover:text-indigo-600 dark:hover:text-white p-2 hover:bg-indigo-50 dark:hover:bg-[#333333] rounded-full transition-colors">
                                    <MoreHorizontal size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {filteredItems.length === 0 && (
                <div className="p-12 text-center text-slate-500 dark:text-[#BBBBBB]">
                    No files found matching "{searchTerm}"
                </div>
            )}
        </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">All Files</h2>
            <p className="text-slate-500 dark:text-[#BBBBBB]">Manage and organize your digital assets.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search files..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 focus:border-indigo-300 dark:text-white"
                />
            </div>
            <button 
                onClick={handleAutoOrganize}
                disabled={isOrganizing}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-white transition-all shadow-md shadow-indigo-200 dark:shadow-none shrink-0 ${
                    isOrganizing ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5'
                }`}
            >
                {isOrganizing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <Sparkles size={18} />
                )}
                <span className="hidden sm:inline">{isOrganizing ? 'Organizing...' : 'Smart Organize'}</span>
            </button>
        </div>
      </div>

      {/* Breadcrumb or Filter Bar could go here */}

      {renderContent()}
    </div>
  );
};

export default FileList;