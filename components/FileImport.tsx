import React, { useState, useRef } from 'react';
import { UploadCloud, File, Image, Mail, FileText, Plus, Check, ArrowRight, Cloud, Lock } from 'lucide-react';
import { useStore } from '../store/useStore';
import { extractTextFromFile } from '../services/ocrService';
import { ItemType } from '../types';

const FileImport: React.FC = () => {
  const { addItem, addNotification, setActiveTab, items, settings, updateSettings } = useStore();
  const [dragActive, setDragActive] = useState(false);
  const [isDriveImporting, setIsDriveImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<ItemType>(ItemType.FILE);
  const [fileSize, setFileSize] = useState('1 MB');

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

    const processFiles = async (files: FileList | File[]) => {
        let count = 0;
        const arr = Array.from(files as File[]);
        for (const file of arr) {
            // extract text if possible (stubbed)
            const content = await extractTextFromFile(file);

            const newItem = {
                id: Math.random().toString(36).substring(7),
                title: file.name,
                type: file.type.includes('image') ? ItemType.SCREENSHOT : ItemType.FILE,
                date: 'Just now',
                size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
                tags: ['uploaded'],
                isClutter: false,
                content,
            } as any;
            addItem(newItem);
            count++;
        }
        if (count > 0) {
            addNotification('success', `Uploaded ${count} file${count > 1 ? 's' : ''}`);
        }
    };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            // handle async extraction but don't block UI
            processFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
            processFiles(e.target.files);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName) return;

    const newItem = {
        id: Math.random().toString(36).substring(7),
        title: fileName,
        type: fileType,
        date: 'Just now',
        size: fileSize,
        tags: ['manual-entry'],
        isClutter: false,
    };
    addItem(newItem);
    addNotification('success', `Added ${fileName}`);
    setFileName('');
  };

  const handleDriveImport = () => {
      if (!settings.integrations.google.isConnected) {
          addNotification('info', 'Please connect Google Drive in Settings first.');
          setActiveTab('settings');
          return;
      }
      
      setIsDriveImporting(true);
      
      // Simulate API delay
      setTimeout(() => {
          const mockDriveFiles = [
              { title: 'Project Specs v2.pdf', type: ItemType.FILE, size: '2.4 MB' },
              { title: 'Meeting Notes - Q3.docx', type: ItemType.FILE, size: '0.5 MB' },
              { title: 'Budget 2024.xlsx', type: ItemType.FILE, size: '1.1 MB' },
              { title: 'Screenshot 2024-10-15.png', type: ItemType.SCREENSHOT, size: '3.2 MB' },
          ];
          
          mockDriveFiles.forEach(file => {
             addItem({
                id: Math.random().toString(36).substring(7),
                title: file.title,
                type: file.type,
                date: 'Imported from Drive',
                size: file.size,
                tags: ['google-drive'],
                isClutter: false
             });
          });
          
          setIsDriveImporting(false);
          addNotification('success', `Successfully imported ${mockDriveFiles.length} files from Google Drive.`);
      }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Setup Guide</h2>
        <p className="text-slate-500 dark:text-[#BBBBBB]">Follow these steps to populate your ClarityOS digital twin.</p>
      </div>

      {/* Steps Visual */}
      <div className="grid grid-cols-3 gap-4 mb-8">
         <div className="relative overflow-hidden bg-indigo-600 p-4 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none">
             <div className="relative z-10 flex items-center justify-between text-white">
                 <div>
                    <span className="text-indigo-200 text-xs font-bold uppercase tracking-wider">Step 1</span>
                    <h3 className="font-semibold">Import Data</h3>
                 </div>
                 <div className="bg-white/20 p-2 rounded-lg">
                    <UploadCloud size={20} />
                 </div>
             </div>
             <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
         </div>

         <div className={`relative overflow-hidden p-4 rounded-xl border transition-colors ${items.length > 0 ? 'bg-white dark:bg-dark-card border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-black border-slate-100 dark:border-dark-border'}`}>
             <div className="flex items-center justify-between">
                 <div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Step 2</span>
                    <h3 className={`font-semibold ${items.length > 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>AI Analysis</h3>
                 </div>
                 {items.length > 0 && <Check size={20} className="text-green-500" />}
             </div>
         </div>

         <button 
            onClick={() => setActiveTab('dashboard')}
            disabled={items.length === 0}
            className={`relative overflow-hidden p-4 rounded-xl border text-left transition-all ${items.length > 0 ? 'bg-white dark:bg-dark-card border-indigo-200 dark:border-indigo-800 hover:border-indigo-300 hover:shadow-md cursor-pointer' : 'bg-slate-50 dark:bg-black border-slate-100 dark:border-dark-border opacity-60 cursor-not-allowed'}`}
         >
             <div className="flex items-center justify-between">
                 <div>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Step 3</span>
                    <h3 className={`font-semibold ${items.length > 0 ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>Go to Dashboard</h3>
                 </div>
                 <ArrowRight size={20} className={items.length > 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-300'} />
             </div>
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Method A: Drop Zone */}
          <div className="space-y-4">
             <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-dark-card text-slate-600 dark:text-white text-xs font-bold flex items-center justify-center">A</span>
                <h3 className="font-semibold text-slate-700 dark:text-white">Upload Files</h3>
             </div>
             
             <div 
                className={`h-64 border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 flex flex-col items-center justify-center cursor-pointer ${
                    dragActive 
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 scale-[1.01]' 
                    : 'border-slate-200 dark:border-dark-border hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-slate-50 dark:hover:bg-[#111111]'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
             >
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    multiple 
                    onChange={handleFileSelect} 
                />
                <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mb-4">
                    <UploadCloud size={28} />
                </div>
                <h4 className="font-medium text-slate-800 dark:text-white mb-1">Click or Drag to Upload</h4>
                <p className="text-slate-400 text-xs px-8">
                    Select multiple files to populate your digital twin.
                </p>
            </div>
          </div>

          {/* Method B: Cloud Import & Manual */}
          <div className="space-y-6">
             <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-dark-card text-slate-600 dark:text-white text-xs font-bold flex items-center justify-center">B</span>
                <h3 className="font-semibold text-slate-700 dark:text-white">Cloud & Manual</h3>
             </div>

             {/* Cloud Import Card */}
             <div className="bg-white dark:bg-dark-card p-5 rounded-2xl border border-slate-100 dark:border-dark-border shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400">
                             <Cloud size={20} />
                        </div>
                        <div>
                            <h4 className="font-medium text-slate-800 dark:text-white text-sm">Google Drive</h4>
                            <p className="text-xs text-slate-400">Import docs directly from cloud.</p>
                        </div>
                    </div>
                    {!settings.integrations.google.isConnected && (
                        <span className="flex items-center gap-1 text-[10px] bg-slate-100 dark:bg-[#222222] px-2 py-1 rounded text-slate-500">
                            <Lock size={10} /> Locked
                        </span>
                    )}
                </div>
                <button 
                    onClick={handleDriveImport}
                    disabled={isDriveImporting}
                    className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all ${
                        settings.integrations.google.isConnected
                         ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm' 
                         : 'bg-slate-50 dark:bg-[#111111] text-slate-400 dark:text-slate-500 cursor-default'
                    }`}
                >
                    {isDriveImporting ? 'Scanning Drive...' : settings.integrations.google.isConnected ? 'Import from Drive' : 'Connect in Settings'}
                </button>
             </div>

             {/* Manual Entry */}
             <div className="bg-white dark:bg-dark-card p-5 rounded-2xl border border-slate-100 dark:border-dark-border shadow-sm flex-1">
                <form onSubmit={handleManualSubmit} className="space-y-4">
                    <div>
                        <input 
                            type="text" 
                            value={fileName}
                            onChange={(e) => setFileName(e.target.value)}
                            placeholder="File Name (e.g. Work Contract.pdf)"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-border dark:bg-[#111111] dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 focus:border-indigo-400 outline-none transition-all text-sm"
                            required
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {[
                            { type: ItemType.FILE, label: 'Doc', icon: File },
                            { type: ItemType.EMAIL, label: 'Email', icon: Mail },
                            { type: ItemType.SCREENSHOT, label: 'Img', icon: Image },
                            { type: ItemType.NOTE, label: 'Note', icon: FileText },
                        ].map((t) => (
                            <button
                                type="button"
                                key={t.type}
                                onClick={() => setFileType(t.type)}
                                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap transition-all ${
                                    fileType === t.type 
                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400' 
                                    : 'border-slate-200 dark:border-dark-border text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                                }`}
                            >
                                <t.icon size={12} />
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <button 
                        type="submit" 
                        className="w-full bg-slate-800 dark:bg-white hover:bg-slate-900 dark:hover:bg-gray-100 text-white dark:text-black font-medium py-2.5 rounded-xl transition-all shadow-lg shadow-slate-200 dark:shadow-none active:scale-[0.99] flex items-center justify-center gap-2 text-sm"
                    >
                        <Plus size={16} />
                        Add Manually
                    </button>
                </form>
             </div>
          </div>
      </div>

      {items.length > 0 && (
        <div className="mt-8 p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-900/30 rounded-2xl flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
                    <Check size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-slate-800 dark:text-white">Ready to proceed!</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{items.length} items added to your workspace.</p>
                </div>
            </div>
            <button 
                onClick={() => setActiveTab('dashboard')}
                className="px-6 py-2 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition-colors shadow-sm"
            >
                Go to Dashboard
            </button>
        </div>
      )}
    </div>
  );
};

export default FileImport;