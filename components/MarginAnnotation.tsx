import React, { useState } from 'react';
import { Annotation } from '../types';
import { X, ChevronDown, ChevronUp, Pin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';

interface MarginAnnotationProps {
    annotation: Annotation;
}

const MarginAnnotation: React.FC<MarginAnnotationProps> = ({ annotation }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const { removeAnnotation } = useStore();

    return (
        <div className="absolute left-2 top-0 z-10 group">
            {/* Pin Icon (Collapsed State) */}
            {!isExpanded && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => setIsExpanded(true)}
                    className="w-8 h-8 bg-brand-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                >
                    <Pin size={14} />
                </motion.button>
            )}

            {/* Expanded Bubble */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, x: -20, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -20, scale: 0.9 }}
                        className="absolute left-0 top-0 w-64 bg-white dark:bg-[#1A1A1A] rounded-xl shadow-xl border border-neutral-200 dark:border-[#333] overflow-hidden"
                    >
                        <div className="p-3 bg-brand-50 dark:bg-brand-900/20 border-b border-brand-100 dark:border-brand-800/30 flex justify-between items-start">
                            <div className="flex items-center gap-2">
                                <Pin size={12} className="text-brand-600 dark:text-brand-400" />
                                <span className="text-xs font-bold text-brand-800 dark:text-brand-300">AI Insight</span>
                            </div>
                            <div className="flex gap-1">
                                <button onClick={() => setIsExpanded(false)} className="p-1 hover:bg-black/5 rounded">
                                    <ChevronUp size={14} className="text-neutral-500" />
                                </button>
                                <button onClick={() => removeAnnotation(annotation.id)} className="p-1 hover:bg-red-50 text-neutral-400 hover:text-red-500 rounded">
                                    <X size={14} />
                                </button>
                            </div>
                        </div>
                        <div className="p-4">
                            <p className="text-xs text-neutral-400 mb-2 border-l-2 border-neutral-200 pl-2 italic line-clamp-2">
                                "{annotation.textExcerpt}"
                            </p>
                            <p className="text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed">
                                {annotation.aiAnswer}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MarginAnnotation;
