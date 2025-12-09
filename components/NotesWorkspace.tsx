import React, { useState, useEffect, useRef } from 'react';
import { 
    NotebookPen, 
    Plus, 
    Search, 
    MoreHorizontal, 
    Pin, 
    Trash2, 
    Sparkles,
    FileText,
    Bold,
    Italic,
    List,
    Type,
    Wand2,
    Check,
    Loader2,
    Brain
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { generateSmartNote, aiEditNote, generateFlashcardsFromText } from '../services/geminiService';
import { SmartNote, StudySet } from '../types';
import { clsx } from 'clsx';

const NotesWorkspace: React.FC = () => {
  const { smartNotes, addSmartNote, updateSmartNote, removeSmartNote, items, addNotification, addStudySet, setActiveTab } = useStore();
  const [activeNoteId, setActiveNoteId] = useState<string | null>(smartNotes.length > 0 ? smartNotes[0].id : null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  
  // Creation Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);

  const activeNote = smartNotes.find(n => n.id === activeNoteId);
  const filteredNotes = smartNotes.filter(n => 
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      n.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  ).sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) || new Date(b.lastEdited).getTime() - new Date(a.lastEdited).getTime());

  // Editor State
  const contentRef = useRef<HTMLDivElement>(null);
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  useEffect(() => {
    if (activeNote && contentRef.current) {
        if (contentRef.current.innerHTML !== activeNote.content) {
            contentRef.current.innerHTML = activeNote.content;
        }
    }
  }, [activeNoteId]);

  const handleCreateEmpty = () => {
      const newNote: SmartNote = {
          id: Math.random().toString(36).substring(7),
          title: 'Untitled Note',
          content: '<p>Start typing...</p>',
          tags: [],
          lastEdited: new Date().toISOString(),
          isPinned: false
      };
      addSmartNote(newNote);
      setActiveNoteId(newNote.id);
      setShowCreateModal(false);
  };

  const handleCreateFromItem = async () => {
      if (!selectedSourceId) return;
      const item = items.find(i => i.id === selectedSourceId);
      if (!item) return;

      setIsCreating(true);
      try {
          const content = await generateSmartNote(item);
          const newNote: SmartNote = {
            id: Math.random().toString(36).substring(7),
            title: item.title,
            content: content,
            tags: ['generated', item.type.toLowerCase()],
            lastEdited: new Date().toISOString(),
            isPinned: false,
            sourceItemId: item.id
          };
          addSmartNote(newNote);
          setActiveNoteId(newNote.id);
          addNotification('success', 'Note generated successfully.');
          setShowCreateModal(false);
      } catch (e) {
          addNotification('error', 'Failed to generate note.');
      } finally {
          setIsCreating(false);
      }
  };

  const handleContentChange = () => {
      if (activeNoteId && contentRef.current) {
          updateSmartNote(activeNoteId, { content: contentRef.current.innerHTML });
      }
  };

  const handleAiEdit = async (mode: 'rewrite' | 'simplify' | 'expand' | 'fix_grammar') => {
      if (!window.getSelection()?.toString()) {
          addNotification('info', 'Please select some text first.');
          return;
      }
      
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      
      const text = selection.toString();
      setIsAiProcessing(true);
      
      try {
          const newText = await aiEditNote(text, mode);
          document.execCommand('insertText', false, newText);
          handleContentChange(); // save
          addNotification('success', 'AI update applied.');
      } catch (e) {
          addNotification('error', 'AI processing failed.');
      } finally {
          setIsAiProcessing(false);
      }
  };
  
  const handleGenerateFlashcards = async () => {
      if (!activeNote || !contentRef.current) return;
      
      const textContent = contentRef.current.innerText;
      if (textContent.length < 50) {
          addNotification('error', 'Note is too short to generate flashcards.');
          return;
      }
      
      setIsAiProcessing(true);
      addNotification('info', 'Generating flashcards from note...');
      
      try {
          const cards = await generateFlashcardsFromText(textContent);
          if (cards.length > 0) {
              // Create a new Study Set
              const newSet: StudySet = {
                  id: Math.random().toString(36).substring(7),
                  title: `Flashcards: ${activeNote.title}`,
                  dateCreated: new Date().toISOString().split('T')[0],
                  notes: [], // linked note conceptually
                  flashcards: cards,
                  quiz: [],
                  exams: [],
                  tutorHistory: [],
                  progress: 0
              };
              addStudySet(newSet);
              addNotification('success', `Created set with ${cards.length} flashcards!`);
              // Optional: Redirect to Study Engine
              // setActiveTab('study'); 
          } else {
              addNotification('error', 'Could not extract flashcards.');
          }
      } catch (e) {
          addNotification('error', 'Generation failed.');
      } finally {
          setIsAiProcessing(false);
      }
  };

  const execCmd = (command: string, value: string | undefined = undefined) => {
      document.execCommand(command, false, value);
      contentRef.current?.focus();
  };

  return (
    <div className="h-full flex bg-white dark:bg-black rounded-3xl border border-slate-100 dark:border-dark-border overflow-hidden shadow-sm animate-fade-in">
        
        {/* SIDEBAR */}
        <div className="w-80 bg-slate-50 dark:bg-black border-r border-slate-100 dark:border-dark-border flex flex-col">
            <div className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <NotebookPen size={20} className="text-indigo-600 dark:text-indigo-400" />
                        Notes
                    </h2>
                    <button 
                        onClick={() => setShowCreateModal(true)}
                        className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <Plus size={18} />
                    </button>
                </div>
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search notes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 transition-all dark:text-white"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {filteredNotes.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-sm">
                        No notes found.
                    </div>
                ) : (
                    <div className="px-2 space-y-1 pb-4">
                        {filteredNotes.map(note => (
                            <div 
                                key={note.id}
                                onClick={() => setActiveNoteId(note.id)}
                                className={clsx(
                                    "p-3 rounded-xl cursor-pointer group transition-all border border-transparent",
                                    activeNoteId === note.id 
                                        ? "bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border shadow-sm" 
                                        : "hover:bg-slate-100 dark:hover:bg-[#111111]"
                                )}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={clsx("font-medium truncate pr-2 text-sm", activeNoteId === note.id ? "text-slate-900 dark:text-white" : "text-slate-700 dark:text-[#BBBBBB]")}>
                                        {note.title}
                                    </h4>
                                    {note.isPinned && <Pin size={12} className="text-indigo-500 rotate-45 shrink-0" />}
                                </div>
                                <p className="text-xs text-slate-400 dark:text-[#666666] truncate mb-2">
                                    {note.content.replace(/<[^>]*>?/gm, '')}
                                </p>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-slate-400 dark:text-[#666666]">
                                        {new Date(note.lastEdited).toLocaleDateString()}
                                    </span>
                                    <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); updateSmartNote(note.id, { isPinned: !note.isPinned }); }}
                                            className="p-1 hover:bg-slate-200 dark:hover:bg-[#222222] rounded text-slate-400 hover:text-indigo-600"
                                        >
                                            <Pin size={12} />
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); removeSmartNote(note.id); }}
                                            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-slate-400 hover:text-red-600"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>

        {/* MAIN EDITOR */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-black relative">
            {activeNote ? (
                <>
                    {/* Toolbar */}
                    <div className="border-b border-slate-100 dark:border-dark-border p-3 flex items-center justify-between bg-white/80 dark:bg-black/80 backdrop-blur sticky top-0 z-10">
                         <div className="flex items-center gap-1">
                            <button onClick={() => execCmd('bold')} className="p-2 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-lg text-slate-500 dark:text-[#BBBBBB]" title="Bold">
                                <Bold size={18} />
                            </button>
                            <button onClick={() => execCmd('italic')} className="p-2 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-lg text-slate-500 dark:text-[#BBBBBB]" title="Italic">
                                <Italic size={18} />
                            </button>
                            <div className="w-px h-6 bg-slate-200 dark:bg-dark-border mx-2"></div>
                            <button onClick={() => execCmd('formatBlock', '<h2>')} className="p-2 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-lg text-slate-500 dark:text-[#BBBBBB]" title="Heading">
                                <Type size={18} />
                            </button>
                            <button onClick={() => execCmd('insertUnorderedList')} className="p-2 hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-lg text-slate-500 dark:text-[#BBBBBB]" title="List">
                                <List size={18} />
                            </button>
                         </div>
                         
                         <div className="flex items-center gap-2">
                             <div className="flex items-center gap-1 bg-indigo-50 dark:bg-indigo-900/20 p-1 rounded-lg border border-indigo-100 dark:border-indigo-800">
                                <span className="text-[10px] font-bold text-indigo-500 px-2 uppercase tracking-wide">AI Assist</span>
                                <button onClick={() => handleAiEdit('rewrite')} disabled={isAiProcessing} className="p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-800 rounded text-indigo-600 dark:text-indigo-400 text-xs font-medium transition-colors">
                                    Rewrite
                                </button>
                                <button onClick={() => handleAiEdit('simplify')} disabled={isAiProcessing} className="p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-800 rounded text-indigo-600 dark:text-indigo-400 text-xs font-medium transition-colors">
                                    Simplify
                                </button>
                                <button onClick={() => handleAiEdit('fix_grammar')} disabled={isAiProcessing} className="p-1.5 hover:bg-indigo-100 dark:hover:bg-indigo-800 rounded text-indigo-600 dark:text-indigo-400 transition-colors">
                                    <Wand2 size={14} />
                                </button>
                             </div>
                             
                             <button 
                                onClick={handleGenerateFlashcards}
                                disabled={isAiProcessing}
                                className="ml-2 flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-xs font-medium disabled:opacity-50"
                             >
                                <Brain size={14} /> Flashcards
                             </button>

                             {isAiProcessing && <Loader2 size={16} className="animate-spin text-indigo-500" />}
                         </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto px-12 py-8">
                        <input 
                            value={activeNote.title}
                            onChange={(e) => updateSmartNote(activeNote.id, { title: e.target.value })}
                            className="text-4xl font-bold text-slate-800 dark:text-white w-full border-none outline-none bg-transparent placeholder-slate-300 mb-6"
                            placeholder="Note Title"
                        />
                        <div className="flex gap-2 mb-8">
                             {activeNote.tags.map(tag => (
                                 <span key={tag} className="px-2 py-1 bg-slate-100 dark:bg-[#1A1A1A] text-slate-500 dark:text-[#BBBBBB] text-xs rounded-md">#{tag}</span>
                             ))}
                             <button className="text-xs text-slate-400 hover:text-indigo-500 flex items-center gap-1 px-2 py-1 hover:bg-slate-50 dark:hover:bg-[#1A1A1A] rounded-md transition-colors">
                                <Plus size={12} /> Add tag
                             </button>
                        </div>
                        <div 
                            ref={contentRef}
                            contentEditable
                            onBlur={handleContentChange}
                            className="prose dark:prose-invert max-w-none focus:outline-none min-h-[500px] text-slate-600 dark:text-[#F5F5F5]"
                        />
                    </div>
                </>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-[#1A1A1A] rounded-full flex items-center justify-center mb-4">
                        <NotebookPen size={32} />
                    </div>
                    <p>Select a note or create a new one.</p>
                </div>
            )}

            {/* CREATE MODAL */}
            {showCreateModal && (
                <div className="absolute inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fade-in border border-slate-100 dark:border-dark-border">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">New Note</h3>
                        
                        <div className="space-y-3 mb-6">
                            <button 
                                onClick={handleCreateEmpty}
                                className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-dark-border hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 dark:hover:border-indigo-500 transition-all text-left group"
                            >
                                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-[#1A1A1A] flex items-center justify-center group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <h4 className="font-medium text-slate-800 dark:text-white">Blank Note</h4>
                                    <p className="text-xs text-slate-500 dark:text-[#BBBBBB]">Start from scratch</p>
                                </div>
                            </button>
                            
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-slate-100 dark:border-dark-border"></div>
                                </div>
                                <div className="relative flex justify-center text-xs uppercase text-slate-400 bg-white dark:bg-dark-card px-2 w-fit mx-auto">
                                    or generate from
                                </div>
                            </div>

                            <div className="max-h-48 overflow-y-auto space-y-1 border rounded-xl p-2 border-slate-100 dark:border-dark-border">
                                {items.length === 0 ? (
                                    <p className="text-xs text-center text-slate-400 py-4">No files available to import.</p>
                                ) : (
                                    items.map(item => (
                                        <div 
                                            key={item.id}
                                            onClick={() => setSelectedSourceId(item.id)}
                                            className={clsx(
                                                "flex items-center gap-3 p-2 rounded-lg cursor-pointer text-sm",
                                                selectedSourceId === item.id 
                                                    ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300" 
                                                    : "hover:bg-slate-50 dark:hover:bg-[#222222] text-slate-600 dark:text-[#BBBBBB]"
                                            )}
                                        >
                                            <FileText size={14} />
                                            <span className="truncate flex-1">{item.title}</span>
                                            {selectedSourceId === item.id && <Check size={14} />}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button 
                                onClick={() => setShowCreateModal(false)}
                                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-dark-border text-slate-600 dark:text-[#BBBBBB] font-medium text-sm hover:bg-slate-50 dark:hover:bg-[#222222] transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleCreateFromItem}
                                disabled={!selectedSourceId || isCreating}
                                className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isCreating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                                Generate
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    </div>
  );
};

export default NotesWorkspace;