import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DigitalItem, ClarityStats, Notification, AppSettings, StudySet, SmartNote, Flashcard, Exam, IntegrationAccount, ChatMessage, Annotation, BoundingBox } from '../types';
import { MOCK_ITEMS } from '../constants';
import { authService } from '../services/authService';

interface AppState {
  isAuthenticated: boolean;
  isOnboarded: boolean;
  login: (userData: { name: string, email: string }, provider?: 'google' | 'github') => void;
  logout: () => void;
  completeOnboarding: () => void;

  activeTab: string;
  setActiveTab: (tab: string) => void;

  items: DigitalItem[];
  setItems: (items: DigitalItem[]) => void;
  addItem: (item: DigitalItem) => void;
  removeItem: (id: string) => void;

  studySets: StudySet[];
  addStudySet: (set: StudySet) => void;
  updateStudySet: (id: string, updates: Partial<StudySet>) => void;
  removeStudySet: (id: string) => void;

  // Flashcard Actions
  addFlashcardToSet: (setId: string, card: Flashcard) => void;
  updateFlashcardInSet: (setId: string, cardId: string, updates: Partial<Flashcard>) => void;
  removeFlashcardFromSet: (setId: string, cardId: string) => void;

  // Exam Actions
  addExamToSet: (setId: string, exam: Exam) => void;
  updateExamInSet: (setId: string, examId: string, updates: Partial<Exam>) => void;

  // Tutor Actions
  addTutorMessage: (setId: string, message: ChatMessage) => void;

  smartNotes: SmartNote[];
  addSmartNote: (note: SmartNote) => void;
  updateSmartNote: (id: string, updates: Partial<SmartNote>) => void;
  removeSmartNote: (id: string) => void;

  // PinPoint Annotations
  annotations: Annotation[];
  addAnnotation: (annotation: Annotation) => void;
  removeAnnotation: (id: string) => void;

  currentSelection: { text: string, box: BoundingBox, page: number, docId: string } | null;
  setCurrentSelection: (selection: { text: string, box: BoundingBox, page: number, docId: string } | null) => void;

  stats: ClarityStats;
  updateStats: (updates: Partial<ClarityStats>) => void;

  notifications: Notification[];
  addNotification: (type: 'success' | 'error' | 'info', message: string) => void;
  removeNotification: (id: string) => void;

  aiSummary: string;
  setAiSummary: (summary: string) => void;

  settings: AppSettings;
  updateSettings: (category: keyof AppSettings, updates: Partial<any>) => void;
  connectIntegration: (provider: keyof AppSettings['integrations'], data: Partial<IntegrationAccount>) => void;
}

const DEFAULT_INTEGRATION: IntegrationAccount = { isConnected: false };

const DEFAULT_SETTINGS: AppSettings = {
  account: { name: '', email: '', twoFactor: false, rememberMe: false },
  appearance: { theme: 'light', accentColor: '#6366f1', uiDensity: 'comfortable', fontSize: 14 },
  notifications: { emailDigest: true, pushEnabled: false, focusModeAlerts: true, soundEnabled: false },
  privacy: { allowAiHistory: true, allowThirdParty: false, limitMemory: false },
  ai: { mode: 'balanced', tone: 50, creativity: 50, autoTasks: true },
  integrations: {
    google: { ...DEFAULT_INTEGRATION },
    github: { ...DEFAULT_INTEGRATION },
    notion: { ...DEFAULT_INTEGRATION },
    slack: { ...DEFAULT_INTEGRATION }
  },
  workflow: { defaultTaskDuration: 30, focusSessionDuration: 25 }
};

const DEFAULT_NOTE: SmartNote = {
  id: 'welcome-note',
  title: 'Welcome to Clarity Notes',
  content: '<h1>Welcome to your new workspace</h1><p>This is a <b>smart note</b>. You can use AI to rewrite sections, generate definitions, or structure your thoughts.</p><ul><li>Select text to see AI options</li><li>Type casually, then let AI polish it</li></ul>',
  tags: ['welcome', 'guide'],
  lastEdited: new Date().toISOString(),
  isPinned: true
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      isOnboarded: false,

      login: (userData, provider) => {
        const isGoogle = provider === 'google';
        const isGithub = provider === 'github';

        set((state) => {
          // Auto connect if logging in via provider
          const newIntegrations = { ...state.settings.integrations };
          if (isGoogle) {
            newIntegrations.google = {
              isConnected: true,
              email: userData.email,
              name: userData.name,
              connectedAt: new Date().toISOString(),
              scopes: ['profile', 'email']
            };
          }
          if (isGithub) {
            newIntegrations.github = {
              isConnected: true,
              email: userData.email,
              name: userData.name,
              connectedAt: new Date().toISOString(),
              scopes: ['read:user']
            };
          }

          return {
            isAuthenticated: true,
            items: state.items.length > 0 ? state.items : [],
            settings: {
              ...state.settings,
              account: {
                ...state.settings.account,
                name: userData.name,
                email: userData.email,
              },
              integrations: newIntegrations
            }
          };
        });
      },

      logout: () => {
        authService.logout();
        set({ isAuthenticated: false, isOnboarded: false, activeTab: 'dashboard' });
      },

      completeOnboarding: () => set({ isOnboarded: true }),

      activeTab: 'guide',
      setActiveTab: (tab) => set({ activeTab: tab }),

      items: MOCK_ITEMS,
      setItems: (items) => set({ items }),
      addItem: (item) => set((state) => {
        const newItems = [item, ...state.items];
        const score = Math.min(100, Math.floor(newItems.length * 5));
        return {
          items: newItems,
          stats: { ...state.stats, score }
        };
      }),
      removeItem: (id) => set((state) => ({ items: state.items.filter(i => i.id !== id) })),

      studySets: [],
      addStudySet: (studySet) => set((state) => ({ studySets: [studySet, ...state.studySets] })),
      updateStudySet: (id, updates) => set((state) => ({
        studySets: state.studySets.map(s => s.id === id ? { ...s, ...updates } : s)
      })),
      removeStudySet: (id) => set((state) => ({
        studySets: state.studySets.filter(s => s.id !== id)
      })),

      // Flashcard Actions
      addFlashcardToSet: (setId, card) => set((state) => ({
        studySets: state.studySets.map(s => s.id === setId ? { ...s, flashcards: [...s.flashcards, card] } : s)
      })),
      updateFlashcardInSet: (setId, cardId, updates) => set((state) => ({
        studySets: state.studySets.map(s => s.id === setId ? {
          ...s,
          flashcards: s.flashcards.map(c => c.id === cardId ? { ...c, ...updates } : c)
        } : s)
      })),
      removeFlashcardFromSet: (setId, cardId) => set((state) => ({
        studySets: state.studySets.map(s => s.id === setId ? {
          ...s,
          flashcards: s.flashcards.filter(c => c.id !== cardId)
        } : s)
      })),

      // Exam Actions
      addExamToSet: (setId, exam) => set((state) => ({
        studySets: state.studySets.map(s => s.id === setId ? {
          ...s,
          exams: [...(s.exams || []), exam]
        } : s)
      })),
      updateExamInSet: (setId, examId, updates) => set((state) => ({
        studySets: state.studySets.map(s => s.id === setId ? {
          ...s,
          exams: (s.exams || []).map(e => e.id === examId ? { ...e, ...updates } : e)
        } : s)
      })),

      // Tutor Actions
      addTutorMessage: (setId, message) => set((state) => ({
        studySets: state.studySets.map(s => s.id === setId ? {
          ...s,
          tutorHistory: [...(s.tutorHistory || []), message]
        } : s)
      })),

      smartNotes: [DEFAULT_NOTE],
      addSmartNote: (note) => set((state) => ({ smartNotes: [note, ...state.smartNotes] })),
      updateSmartNote: (id, updates) => set((state) => ({
        smartNotes: state.smartNotes.map(n => n.id === id ? { ...n, ...updates, lastEdited: new Date().toISOString() } : n)
      })),
      removeSmartNote: (id) => set((state) => ({
        smartNotes: state.smartNotes.filter(n => n.id !== id)
      })),

      annotations: [],
      addAnnotation: (annotation) => set((state) => ({ annotations: [...state.annotations, annotation] })),
      removeAnnotation: (id) => set((state) => ({ annotations: state.annotations.filter(a => a.id !== id) })),

      currentSelection: null,
      setCurrentSelection: (selection) => set({ currentSelection: selection }),

      stats: {
        score: 0,
        filesCleaned: 0,
        emailsSummarized: 0,
        storageSaved: '0 MB'
      },
      updateStats: (updates) => set((state) => ({ stats: { ...state.stats, ...updates } })),

      notifications: [],
      addNotification: (type, message) => {
        const id = Math.random().toString(36).substring(7);
        set((state) => ({ notifications: [...state.notifications, { id, type, message }] }));
        setTimeout(() => {
          set((state) => ({ notifications: state.notifications.filter(n => n.id !== id) }));
        }, 4000);
      },
      removeNotification: (id) => set((state) => ({ notifications: state.notifications.filter(n => n.id !== id) })),

      aiSummary: '',
      setAiSummary: (summary) => set({ aiSummary: summary }),

      settings: DEFAULT_SETTINGS,
      updateSettings: (category, updates) => set((state) => ({
        settings: {
          ...state.settings,
          [category]: { ...state.settings[category], ...updates }
        }
      })),

      connectIntegration: (provider, data) => set((state) => ({
        settings: {
          ...state.settings,
          integrations: {
            ...state.settings.integrations,
            [provider]: {
              ...state.settings.integrations[provider],
              ...data,
              isConnected: true,
              connectedAt: new Date().toISOString()
            }
          }
        }
      }))
    }),
    {
      name: 'clarity-os-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        isOnboarded: state.isOnboarded,
        items: state.items,
        stats: state.stats,
        settings: state.settings,
        activeTab: state.activeTab,
        studySets: state.studySets,
        smartNotes: state.smartNotes,
        annotations: state.annotations,
        aiSummary: state.aiSummary
      }),
    }
  )
);