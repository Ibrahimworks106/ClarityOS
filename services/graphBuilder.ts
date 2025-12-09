// Lightweight knowledge graph builder for Phase 1.
// Stores concept nodes and links to documents.

interface GraphNode {
  id: string;
  label: string;
  weight: number;
  docs: Set<string>;
}

const nodes = new Map<string, GraphNode>();
const edges = new Set<string>(); // 'src->dst' string keys

function slugify(label: string) {
  return label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function addConcept(label: string, weight = 1) {
  const id = `concept:${slugify(label)}`;
  const existing = nodes.get(id);
  if (existing) {
    existing.weight += weight;
    return existing;
  }
  const node: GraphNode = { id, label, weight, docs: new Set() };
  nodes.set(id, node);
  return node;
}

export function linkConceptToDoc(conceptLabel: string, docId: string) {
  const node = addConcept(conceptLabel);
  node.docs.add(docId);
  const edgeKey = `${node.id}->doc:${docId}`;
  edges.add(edgeKey);
  return true;
}

export function getConcepts() {
  return Array.from(nodes.values()).map(n => ({ id: n.id, label: n.label, weight: n.weight, docs: Array.from(n.docs) }));
}

export function findConceptByLabel(label: string) {
  const id = `concept:${slugify(label)}`;
  return nodes.get(id) || null;
}

export function clearGraph() {
  nodes.clear();
  edges.clear();
}
