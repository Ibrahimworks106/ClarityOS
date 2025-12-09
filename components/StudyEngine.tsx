import React, { useState, useEffect, useRef } from 'react';
import { 
    GraduationCap, 
    Plus, 
    BookOpen, 
    Brain, 
    Check, 
    X, 
    ChevronRight, 
    ChevronLeft, 
    FileText, 
    Clock, 
    MoreHorizontal,
    PlayCircle,
    ArrowLeft,
    Sparkles,
    RotateCw,
    Edit3,
    Trash2,
    Eye,
    EyeOff,
    Zap,
    Keyboard,
    Flag,
    Timer,
    Loader2,
    MessageCircle,
    Send,
    Bot,
    User
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { generateStudySet, generateExam, chatWithTutor } from '../services/geminiService';
import { DigitalItem, StudySet, Flashcard, Exam, QuizQuestion, ChatMessage } from '../types';
import { clsx } from 'clsx';
import { srsUpdate } from '../services/scheduler';
import AutoLearnDashboard from './AutoLearnDashboard';

const StudyEngine: React.FC = () => {
    const { items, studySets, addStudySet, addNotification, updateStudySet, addFlashcardToSet, updateFlashcardInSet, removeFlashcardFromSet, addExamToSet, updateExamInSet, addTutorMessage } = useStore();
    const [view, setView] = useState<'dashboard' | 'create' | 'viewer'>('dashboard');
    const [activeSetId, setActiveSetId] = useState<string | null>(null);
    
    // Creation State
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    // Viewer State
    const [activeTab, setActiveTab] = useState<'flashcards' | 'exams' | 'tutor'>('flashcards');
    
    // Flashcard System State
    const [fcMode, setFcMode] = useState<'study' | 'edit'>('study');
    const [studyMode, setStudyMode] = useState<'flip' | 'quiz' | 'type'>('flip');
    const [flashcardIndex, setFlashcardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [typeInput, setTypeInput] = useState('');
    const [typeResult, setTypeResult] = useState<'correct' | 'incorrect' | null>(null);

    // Deck Editor State
    const [editingCardId, setEditingCardId] = useState<string | null>(null);
    const [editFront, setEditFront] = useState('');
    const [editBack, setEditBack] = useState('');

    // --- EXAM ENGINE STATE ---
    const [examView, setExamView] = useState<'list' | 'config' | 'runner' | 'results'>('list');
    const [activeExamId, setActiveExamId] = useState<string | null>(null);
    
    // Config
    const [examConfig, setExamConfig] = useState({
        count: 5,
        difficulty: 'medium',
        types: ['mcq'] as string[]
    });
    const [isGeneratingExam, setIsGeneratingExam] = useState(false);

    // Runner
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [examAnswers, setExamAnswers] = useState<Record<string, string | number>>({});
    const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
    const [timeElapsed, setTimeElapsed] = useState(0);

    // --- TUTOR STATE ---
    const [tutorInput, setTutorInput] = useState('');
    const [isTutorTyping, setIsTutorTyping] = useState(false);
    const tutorScrollRef = useRef<HTMLDivElement>(null);

    const activeSet = studySets.find(s => s.id === activeSetId);
    const activeExam = activeSet?.exams?.find(e => e.id === activeExamId);

    // Timer Logic
    useEffect(() => {
        let interval: any;
        if (examView === 'runner' && activeExam?.status === 'in_progress') {
            interval = setInterval(() => {
                setTimeElapsed(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [examView, activeExam?.status]);

    // Tutor Scroll Logic
    useEffect(() => {
        if (activeTab === 'tutor' && tutorScrollRef.current) {
            tutorScrollRef.current.scrollTop = tutorScrollRef.current.scrollHeight;
        }
    }, [activeSet?.tutorHistory, isTutorTyping, activeTab]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleGenerate = async () => {
        if (!selectedItemId) return;
        const item = items.find(i => i.id === selectedItemId);
        if (!item) return;

        setIsGenerating(true);
        addNotification('info', `Generating study materials for ${item.title}...`);

        try {
            const data = await generateStudySet(item);
            if (data) {
                const newSet: StudySet = {
                    id: Math.random().toString(36).substring(7),
                    title: data.title || `Study: ${item.title}`,
                    sourceId: item.id,
                    dateCreated: new Date().toISOString().split('T')[0],
                    notes: data.notes || [],
                    flashcards: data.flashcards || [],
                    quiz: data.quiz || [],
                    exams: [],
                    tutorHistory: [{
                        id: 'intro',
                        role: 'model',
                        text: `Hello! I'm your AI Tutor for "${data.title}". I've read the material. How can I help you understand it better?`,
                        timestamp: new Date().toISOString()
                    }],
                    progress: 0
                };
                addStudySet(newSet);
                addNotification('success', 'Study set created successfully!');
                setActiveSetId(newSet.id);
                setView('viewer');
                setActiveTab('flashcards'); // Default to flashcards
            } else {
                addNotification('error', 'Failed to generate study content.');
            }
        } catch (e) {
            addNotification('error', 'An error occurred during generation.');
        } finally {
            setIsGenerating(false);
        }
    };

    // --- FLASHCARD LOGIC ---

    const handleSRS = (rating: 'again' | 'hard' | 'good' | 'easy') => {
        if (!activeSet) return;
        
            // Use scheduler to compute next interval, EF, repetitions and due date
            const currentCard = activeSet.flashcards[flashcardIndex];
            const sched = srsUpdate(currentCard, rating);
            updateFlashcardInSet(activeSet.id, currentCard.id, sched as any);

        // Advance card
        setIsFlipped(false);
        setShowHint(false);
        setTypeResult(null);
        setTypeInput('');
        
        if (flashcardIndex < activeSet.flashcards.length - 1) {
            setFlashcardIndex(prev => prev + 1);
        } else {
            addNotification('success', 'Session complete! Great job.');
            setFlashcardIndex(0); // Loop back
        }

        // Update set progress based on mastery
        const masteredCount = activeSet.flashcards.filter(c => c.status === 'mastered').length;
        const progress = Math.round((masteredCount / activeSet.flashcards.length) * 100);
        updateStudySet(activeSet.id, { progress });
    };

    const checkTypeAnswer = () => {
        const card = activeSet?.flashcards[flashcardIndex];
        if (!card) return;
        
        const isCorrect = typeInput.toLowerCase().trim() === card.back.toLowerCase().trim();
        setTypeResult(isCorrect ? 'correct' : 'incorrect');
        if (isCorrect) setIsFlipped(true); // Reveal
    };

    const handleAddCard = () => {
        if (!activeSet) return;
        addFlashcardToSet(activeSet.id, {
            id: Math.random().toString(36).substring(7),
            front: 'New Question',
            back: 'New Answer',
            status: 'new'
        });
    };

    const saveCardEdit = () => {
        if (!activeSet || !editingCardId) return;
        updateFlashcardInSet(activeSet.id, editingCardId, {
            front: editFront,
            back: editBack
        });
        setEditingCardId(null);
    };

    const startEditing = (card: Flashcard) => {
        setEditingCardId(card.id);
        setEditFront(card.front);
        setEditBack(card.back);
    };

    // --- EXAM LOGIC ---

    const handleCreateExam = async () => {
        if (!activeSet) return;
        setIsGeneratingExam(true);
        
        try {
            const questions = await generateExam(activeSet.title, examConfig);
            if (questions.length > 0) {
                const newExam: Exam = {
                    id: Math.random().toString(36).substring(7),
                    title: `${examConfig.difficulty.charAt(0).toUpperCase() + examConfig.difficulty.slice(1)} Exam (${questions.length})`,
                    dateCreated: new Date().toLocaleDateString(),
                    difficulty: examConfig.difficulty as any,
                    questions: questions,
                    timeSpent: 0,
                    status: 'in_progress'
                };
                addExamToSet(activeSet.id, newExam);
                setActiveExamId(newExam.id);
                setExamView('runner');
                setCurrentQuestionIndex(0);
                setExamAnswers({});
                setFlaggedQuestions(new Set());
                setTimeElapsed(0);
                addNotification('success', 'Exam generated. Good luck!');
            } else {
                addNotification('error', 'Could not generate exam questions.');
            }
        } catch(e) {
            addNotification('error', 'Failed to generate exam.');
        } finally {
            setIsGeneratingExam(false);
        }
    };

    const submitExam = () => {
        if (!activeSet || !activeExam) return;
        
        // Calculate Score
        let correctCount = 0;
        const updatedQuestions = activeExam.questions.map(q => {
            const userAns = examAnswers[q.id];
            let isCorrect = false;
            
            if (q.type === 'mcq') {
                isCorrect = userAns === q.correctAnswer;
            } else if (q.type === 'true_false') {
                 // normalize boolean string comparison
                 isCorrect = String(userAns).toLowerCase() === String(q.correctAnswer).toLowerCase();
            } else {
                 // Fuzzy match for text
                 isCorrect = String(userAns || '').toLowerCase().trim() === String(q.correctAnswer).toLowerCase().trim();
            }

            if (isCorrect) correctCount++;
            return { ...q, userAnswer: userAns };
        });

        const score = Math.round((correctCount / activeExam.questions.length) * 100);

        updateExamInSet(activeSet.id, activeExam.id, {
            status: 'completed',
            score: score,
            timeSpent: timeElapsed,
            questions: updatedQuestions
        });
        setExamView('results');
        addNotification('success', `Exam submitted! Score: ${score}%`);
    };

    const toggleFlag = (qId: string) => {
        const newFlags = new Set(flaggedQuestions);
        if (newFlags.has(qId)) newFlags.delete(qId);
        else newFlags.add(qId);
        setFlaggedQuestions(newFlags);
    };

    // --- TUTOR LOGIC ---

    const handleTutorSend = async (overrideText?: string) => {
        const text = overrideText || tutorInput;
        if (!text.trim() || !activeSet) return;

        // 1. Add User Message
        const userMsg: ChatMessage = {
            id: Math.random().toString(36).substring(7),
            role: 'user',
            text: text,
            timestamp: new Date().toISOString()
        };
        addTutorMessage(activeSet.id, userMsg);
        if (!overrideText) setTutorInput('');
        setIsTutorTyping(true);

        try {
            // 2. Get AI Response
            const aiResponse = await chatWithTutor(text, activeSet.notes, activeSet.tutorHistory || []);
            
            const botMsg: ChatMessage = {
                id: Math.random().toString(36).substring(7),
                role: 'model',
                text: aiResponse,
                timestamp: new Date().toISOString()
            };
            addTutorMessage(activeSet.id, botMsg);
        } catch (e) {
            addNotification('error', 'Tutor failed to respond.');
        } finally {
            setIsTutorTyping(false);
        }
    };

    // RENDER: DASHBOARD
    if (view === 'dashboard') {
        return (
            <div className="space-y-10 animate-fade-in">
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-bold text-neutral-900 dark:text-white flex items-center gap-3">
                            <GraduationCap className="text-brand-600 dark:text-brand-400" size={36} />
                            Study Engine
                        </h2>
                        <p className="text-neutral-500 dark:text-[#BBBBBB] mt-2 text-lg">
                            Master your materials with advanced AI tools.
                        </p>
                    </div>
                    <button 
                        onClick={() => setView('create')}
                        className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-brand-500/20 dark:shadow-none transition-all hover:-translate-y-1"
                    >
                        <Plus size={20} /> New Study Set
                    </button>
                </div>

                {/* Auto-Learn Engine quick panel (Phase 1) */}
                <div className="pt-6">
                    <AutoLearnDashboard />
                </div>

                {studySets.length === 0 ? (
                    <div className="text-center py-32 bg-white dark:bg-dark-card rounded-[2.5rem] border border-dashed border-neutral-200 dark:border-dark-border">
                        <div className="w-24 h-24 bg-brand-50 dark:bg-brand-900/30 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                            <Brain className="text-brand-500 dark:text-brand-400" size={40} />
                        </div>
                        <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-3">No Study Sets Yet</h3>
                        <p className="text-neutral-500 dark:text-[#BBBBBB] mb-8 max-w-lg mx-auto leading-relaxed">
                            Select a file to automatically generate a comprehensive study guide including notes and quizzes.
                        </p>
                        <button 
                            onClick={() => setView('create')}
                            className="text-brand-600 dark:text-brand-400 font-bold hover:underline text-lg"
                        >
                            Create your first set
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {studySets.map(set => (
                            <div 
                                key={set.id}
                                onClick={() => { setActiveSetId(set.id); setView('viewer'); }}
                                className="bg-white dark:bg-dark-card p-8 rounded-[2rem] border border-neutral-100 dark:border-dark-border shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all cursor-pointer group flex flex-col h-full"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-14 h-14 bg-brand-50 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform">
                                        <BookOpen size={28} />
                                    </div>
                                    <div className="text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-full uppercase tracking-wide">
                                        {set.flashcards.length} Cards
                                    </div>
                                </div>
                                <h3 className="font-bold text-neutral-900 dark:text-white text-xl mb-2 line-clamp-2">{set.title}</h3>
                                <p className="text-xs text-neutral-500 dark:text-[#BBBBBB] mb-6 flex items-center gap-1.5 font-medium">
                                    <Clock size={14} /> Created {set.dateCreated}
                                </p>
                                
                                <div className="mt-auto space-y-3">
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                        <span className="text-neutral-400">Mastery</span>
                                        <span className="text-brand-600 dark:text-brand-400">{set.progress}%</span>
                                    </div>
                                    <div className="h-2 bg-neutral-100 dark:bg-[#333333] rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-brand-500 rounded-full transition-all duration-500"
                                            style={{ width: `${set.progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    // RENDER: CREATE
    if (view === 'create') {
        return (
            <div className="max-w-4xl mx-auto animate-slide-up pt-8">
                <button 
                    onClick={() => setView('dashboard')}
                    className="flex items-center gap-2 text-neutral-500 hover:text-neutral-900 dark:text-[#BBBBBB] dark:hover:text-white mb-8 font-medium transition-colors"
                >
                    <ChevronLeft size={20} /> Back to Dashboard
                </button>
                
                <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-3">Create New Study Set</h2>
                <p className="text-neutral-500 dark:text-[#BBBBBB] mb-10 text-lg">Select a source file to generate learning materials.</p>

                <div className="bg-white dark:bg-dark-card rounded-[2rem] border border-neutral-100 dark:border-dark-border shadow-soft overflow-hidden">
                    <div className="p-6 bg-neutral-50 dark:bg-[#111111] border-b border-neutral-100 dark:border-dark-border font-bold text-neutral-500 dark:text-[#888888] uppercase tracking-wider text-sm">
                        Available Files
                    </div>
                    <div className="max-h-[500px] overflow-y-auto p-4 space-y-2">
                        {items.length === 0 ? (
                            <div className="p-12 text-center text-neutral-400">No files found. Import some files first.</div>
                        ) : (
                            items.map(item => (
                                <div 
                                    key={item.id}
                                    onClick={() => setSelectedItemId(item.id)}
                                    className={clsx(
                                        "flex items-center gap-5 p-5 rounded-2xl cursor-pointer transition-all border-2",
                                        selectedItemId === item.id 
                                            ? "bg-brand-50 dark:bg-brand-900/20 border-brand-500 dark:border-brand-500" 
                                            : "hover:bg-neutral-50 dark:hover:bg-[#1A1A1A] border-transparent"
                                    )}
                                >
                                    <div className={clsx(
                                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                                        selectedItemId === item.id ? "bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-300" : "bg-neutral-100 dark:bg-[#222222] text-neutral-500"
                                    )}>
                                        <FileText size={24} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className={clsx("font-bold text-lg truncate", selectedItemId === item.id ? "text-brand-900 dark:text-brand-100" : "text-neutral-800 dark:text-[#F5F5F5]")}>{item.title}</h4>
                                        <p className="text-sm text-neutral-500 dark:text-[#BBBBBB] mt-0.5">{item.type} • {item.date}</p>
                                    </div>
                                    {selectedItemId === item.id && (
                                        <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
                                            <Check size={16} />
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                    <div className="p-6 border-t border-neutral-100 dark:border-dark-border flex justify-end bg-neutral-50/50 dark:bg-[#111111]">
                        <button 
                            onClick={handleGenerate}
                            disabled={!selectedItemId || isGenerating}
                            className="bg-brand-600 hover:bg-brand-700 text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-brand-500/20 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 transition-all hover:-translate-y-1"
                        >
                            {isGenerating ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} /> Generate Set
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // RENDER: VIEWER
    if (view === 'viewer' && activeSet) {
        return (
            <div className="h-full flex flex-col animate-fade-in">
                {/* Header */}
                <div className="flex items-center gap-6 mb-8">
                    <button 
                        onClick={() => setView('dashboard')}
                        className="w-10 h-10 flex items-center justify-center bg-white dark:bg-dark-card hover:bg-neutral-50 dark:hover:bg-[#222222] rounded-xl border border-neutral-200 dark:border-dark-border transition-colors shadow-sm"
                    >
                        <ArrowLeft size={20} className="text-neutral-600 dark:text-[#F5F5F5]" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">{activeSet.title}</h2>
                        <div className="flex items-center gap-3 text-xs font-medium text-neutral-500 dark:text-[#BBBBBB] mt-2">
                            <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2.5 py-1 rounded-md uppercase tracking-wider">Active</span>
                            <span className="w-1 h-1 bg-neutral-300 rounded-full"></span>
                            <span>{activeSet.flashcards.length} cards</span>
                            <span className="w-1 h-1 bg-neutral-300 rounded-full"></span>
                            <span>{(activeSet.exams || []).length} exams</span>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 p-1 bg-neutral-100 dark:bg-dark-card rounded-2xl w-fit mb-8 border border-transparent dark:border-dark-border">
                    {[
                        { id: 'flashcards', label: 'Flashcards', icon: Brain },
                        { id: 'exams', label: 'Exam Engine', icon: GraduationCap },
                        { id: 'tutor', label: 'Tutor Me', icon: MessageCircle },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={clsx(
                                "flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all",
                                activeTab === tab.id 
                                    ? "bg-white dark:bg-[#222222] text-brand-600 dark:text-brand-400 shadow-sm" 
                                    : "text-neutral-500 dark:text-[#BBBBBB] hover:text-neutral-700 dark:hover:text-white"
                            )}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto">
                    
                    {/* FLASHCARDS TAB */}
                    {activeTab === 'flashcards' && (
                        <div className="max-w-4xl mx-auto pb-12">
                            {/* Toolbar */}
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex bg-white dark:bg-dark-card p-1 rounded-xl border border-neutral-200 dark:border-dark-border shadow-sm">
                                    <button 
                                        onClick={() => setFcMode('study')}
                                        className={clsx("px-5 py-2.5 rounded-lg text-sm font-bold transition-all", fcMode === 'study' ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300" : "text-neutral-500 dark:text-[#BBBBBB] hover:text-neutral-800")}
                                    >
                                        Study Mode
                                    </button>
                                    <button 
                                        onClick={() => setFcMode('edit')}
                                        className={clsx("px-5 py-2.5 rounded-lg text-sm font-bold transition-all", fcMode === 'edit' ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300" : "text-neutral-500 dark:text-[#BBBBBB] hover:text-neutral-800")}
                                    >
                                        Deck Editor
                                    </button>
                                </div>

                                {fcMode === 'study' && (
                                    <div className="flex gap-2">
                                        {['flip', 'quiz', 'type'].map(m => (
                                            <button 
                                                key={m}
                                                onClick={() => { setStudyMode(m as any); setIsFlipped(false); setTypeResult(null); }}
                                                className={clsx(
                                                    "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors border",
                                                    studyMode === m 
                                                        ? "bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/20" 
                                                        : "bg-white dark:bg-dark-card text-neutral-500 dark:text-[#BBBBBB] border-neutral-200 dark:border-dark-border hover:border-brand-300"
                                                )}
                                            >
                                                {m}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* STUDY MODE */}
                            {fcMode === 'study' && activeSet.flashcards.length > 0 && (
                                <div className="flex flex-col items-center">
                                    {/* Progress */}
                                    <div className="w-full max-w-xl mb-4 flex justify-between text-xs font-bold text-neutral-400 uppercase tracking-widest">
                                        <span>Card {flashcardIndex + 1} / {activeSet.flashcards.length}</span>
                                        <span>{activeSet.flashcards[flashcardIndex].status}</span>
                                    </div>

                                    {/* The Card (Holographic Style) */}
                                    <div className="relative w-full max-w-2xl h-96 perspective-1000 mb-10 group">
                                        <div 
                                            className={clsx(
                                                "relative w-full h-full transition-transform duration-700 transform-style-3d cursor-pointer",
                                                isFlipped ? "rotate-y-180" : ""
                                            )}
                                            onClick={() => setIsFlipped(!isFlipped)}
                                        >
                                            {/* FRONT */}
                                            <div className="absolute w-full h-full backface-hidden bg-white dark:bg-dark-card rounded-[2.5rem] border border-neutral-200 dark:border-dark-border shadow-medium flex flex-col items-center justify-center p-12 text-center overflow-hidden group-hover:shadow-xl transition-shadow">
                                                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-brand-500 to-transparent opacity-50"></div>
                                                <span className="text-xs font-extrabold text-brand-500 uppercase tracking-[0.2em] mb-8 bg-brand-50 dark:bg-brand-900/20 px-3 py-1 rounded-full">Question</span>
                                                <p className="text-3xl font-bold text-neutral-900 dark:text-white leading-snug">
                                                    {activeSet.flashcards[flashcardIndex].front}
                                                </p>
                                                {studyMode === 'type' && (
                                                     <div className="mt-10 w-full max-w-sm relative z-10" onClick={e => e.stopPropagation()}>
                                                         <input 
                                                            type="text" 
                                                            placeholder="Type answer..."
                                                            value={typeInput}
                                                            onChange={e => setTypeInput(e.target.value)}
                                                            onKeyDown={e => e.key === 'Enter' && checkTypeAnswer()}
                                                            className={clsx(
                                                                "w-full px-6 py-4 rounded-xl border-2 focus:outline-none transition-all text-center font-medium shadow-sm",
                                                                typeResult === 'correct' ? "bg-green-50 border-green-500 text-green-700" :
                                                                typeResult === 'incorrect' ? "bg-red-50 border-red-500 text-red-700" :
                                                                "bg-neutral-50 dark:bg-black border-neutral-200 dark:border-dark-border focus:border-brand-500"
                                                            )}
                                                         />
                                                     </div>
                                                )}
                                                {activeSet.flashcards[flashcardIndex].hint && showHint && (
                                                    <p className="mt-6 text-sm text-brand-500 font-medium italic animate-fade-in bg-brand-50 dark:bg-brand-900/10 px-4 py-2 rounded-lg">💡 Hint: {activeSet.flashcards[flashcardIndex].hint}</p>
                                                )}
                                                <div className="absolute bottom-8 flex gap-4">
                                                     {activeSet.flashcards[flashcardIndex].hint && !showHint && (
                                                         <button 
                                                            onClick={(e) => { e.stopPropagation(); setShowHint(true); }}
                                                            className="text-xs font-bold text-neutral-400 hover:text-brand-600 flex items-center gap-1.5 uppercase tracking-wide transition-colors"
                                                         >
                                                             <Zap size={14} /> Show Hint
                                                         </button>
                                                     )}
                                                </div>
                                            </div>

                                            {/* BACK */}
                                            <div className="absolute w-full h-full backface-hidden bg-neutral-900 dark:bg-black rounded-[2.5rem] border border-neutral-800 dark:border-dark-border shadow-glow flex flex-col items-center justify-center p-12 text-center rotate-y-180">
                                                <span className="text-xs font-extrabold text-brand-400 uppercase tracking-[0.2em] mb-8 bg-white/10 px-3 py-1 rounded-full">Answer</span>
                                                <p className="text-2xl font-bold text-white leading-relaxed">
                                                    {activeSet.flashcards[flashcardIndex].back}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Controls */}
                                    {!isFlipped ? (
                                        <button 
                                            onClick={() => setIsFlipped(true)}
                                            className="px-10 py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold shadow-lg shadow-brand-500/30 dark:shadow-none transition-all hover:scale-105 active:scale-95 text-lg"
                                        >
                                            Show Answer
                                        </button>
                                    ) : (
                                        <div className="grid grid-cols-4 gap-4 w-full max-w-2xl animate-fade-in">
                                            <button onClick={() => handleSRS('again')} className="flex flex-col items-center p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 hover:bg-red-100 transition-all hover:-translate-y-1">
                                                <span className="text-xs font-black uppercase mb-1 tracking-wider">Again</span>
                                                <span className="text-[10px] opacity-70 font-medium">Reset</span>
                                            </button>
                                            <button onClick={() => handleSRS('hard')} className="flex flex-col items-center p-4 rounded-2xl bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/50 hover:bg-orange-100 transition-all hover:-translate-y-1">
                                                <span className="text-xs font-black uppercase mb-1 tracking-wider">Hard</span>
                                                <span className="text-[10px] opacity-70 font-medium">2 days</span>
                                            </button>
                                            <button onClick={() => handleSRS('good')} className="flex flex-col items-center p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 hover:bg-blue-100 transition-all hover:-translate-y-1">
                                                <span className="text-xs font-black uppercase mb-1 tracking-wider">Good</span>
                                                <span className="text-[10px] opacity-70 font-medium">4 days</span>
                                            </button>
                                            <button onClick={() => handleSRS('easy')} className="flex flex-col items-center p-4 rounded-2xl bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/50 hover:bg-green-100 transition-all hover:-translate-y-1">
                                                <span className="text-xs font-black uppercase mb-1 tracking-wider">Easy</span>
                                                <span className="text-[10px] opacity-70 font-medium">7 days</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* DECK EDITOR */}
                            {fcMode === 'edit' && (
                                <div className="space-y-6 max-w-3xl mx-auto">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="font-bold text-xl text-neutral-900 dark:text-white">Deck Cards ({activeSet.flashcards.length})</h3>
                                        <button onClick={handleAddCard} className="text-brand-600 dark:text-brand-400 text-sm font-bold hover:underline flex items-center gap-2">
                                            <Plus size={18} /> Add New Card
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        {activeSet.flashcards.map((card) => (
                                            <div key={card.id} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-neutral-100 dark:border-dark-border shadow-sm flex gap-6 group transition-colors hover:border-brand-200">
                                                <div className="flex-1 space-y-4">
                                                    {editingCardId === card.id ? (
                                                        <>
                                                            <input 
                                                                value={editFront}
                                                                onChange={e => setEditFront(e.target.value)}
                                                                className="w-full p-3 border-2 border-brand-100 rounded-xl bg-white dark:bg-[#1A1A1A] dark:border-dark-border text-sm font-medium focus:border-brand-500 outline-none dark:text-white"
                                                                placeholder="Front (Question)"
                                                                autoFocus
                                                            />
                                                            <textarea 
                                                                value={editBack}
                                                                onChange={e => setEditBack(e.target.value)}
                                                                className="w-full p-3 border-2 border-brand-100 rounded-xl bg-white dark:bg-[#1A1A1A] dark:border-dark-border text-sm font-medium focus:border-brand-500 outline-none resize-none dark:text-white"
                                                                placeholder="Back (Answer)"
                                                                rows={3}
                                                            />
                                                            <div className="flex gap-3">
                                                                <button onClick={saveCardEdit} className="px-4 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 shadow-sm">Save Changes</button>
                                                                <button onClick={() => setEditingCardId(null)} className="px-4 py-2 bg-neutral-100 text-neutral-600 text-xs font-bold rounded-lg hover:bg-neutral-200">Cancel</button>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="flex justify-between items-start border-b border-neutral-100 dark:border-dark-border pb-3">
                                                                <p className="font-bold text-neutral-900 dark:text-white text-base">{card.front}</p>
                                                                <span className={clsx(
                                                                    "text-[10px] uppercase font-black px-2 py-1 rounded-md tracking-wider",
                                                                    card.status === 'new' ? "bg-neutral-100 text-neutral-500" :
                                                                    card.status === 'learning' ? "bg-red-100 text-red-600" :
                                                                    card.status === 'review' ? "bg-orange-100 text-orange-600" :
                                                                    "bg-green-100 text-green-600"
                                                                )}>{card.status}</span>
                                                            </div>
                                                            <p className="text-neutral-600 dark:text-[#BBBBBB] text-sm leading-relaxed">{card.back}</p>
                                                        </>
                                                    )}
                                                </div>
                                                {editingCardId !== card.id && (
                                                    <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity justify-start">
                                                        <button onClick={() => startEditing(card)} className="p-2 text-neutral-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-colors">
                                                            <Edit3 size={18} />
                                                        </button>
                                                        <button onClick={() => removeFlashcardFromSet(activeSet.id, card.id)} className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* EXAM ENGINE TAB */}
                    {activeTab === 'exams' && (
                        <div className="max-w-4xl mx-auto pb-12">
                            {/* EXAM LIST */}
                            {examView === 'list' && (
                                <div className="space-y-8">
                                    <div className="flex justify-between items-center bg-brand-50 dark:bg-brand-900/10 p-6 rounded-[2rem]">
                                        <div>
                                            <h3 className="text-xl font-bold text-brand-900 dark:text-brand-100">Exam History</h3>
                                            <p className="text-sm text-brand-600/70 dark:text-brand-400/70 mt-1">Track your performance over time.</p>
                                        </div>
                                        <button 
                                            onClick={() => setExamView('config')}
                                            className="px-6 py-3 bg-brand-600 text-white rounded-xl text-sm font-bold hover:bg-brand-700 flex items-center gap-2 shadow-lg shadow-brand-500/20"
                                        >
                                            <Plus size={18} /> New Exam
                                        </button>
                                    </div>
                                    
                                    {(activeSet.exams || []).length === 0 ? (
                                        <div className="text-center py-20 border-2 border-dashed border-neutral-200 dark:border-dark-border rounded-[2rem]">
                                            <div className="w-16 h-16 bg-neutral-100 dark:bg-dark-card rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-400">
                                                <GraduationCap size={32} />
                                            </div>
                                            <p className="text-neutral-500 dark:text-[#BBBBBB] font-medium">No exams taken yet.</p>
                                        </div>
                                    ) : (
                                        <div className="grid gap-4">
                                            {activeSet.exams?.slice().reverse().map(exam => (
                                                <div key={exam.id} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-neutral-100 dark:border-dark-border flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                                                    <div>
                                                        <h4 className="font-bold text-neutral-900 dark:text-white text-lg">{exam.title}</h4>
                                                        <p className="text-xs text-neutral-500 dark:text-[#BBBBBB] mt-1 font-medium">
                                                            {exam.dateCreated} • <span className="capitalize">{exam.difficulty}</span> • {exam.questions.length} Qs
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-6">
                                                        {exam.status === 'completed' ? (
                                                            <div className="text-right">
                                                                <div className={clsx("text-3xl font-black", exam.score && exam.score > 80 ? "text-green-500" : exam.score && exam.score > 50 ? "text-amber-500" : "text-red-500")}>{exam.score}%</div>
                                                                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Score</p>
                                                            </div>
                                                        ) : (
                                                            <span className="px-3 py-1.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-lg">In Progress</span>
                                                        )}
                                                        <button 
                                                            onClick={() => { setActiveExamId(exam.id); setExamView(exam.status === 'completed' ? 'results' : 'runner'); }}
                                                            className="p-3 hover:bg-neutral-100 dark:hover:bg-[#222222] rounded-xl text-neutral-400 hover:text-brand-600 transition-colors"
                                                        >
                                                            <ChevronRight size={24} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* EXAM CONFIG */}
                            {examView === 'config' && (
                                <div className="max-w-lg mx-auto animate-slide-up pt-10">
                                    <button onClick={() => setExamView('list')} className="text-neutral-400 hover:text-neutral-600 mb-6 flex items-center gap-2 text-sm font-medium transition-colors"><ArrowLeft size={16}/> Back to History</button>
                                    
                                    <div className="bg-white dark:bg-dark-card p-10 rounded-[2.5rem] border border-neutral-100 dark:border-dark-border shadow-xl">
                                        <div className="mb-8 text-center">
                                            <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                                <Sparkles size={32} />
                                            </div>
                                            <h3 className="text-2xl font-bold text-neutral-900 dark:text-white">Configure Exam</h3>
                                            <p className="text-neutral-500 dark:text-[#BBBBBB] text-sm mt-2">AI will generate a unique test based on your notes.</p>
                                        </div>
                                        
                                        <div className="space-y-8">
                                            <div>
                                                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">Difficulty</label>
                                                <div className="flex gap-3 bg-neutral-50 dark:bg-[#1A1A1A] p-1.5 rounded-xl">
                                                    {['easy', 'medium', 'hard'].map(d => (
                                                        <button 
                                                            key={d}
                                                            onClick={() => setExamConfig(c => ({ ...c, difficulty: d }))}
                                                            className={clsx(
                                                                "flex-1 py-3 rounded-lg text-sm font-bold capitalize transition-all",
                                                                examConfig.difficulty === d 
                                                                    ? "bg-white dark:bg-[#333333] text-brand-600 dark:text-white shadow-sm" 
                                                                    : "text-neutral-500 hover:text-neutral-800 dark:hover:text-white"
                                                            )}
                                                        >
                                                            {d}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="flex justify-between text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">
                                                    <span>Question Count</span>
                                                    <span className="text-brand-600">{examConfig.count}</span>
                                                </label>
                                                <input 
                                                    type="range" min="3" max="20" 
                                                    value={examConfig.count} 
                                                    onChange={(e) => setExamConfig(c => ({...c, count: parseInt(e.target.value)}))}
                                                    className="w-full h-2 bg-neutral-200 dark:bg-[#333333] rounded-lg appearance-none cursor-pointer accent-brand-600"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-3">Included Types</label>
                                                <div className="grid grid-cols-2 gap-3">
                                                    {['mcq', 'true_false', 'fill_blank', 'short_answer'].map(type => (
                                                        <button 
                                                            key={type}
                                                            onClick={() => {
                                                                const types = examConfig.types.includes(type) 
                                                                    ? examConfig.types.filter(t => t !== type)
                                                                    : [...examConfig.types, type];
                                                                if (types.length > 0) setExamConfig(c => ({ ...c, types }));
                                                            }}
                                                            className={clsx(
                                                                "py-3 px-4 rounded-xl text-xs font-bold border text-left flex items-center gap-3 transition-all",
                                                                examConfig.types.includes(type)
                                                                    ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300"
                                                                    : "border-neutral-200 dark:border-dark-border text-neutral-500 hover:border-neutral-300"
                                                            )}
                                                        >
                                                            <div className={clsx("w-5 h-5 rounded border flex items-center justify-center transition-colors", examConfig.types.includes(type) ? "bg-brand-500 border-brand-500" : "border-neutral-300 bg-white")}>
                                                                {examConfig.types.includes(type) && <Check size={12} className="text-white"/>}
                                                            </div>
                                                            {type.replace('_', ' ').toUpperCase()}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            
                                            <button 
                                                onClick={handleCreateExam}
                                                disabled={isGeneratingExam}
                                                className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-xl shadow-brand-500/30 dark:shadow-none flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02]"
                                            >
                                                {isGeneratingExam ? <Loader2 size={22} className="animate-spin" /> : <Sparkles size={22} />}
                                                {isGeneratingExam ? 'Designing Exam...' : 'Start Exam Now'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TEST RUNNER & RESULTS */}
                            {(examView === 'runner' || examView === 'results') && activeExam && (
                                <div className="animate-fade-in flex flex-col md:flex-row gap-8">
                                    {/* ... Keeping existing structure but focusing on visual style updates ... */}
                                    {/* Sidebar Nav */}
                                    <div className="w-full md:w-72 space-y-6">
                                        <div className="bg-white dark:bg-dark-card p-6 rounded-[2rem] border border-neutral-100 dark:border-dark-border shadow-sm flex items-center justify-between">
                                            <div className="flex items-center gap-3 text-brand-600 dark:text-brand-400 font-mono font-bold text-2xl">
                                                <Timer size={24} /> {formatTime(timeElapsed)}
                                            </div>
                                            <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Elapsed</div>
                                        </div>

                                        <div className="bg-white dark:bg-dark-card p-6 rounded-[2rem] border border-neutral-100 dark:border-dark-border shadow-sm">
                                            <h4 className="font-bold text-neutral-900 dark:text-white mb-4 text-sm uppercase tracking-wider">Question Map</h4>
                                            <div className="grid grid-cols-5 gap-3">
                                                {activeExam.questions.map((q, idx) => (
                                                    <button
                                                        key={q.id}
                                                        onClick={() => examView === 'runner' && setCurrentQuestionIndex(idx)}
                                                        disabled={examView === 'results'}
                                                        className={clsx(
                                                            "w-10 h-10 rounded-xl text-sm font-bold flex items-center justify-center relative transition-all",
                                                            currentQuestionIndex === idx && examView === 'runner'
                                                                ? "bg-brand-600 text-white shadow-md shadow-brand-500/30 scale-110 z-10" 
                                                                : examAnswers[q.id] 
                                                                    ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800"
                                                                    : "bg-neutral-100 dark:bg-[#222222] text-neutral-500"
                                                        )}
                                                    >
                                                        {idx + 1}
                                                        {flaggedQuestions.has(q.id) && examView === 'runner' && <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        
                                        {examView === 'runner' && (
                                            <button 
                                                onClick={submitExam}
                                                className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-bold shadow-xl shadow-green-500/20 dark:shadow-none transition-all hover:scale-[1.02]"
                                            >
                                                Submit Exam
                                            </button>
                                        )}
                                        {examView === 'results' && (
                                            <button onClick={() => setExamView('list')} className="w-full py-4 bg-neutral-800 text-white rounded-2xl font-bold hover:bg-neutral-900 transition-all">
                                                Exit Review
                                            </button>
                                        )}
                                    </div>

                                    {/* Question Area */}
                                    <div className="flex-1 bg-white dark:bg-dark-card p-10 rounded-[2.5rem] border border-neutral-100 dark:border-dark-border shadow-soft min-h-[500px] flex flex-col">
                                        
                                        {/* Result Header */}
                                        {examView === 'results' && (
                                            <div className="mb-8 p-6 bg-brand-50 dark:bg-brand-900/20 rounded-3xl border border-brand-100 dark:border-brand-800 text-center animate-slide-up">
                                                <p className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-2">Final Score</p>
                                                <h2 className="text-5xl font-black text-brand-900 dark:text-white mb-2">{activeExam.score}%</h2>
                                                <p className="text-sm text-brand-600/70 dark:text-brand-300">You answered {activeExam.questions.filter((q, i) => {
                                                    const ans = q.userAnswer;
                                                    if(q.type === 'mcq') return ans === q.correctAnswer;
                                                    return String(ans||'').toLowerCase().trim() === String(q.correctAnswer).toLowerCase().trim();
                                                }).length} out of {activeExam.questions.length} correctly.</p>
                                            </div>
                                        )}

                                        {examView === 'runner' && (
                                            <div className="flex justify-between items-start mb-8">
                                                <div className="text-xs font-bold text-brand-500 uppercase tracking-widest bg-brand-50 dark:bg-brand-900/30 px-3 py-1.5 rounded-lg">
                                                    Question {currentQuestionIndex + 1}
                                                </div>
                                                <button 
                                                    onClick={() => toggleFlag(activeExam.questions[currentQuestionIndex].id)}
                                                    className={clsx("flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors border", flaggedQuestions.has(activeExam.questions[currentQuestionIndex].id) ? "bg-red-50 text-red-600 border-red-200" : "text-neutral-400 border-transparent hover:bg-neutral-50")}
                                                >
                                                    <Flag size={14} fill={flaggedQuestions.has(activeExam.questions[currentQuestionIndex].id) ? "currentColor" : "none"} />
                                                    Flag
                                                </button>
                                            </div>
                                        )}

                                        {/* Question Content */}
                                        <div className={clsx("flex-1", examView === 'results' ? "space-y-12" : "")}>
                                            {examView === 'runner' ? (
                                                // SINGLE QUESTION VIEW
                                                <>
                                                    <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-10 leading-relaxed">
                                                        {activeExam.questions[currentQuestionIndex].question}
                                                    </h2>
                                                    <div className="space-y-4">
                                                        {activeExam.questions[currentQuestionIndex].type === 'mcq' && activeExam.questions[currentQuestionIndex].options?.map((opt, idx) => (
                                                            <button 
                                                                key={idx}
                                                                onClick={() => setExamAnswers(prev => ({...prev, [activeExam.questions[currentQuestionIndex].id]: idx}))}
                                                                className={clsx(
                                                                    "w-full text-left p-5 rounded-2xl border-2 mb-3 flex items-center gap-5 transition-all group",
                                                                    examAnswers[activeExam.questions[currentQuestionIndex].id] === idx 
                                                                        ? "bg-brand-50 dark:bg-brand-900/20 border-brand-500 text-brand-900 dark:text-brand-100 shadow-sm" 
                                                                        : "border-neutral-100 dark:border-dark-border hover:border-brand-200 dark:hover:border-brand-800"
                                                                )}
                                                            >
                                                                <div className={clsx("w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors", examAnswers[activeExam.questions[currentQuestionIndex].id] === idx ? "border-brand-500 bg-brand-500" : "border-neutral-300 group-hover:border-brand-300")}>
                                                                    {examAnswers[activeExam.questions[currentQuestionIndex].id] === idx && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                                                                </div>
                                                                <span className="font-medium text-lg dark:text-[#F5F5F5]">{opt}</span>
                                                            </button>
                                                        ))}
                                                        {/* Other inputs similarly styled... */}
                                                        {activeExam.questions[currentQuestionIndex].type === 'true_false' && (
                                                            <div className="grid grid-cols-2 gap-6">
                                                                {['True', 'False'].map(val => (
                                                                    <button 
                                                                        key={val}
                                                                        onClick={() => setExamAnswers(prev => ({...prev, [activeExam.questions[currentQuestionIndex].id]: val.toLowerCase()}))}
                                                                        className={clsx(
                                                                            "p-8 rounded-2xl border-2 text-center font-bold text-xl transition-all",
                                                                            String(examAnswers[activeExam.questions[currentQuestionIndex].id]) === val.toLowerCase()
                                                                                ? "bg-brand-50 dark:bg-brand-900/20 border-brand-500 text-brand-900 dark:text-brand-100" 
                                                                                : "border-neutral-100 dark:border-dark-border hover:border-brand-200"
                                                                        )}
                                                                    >
                                                                        {val}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {(activeExam.questions[currentQuestionIndex].type === 'fill_blank' || activeExam.questions[currentQuestionIndex].type === 'short_answer') && (
                                                            <textarea 
                                                                value={examAnswers[activeExam.questions[currentQuestionIndex].id] as string || ''}
                                                                onChange={(e) => setExamAnswers(prev => ({...prev, [activeExam.questions[currentQuestionIndex].id]: e.target.value}))}
                                                                placeholder="Type your answer here..."
                                                                className="w-full p-6 rounded-2xl border-2 border-neutral-100 dark:border-dark-border bg-neutral-50 dark:bg-[#111111] min-h-[200px] focus:ring-4 focus:ring-brand-100 focus:border-brand-500 outline-none text-lg font-medium transition-all dark:text-white"
                                                            />
                                                        )}
                                                    </div>
                                                </>
                                            ) : (
                                                // REVIEW LIST
                                                activeExam.questions.map((q, idx) => {
                                                    let isCorrect = false;
                                                    const userAns = q.userAnswer;
                                                    if (q.type === 'mcq') isCorrect = userAns === q.correctAnswer;
                                                    else isCorrect = String(userAns || '').toLowerCase().trim() === String(q.correctAnswer).toLowerCase().trim();

                                                    return (
                                                        <div key={q.id} className={clsx("p-8 rounded-3xl border-2 flex gap-6 relative overflow-hidden", isCorrect ? "bg-green-50/30 border-green-100 dark:border-green-900/30" : "bg-red-50/30 border-red-100 dark:border-red-900/30")}>
                                                            <div className={clsx("absolute left-0 top-0 bottom-0 w-1.5", isCorrect ? "bg-green-500" : "bg-red-500")}></div>
                                                            <div className="flex-1">
                                                                <h4 className="font-bold text-neutral-800 dark:text-white text-lg mb-4">
                                                                    <span className="text-neutral-400 mr-3">#{idx + 1}</span>{q.question}
                                                                </h4>
                                                                <div className="grid grid-cols-2 gap-6 text-sm mb-4">
                                                                    <div className="p-4 bg-white dark:bg-[#111111] rounded-xl border border-neutral-100 dark:border-dark-border shadow-sm">
                                                                        <span className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Your Answer</span>
                                                                        <span className={clsx("font-bold text-base", isCorrect ? "text-green-600" : "text-red-600")}>
                                                                            {q.type === 'mcq' ? (q.options ? q.options[Number(userAns)] : userAns) : String(userAns || '-')}
                                                                        </span>
                                                                    </div>
                                                                    {!isCorrect && (
                                                                        <div className="p-4 bg-white dark:bg-[#111111] rounded-xl border border-neutral-100 dark:border-dark-border shadow-sm">
                                                                            <span className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Correct Answer</span>
                                                                            <span className="text-green-600 font-bold text-base">
                                                                                {q.type === 'mcq' ? (q.options ? q.options[Number(q.correctAnswer)] : q.correctAnswer) : String(q.correctAnswer)}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="text-sm text-neutral-600 dark:text-[#BBBBBB] italic bg-neutral-100 dark:bg-[#222222] p-4 rounded-xl">
                                                                    <span className="font-bold text-brand-600 not-italic mr-1">Explanation:</span> {q.explanation}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>

                                        {examView === 'runner' && (
                                            <div className="flex justify-between mt-10 pt-8 border-t border-neutral-100 dark:border-dark-border">
                                                <button 
                                                    onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                                                    disabled={currentQuestionIndex === 0}
                                                    className="px-6 py-3 text-neutral-500 hover:text-neutral-900 dark:text-[#BBBBBB] dark:hover:text-white font-bold disabled:opacity-30 transition-colors"
                                                >
                                                    Previous
                                                </button>
                                                <button 
                                                    onClick={() => setCurrentQuestionIndex(prev => Math.min(activeExam.questions.length - 1, prev + 1))}
                                                    disabled={currentQuestionIndex === activeExam.questions.length - 1}
                                                    className="px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold disabled:opacity-50 disabled:bg-neutral-300 transition-all hover:translate-x-1"
                                                >
                                                    Next Question
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* TUTOR ME TAB */}
                    {activeTab === 'tutor' && (
                        <div className="max-w-4xl mx-auto h-[calc(100vh-280px)] flex flex-col bg-white dark:bg-dark-card rounded-[2.5rem] border border-neutral-100 dark:border-dark-border shadow-soft overflow-hidden animate-fade-in">
                            {/* Chat Header */}
                            <div className="p-6 border-b border-neutral-100 dark:border-dark-border bg-slate-50/50 dark:bg-[#111111] flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
                                        <Bot size={22} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-neutral-900 dark:text-white">AI Tutor</h3>
                                        <p className="text-xs text-neutral-500 dark:text-[#BBBBBB]">Ask me anything about this study set.</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleTutorSend("Summarize the key concepts in bullet points.")}
                                        className="px-3 py-1.5 bg-white dark:bg-[#222222] border border-neutral-200 dark:border-dark-border rounded-lg text-xs font-bold text-neutral-600 dark:text-[#F5F5F5] hover:bg-neutral-50 dark:hover:bg-[#333333] transition-colors"
                                    >
                                        Key Concepts
                                    </button>
                                    <button 
                                        onClick={() => handleTutorSend("Explain this to me like I'm 5 years old.")}
                                        className="px-3 py-1.5 bg-white dark:bg-[#222222] border border-neutral-200 dark:border-dark-border rounded-lg text-xs font-bold text-neutral-600 dark:text-[#F5F5F5] hover:bg-neutral-50 dark:hover:bg-[#333333] transition-colors"
                                    >
                                        Explain Like I'm 5
                                    </button>
                                </div>
                            </div>

                            {/* Chat History */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white dark:bg-dark-card" ref={tutorScrollRef}>
                                {(activeSet.tutorHistory || []).map((msg) => (
                                    <div key={msg.id} className={clsx("flex gap-4 animate-slide-up", msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                                        <div className={clsx(
                                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                            msg.role === 'user' ? "bg-neutral-200 dark:bg-[#333333] text-neutral-600 dark:text-[#BBBBBB]" : "bg-brand-600 text-white"
                                        )}>
                                            {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                        </div>
                                        <div className={clsx(
                                            "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                                            msg.role === 'user' 
                                                ? "bg-neutral-100 dark:bg-[#222222] text-neutral-800 dark:text-white rounded-tr-sm" 
                                                : "bg-brand-50 dark:bg-brand-900/10 border border-brand-100 dark:border-brand-800/30 text-brand-900 dark:text-brand-100 rounded-tl-sm"
                                        )}>
                                            {msg.text.split('\n').map((line, i) => (
                                                <p key={i} className="mb-1 last:mb-0">{line}</p>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                {isTutorTyping && (
                                    <div className="flex gap-4 animate-fade-in">
                                        <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0">
                                            <Bot size={16} />
                                        </div>
                                        <div className="bg-brand-50 dark:bg-brand-900/10 border border-brand-100 dark:border-brand-800/30 p-4 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce"></span>
                                            <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce delay-75"></span>
                                            <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce delay-150"></span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Input Area */}
                            <div className="p-4 border-t border-neutral-100 dark:border-dark-border bg-white dark:bg-dark-card">
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        value={tutorInput}
                                        onChange={(e) => setTutorInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && !isTutorTyping && handleTutorSend()}
                                        placeholder="Ask a question about your notes..."
                                        className="w-full pl-5 pr-14 py-4 rounded-xl bg-neutral-50 dark:bg-[#111111] border border-neutral-200 dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-neutral-800 dark:text-white placeholder-neutral-400 transition-all"
                                    />
                                    <button 
                                        onClick={() => handleTutorSend()}
                                        disabled={!tutorInput.trim() || isTutorTyping}
                                        className="absolute right-2 top-2 p-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg shadow-md shadow-brand-500/20 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        );
    }

    return null;
};

export default StudyEngine;