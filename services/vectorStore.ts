// Simple in-memory vector store for Phase 1.
// Provides upsert/query/get operations with cosine similarity.

export type Vector = number[];

interface VectorEntry {
  id: string;
  vector: Vector;
  metadata?: Record<string, any>;
}

const store = new Map<string, VectorEntry>();

function dot(a: Vector, b: Vector) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += (a[i] || 0) * (b[i] || 0);
  return s;
}

function norm(a: Vector) {
  return Math.sqrt(dot(a, a));
}

function cosine(a: Vector, b: Vector) {
  const na = norm(a);
  const nb = norm(b);
  if (na === 0 || nb === 0) return 0;
  return dot(a, b) / (na * nb);
}

// Deterministic lightweight embedder: turns text into a fixed-length vector.
export function embedText(text: string, dim = 128): Vector {
  const vec = new Array<number>(dim).fill(0);
  if (!text) return vec;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    vec[i % dim] += (ch % 97) + 1; // simple distribution
  }
  // normalize
  const n = norm(vec) || 1;
  return vec.map(v => v / n);
}

export async function upsertVector(id: string, vector: Vector, metadata?: Record<string, any>) {
  store.set(id, { id, vector, metadata });
  return { id, vector, metadata } as VectorEntry;
}

export async function getVector(id: string) {
  return store.get(id) || null;
}

export async function queryVector(queryVec: Vector, topK = 5) {
  const results: Array<{ id: string; score: number; metadata?: any }> = [];
  for (const [id, entry] of store.entries()) {
    const score = cosine(queryVec, entry.vector);
    results.push({ id, score, metadata: entry.metadata });
  }
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
}

export async function getAllVectors() {
  return Array.from(store.values());
}

export async function clearStore() {
  store.clear();
}
