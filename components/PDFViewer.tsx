import React, { useState, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { useStore } from '../store/useStore'; // Corrected path
import { AnnotationLayer } from './AnnotationLayer';
import { BoundingBox } from '../types';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

interface PDFViewerProps {
    url: string;
    docId: string;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ url, docId }) => {
    const { setCurrentSelection } = useStore();
    const [numPages, setNumPages] = useState<number>(0);
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [scale, setScale] = useState<number>(1.0);
    const containerRef = useRef<HTMLDivElement>(null);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    const handleMouseUp = () => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;

        const range = selection.getRangeAt(0);
        const text = selection.toString();

        // Calculate relative coordinates
        if (containerRef.current) {
            const pageRect = containerRef.current.querySelector('.react-pdf__Page')?.getBoundingClientRect();

            if (pageRect) {
                const rect = range.getBoundingClientRect();

                const box: BoundingBox = {
                    x: (rect.left - pageRect.left) / scale,
                    y: (rect.top - pageRect.top) / scale,
                    width: rect.width / scale,
                    height: rect.height / scale
                };

                setCurrentSelection({ text, box, page: pageNumber, docId });
            }
        }
    };

    return (
        <div className="flex flex-col h-full bg-neutral-100 dark:bg-[#111] overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-4 bg-white dark:bg-[#1A1A1A] border-b border-neutral-200 dark:border-[#333]">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                        disabled={pageNumber <= 1}
                        className="px-3 py-1 bg-neutral-100 dark:bg-[#333] rounded disabled:opacity-50"
                    >
                        Prev
                    </button>
                    <span className="text-sm dark:text-white">
                        Page {pageNumber} of {numPages}
                    </span>
                    <button
                        onClick={() => setPageNumber(p => Math.min(numPages, p + 1))}
                        disabled={pageNumber >= numPages}
                        className="px-3 py-1 bg-neutral-100 dark:bg-[#333] rounded disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} className="px-2 bg-neutral-100 dark:bg-[#333] rounded">-</button>
                    <span className="text-sm w-12 text-center dark:text-white">{Math.round(scale * 100)}%</span>
                    <button onClick={() => setScale(s => Math.min(2.0, s + 0.1))} className="px-2 bg-neutral-100 dark:bg-[#333] rounded">+</button>
                </div>
            </div>

            {/* PDF Container */}
            <div
                className="flex-1 overflow-auto p-8 flex justify-center relative"
                ref={containerRef}
                onMouseUp={handleMouseUp}
            >
                <Document
                    file={url}
                    onLoadSuccess={onDocumentLoadSuccess}
                    className="shadow-lg"
                >
                    <div className="relative">
                        <Page
                            pageNumber={pageNumber}
                            scale={scale}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                        />
                        <AnnotationLayer
                            docId={docId}
                            page={pageNumber}
                            scale={scale}
                        />
                    </div>
                </Document>
            </div>
        </div>
    );
};

export default PDFViewer;
