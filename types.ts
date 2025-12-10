
export enum ItemType {
  FILE = 'FILE',
  EMAIL = 'EMAIL',
  NOTE = 'NOTE',
  SCREENSHOT = 'SCREENSHOT',
}

export interface DigitalItem {
  id: string;
  title: string;
  type: ItemType;
  date: string; // ISO date string preferred for sorting
  size?: string; // For files
  content?: string; // For semantic search context
  tags: string[];
  isClutter: boolean;
  folder?: string;
  summary?: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface ClarityStats {
  score: number;
  filesCleaned: number;
  emailsSummarized: number;
  storageSaved: string;
}

export interface Collection {
  id: string;
  name: string;
  icon: string;
  itemCount: number;
  color: string;
  filter: (item: DigitalItem) => boolean;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface IntegrationAccount {
  isConnected: boolean;
  email?: string;
  name?: string;
  avatar?: string;
  connectedAt?: string;
  lastSync?: string;
  scopes?: string[]; // e.g., 'drive.readonly', 'calendar.events'
  config?: {
    importFolders?: string[]; // IDs of selected folders
    importRepos?: string[]; // IDs of selected repos
    importCalendars?: string[]; // IDs of selected calendars
  };
}

export interface AppSettings {
  account: {
    name: string;
    email: string;
    twoFactor: boolean;
    rememberMe: boolean;
  };
  appearance: {
    theme: 'light' | 'dark' | 'auto';
    accentColor: string;
    uiDensity: 'compact' | 'comfortable';
    fontSize: number;
  };
  notifications: {
    emailDigest: boolean;
    pushEnabled: boolean;
    focusModeAlerts: boolean;
    soundEnabled: boolean;
  };
  privacy: {
    allowAiHistory: boolean;
    allowThirdParty: boolean;
    limitMemory: boolean;
  };
  ai: {
    mode: 'detailed' | 'balanced' | 'minimalist';
    tone: number; // 0-100
    creativity: number; // 0-100
    autoTasks: boolean;
  };
  integrations: {
    google: IntegrationAccount;
    github: IntegrationAccount;
    notion: IntegrationAccount;
    slack: IntegrationAccount;
  };
  workflow: {
    defaultTaskDuration: number;
    focusSessionDuration: number;
  }
}

// --- STUDY ENGINE TYPES ---

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  status: 'new' | 'learning' | 'review' | 'mastered';
  // Spaced Repetition Stats
  interval?: number; // Days until next review
  easeFactor?: number; // Multiplier
  dueDate?: string; // ISO date
}

export type QuestionType = 'mcq' | 'true_false' | 'fill_blank' | 'short_answer';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // For MCQ
  correctAnswer: string | number; // index for MCQ, 'true'/'false' string for TF, string for text
  explanation: string;
  userAnswer?: string | number;
  isFlagged?: boolean;
}

export interface Exam {
  id: string;
  title: string;
  dateCreated: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: QuizQuestion[];
  score?: number;
  timeSpent: number; // seconds
  status: 'in_progress' | 'completed';
}

export interface StudyNote {
  id: string;
  title: string;
  content: string; // Markdown supported
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isSystem?: boolean; // For "Thinking..." or system events
}

export interface StudySet {
  id: string;
  title: string;
  sourceId?: string; // Links to a DigitalItem ID
  dateCreated: string;
  notes: StudyNote[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[]; // Legacy simple quiz
  exams: Exam[]; // New Advanced Exams
  tutorHistory: ChatMessage[]; // Tutor Me Chat History
  progress: number; // 0-100 percentage
  lastStudied?: string;
}

// --- SMART NOTES TYPES ---

// ADAPTIVE-NOTE: Represents a user's performance on a topic
export interface TopicPerformance {
  masteryScore: number; // 0.0 (weak) to 1.0 (mastered)
  lastReviewed: string;
}

// ADAPTIVE-NOTE: A single block of content within a note
// ⚠️ SECURITY: NoteBlock.content contains UNTRUSTED HTML that must be sanitized before rendering.
// All rendering paths MUST use the sanitizeHtml helper from services/sanitizationService.ts
// to prevent XSS attacks. Never use dangerouslySetInnerHTML or innerHTML directly with this field.
export interface NoteBlock {
  id: string;
  topicId: string; // Connects this block to a concept
  type: 'heading' | 'paragraph' | 'list' | 'ai-generated-example';
  content: string; // ⚠️ UNTRUSTED HTML: MUST be sanitized with sanitizeHtml() before rendering to DOM
  summary?: string; // Optional summary for mastered blocks
  performance?: TopicPerformance; // Performance data injected at runtime
}

export interface SmartNote {
  id: string;
  title: string;
  blocks: NoteBlock[]; // Notes are now composed of blocks
  tags: string[];
  lastEdited: string;
  isPinned: boolean;
  sourceItemId?: string; // If generated from a file
  lastAdapted?: string; // To track when the system last modified it
}

// --- PINPOINT LEARNING TYPES ---

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Annotation {
  id: string;
  docId: string;
  page: number;
  quoteBoundingBox: BoundingBox;
  textExcerpt: string;
  aiAnswer: string;
  createdAt: string; // ISO string
  color?: 'yellow' | 'blue' | 'green' | 'red';
}