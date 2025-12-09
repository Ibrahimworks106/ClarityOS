// Phase 1: Concept extractor stub
// Returns mock concepts and a short summary. Persists mock embeddings into the in-memory vector store
// and records concept nodes in a lightweight graph builder. Replace with real NLP/embedding pipeline later.

import { embedText, upsertVector } from './vectorStore';
import { addConcept, linkConceptToDoc } from './graphBuilder';

export type DocumentInput = { id: string; text: string };

export async function analyzeDocuments(docs: DocumentInput[]) {
  // Simulate async work
  await new Promise(resolve => setTimeout(resolve, 400));

  // Mocked concepts detected (Phase 1)
  const mockConcepts = [
    { concept: 'Spaced Repetition', score: 0.92 },
    { concept: 'Active Recall', score: 0.87 },
    { concept: 'Concept Mapping', score: 0.78 },
    { concept: 'Forgetting Curve', score: 0.71 }
  ];

  // Persist doc vectors
  for (const d of docs) {
    try {
      const docVec = embedText(d.text || d.id);
      await upsertVector(`doc:${d.id}`, docVec, { type: 'document', id: d.id });
    } catch (e) {
      // ignore
    }
  }

  // Persist concept vectors and graph links
  for (const c of mockConcepts) {
    const vec = embedText(c.concept);
    await upsertVector(`concept:${c.concept.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}`, vec, { label: c.concept, score: c.score, type: 'concept' });

    // Naive linking: if a doc contains a concept token, link it; otherwise link to first doc as sample
    if (docs.length > 0) {
      let linked = false;
      for (const d of docs) {
        if ((d.text || '').toLowerCase().includes(c.concept.split(' ')[0].toLowerCase())) {
          linkConceptToDoc(c.concept, d.id);
          linked = true;
        }
      }
      if (!linked) linkConceptToDoc(c.concept, docs[0].id);
    }
  }

  const mockSummary = 'Found core study principles (spaced repetition, active recall) and several topic clusters. Concepts were stored in the in-memory graph and vector store.';

  return {
    concepts: mockConcepts,
    summary: mockSummary,
    meta: {
      scannedDocuments: docs.length,
      timestamp: new Date().toISOString()
    }
  };
}
