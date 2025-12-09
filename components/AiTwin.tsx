import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, X, Sparkles, User, Pin } from 'lucide-react';
import { useStore } from '../store/useStore';
import { chatWithTwin } from '../services/geminiService';
import { clsx } from 'clsx';

const AiTwin: React.FC = () => {
    const { items, settings, currentSelection, addAnnotation, addNotification } = useStore();
    const [isOpen, setIsOpen] = useState(true);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string, context?: any }[]>([
        { role: 'ai', text: `Hello ${settings.account.name.split(' ')[0]}. I'm your Digital Twin. I can help you find files, summarize emails, or clean up clutter.` }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        const context = currentSelection; // Capture current selection when sending
        setMessages(prev => [...prev, { role: 'user', text: userMsg, context }]);
        setInput('');
        setIsTyping(true);

        try {
            const response = await chatWithTwin(userMsg, items);
            setMessages(prev => [...prev, { role: 'ai', text: response, context }]); // Pass context to AI response too for pinning
        } catch (e) {
            setMessages(prev => [...prev, { role: 'ai', text: "I encountered an error connecting to my core." }]);
        } finally {
            setIsTyping(false);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-r from-neon-pink to-neon-purple rounded-full shadow-neon flex items-center justify-center text-white hover:scale-105 transition-all z-50 group hover:rotate-3"
            >
                <Bot size={28} />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white dark:border-black"></span>
            </button>
        );
    }

    return (
        <div className="w-[360px] h-screen bg-white dark:bg-[#050505] border-l border-neutral-200 dark:border-dark-border flex flex-col sticky top-0 right-0 shadow-2xl z-40 transition-all duration-300">

            {/* Header - Glassmorphic feel */}
            <div className="p-5 border-b border-neutral-100 dark:border-dark-border flex justify-between items-center bg-white/80 dark:bg-black/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
                            <Bot size={22} />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white dark:border-black rounded-full"></div>
                    </div>
                    <div>
                        <h3 className="font-bold text-neutral-800 dark:text-white text-sm">Digital Twin</h3>
                        <p className="text-[10px] text-neutral-500 dark:text-[#888888] font-medium tracking-wide uppercase">Online • v2.5</p>
                    </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:bg-[#222222] dark:hover:text-white p-2 rounded-full transition-colors">
                    <X size={18} />
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-neutral-50/50 dark:bg-black" ref={scrollRef}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={clsx("flex gap-3 animate-slide-up", msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                        {/* Avatar */}
                        <div className={clsx(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                            msg.role === 'user'
                                ? "bg-white dark:bg-[#222222] border-neutral-200 dark:border-dark-border text-neutral-600 dark:text-[#BBBBBB]"
                                : "bg-brand-100 dark:bg-brand-900/20 border-brand-200 dark:border-brand-800/50 text-brand-600 dark:text-brand-400"
                        )}>
                            {msg.role === 'user' ? <User size={14} /> : <Sparkles size={14} />}
                        </div>

                        {/* Bubble */}
                        <div className={clsx(
                            "max-w-[80%] p-4 text-sm leading-relaxed shadow-sm",
                            msg.role === 'user'
                                ? "bg-brand-600 dark:bg-gradient-to-r dark:from-neon-pink dark:to-neon-purple text-white rounded-2xl rounded-tr-sm"
                                : "bg-white dark:bg-dark-card text-neutral-700 dark:text-[#F5F5F5] border border-neutral-100 dark:border-dark-border rounded-2xl rounded-tl-sm"
                        )}>
                            {msg.text}
                            {msg.role === 'ai' && msg.context && (
                                <button
                                    onClick={() => {
                                        addAnnotation({
                                            id: Math.random().toString(36).substring(7),
                                            docId: msg.context.docId,
                                            page: msg.context.page,
                                            quoteBoundingBox: msg.context.box,
                                            textExcerpt: msg.context.text,
                                            aiAnswer: msg.text,
                                            createdAt: new Date().toISOString()
                                        });
                                        addNotification('success', 'Insight pinned to document');
                                    }}
                                    className="mt-3 flex items-center gap-2 text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/30 px-3 py-1.5 rounded-lg hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors w-fit"
                                >
                                    <Pin size={12} />
                                    Annotate Source
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex gap-3 animate-fade-in">
                        <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800/50 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                            <Sparkles size={14} />
                        </div>
                        <div className="bg-white dark:bg-dark-card p-4 rounded-2xl rounded-tl-sm border border-neutral-100 dark:border-dark-border shadow-sm flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-neutral-400 dark:bg-[#666666] rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-neutral-400 dark:bg-[#666666] rounded-full animate-bounce delay-75"></span>
                            <span className="w-1.5 h-1.5 bg-neutral-400 dark:bg-[#666666] rounded-full animate-bounce delay-150"></span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-5 border-t border-neutral-100 dark:border-dark-border bg-white dark:bg-black">
                <div className="relative group">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask anything..."
                        className="w-full pl-5 pr-12 py-4 rounded-2xl bg-neutral-50 dark:bg-[#111111] border border-neutral-200 dark:border-[#333333] focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm text-neutral-700 dark:text-white transition-all shadow-inner dark:shadow-none placeholder-neutral-400 dark:placeholder-[#666666]"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="absolute right-2 top-2 p-2 bg-brand-600 dark:bg-white text-white dark:text-black rounded-xl hover:bg-brand-700 dark:hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-brand-500/20 dark:shadow-none active:scale-95"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AiTwin;