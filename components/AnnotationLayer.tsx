import React from 'react';
import { useStore } from '../store/useStore';
import MarginAnnotation from './MarginAnnotation';

interface AnnotationLayerProps {
    docId: string;
    page: number;
    scale: number;
}

export const AnnotationLayer: React.FC<AnnotationLayerProps> = ({ docId, page, scale }) => {
    const { annotations } = useStore();

    const pageAnnotations = annotations.filter(
        a => a.docId === docId && a.page === page
    );

    return (
        <div className="absolute inset-0 pointer-events-none">
            {pageAnnotations.map(annotation => (
                <React.Fragment key={annotation.id}>
                    {/* Highlight Box */}
                    <div
                        className="absolute bg-yellow-300/30 border-b-2 border-yellow-400 mix-blend-multiply dark:mix-blend-screen"
                        style={{
                            left: annotation.quoteBoundingBox.x * scale,
                            top: annotation.quoteBoundingBox.y * scale,
                            width: annotation.quoteBoundingBox.width * scale,
                            height: annotation.quoteBoundingBox.height * scale,
                        }}
                    />

                    {/* Margin Annotation Anchor */}
                    <div
                        className="absolute pointer-events-auto"
                        style={{
                            left: (annotation.quoteBoundingBox.x + annotation.quoteBoundingBox.width) * scale,
                            top: annotation.quoteBoundingBox.y * scale,
                        }}
                    >
                        <MarginAnnotation annotation={annotation} />
                    </div>
                </React.Fragment>
            ))}
        </div>
    );
};
