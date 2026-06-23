import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings, AppView, Note, ThemeMode } from '../types';
import { createEmptyNote } from '../utils/noteUtils';
import { DEFAULT_MODEL } from '../lib/ai';

interface NoteState {
  // --- Kalıcı (persist edilir) ---
  notes: Note[];
  settings: AppSettings;

  // --- Geçici (persist edilmez) ---
  selectedNoteId: string | null;
  searchQuery: string;
  activeTagFilter: string | null;
  currentView: AppView;
  isAIModalOpen: boolean;
  isSettingsModalOpen: boolean;

  // --- Eylemler ---
  createNote: () => string;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string | null) => void;
  toggleLink: (sourceId: string, targetId: string) => void;

  setSearchQuery: (q: string) => void;
  setActiveTagFilter: (tag: string | null) => void;
  setView: (view: AppView) => void;

  setTheme: (theme: ThemeMode) => void;
  setApiKey: (key: string) => void;
  setModel: (model: string) => void;
  clearAllNotes: () => void;

  openAIModal: () => void;
  closeAIModal: () => void;
  openSettings: () => void;
  closeSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  apiKey: '',
  model: DEFAULT_MODEL,
};

export const useNoteStore = create<NoteState>()(
  persist(
    (set) => ({
      notes: [],
      settings: DEFAULT_SETTINGS,

      selectedNoteId: null,
      searchQuery: '',
      activeTagFilter: null,
      currentView: 'editor',
      isAIModalOpen: false,
      isSettingsModalOpen: false,

      createNote: () => {
        const note = createEmptyNote();
        set((state) => ({
          notes: [note, ...state.notes],
          selectedNoteId: note.id,
          currentView: 'editor',
        }));
        return note.id;
      },

      updateNote: (id, patch) =>
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id
              ? { ...n, ...patch, updatedAt: new Date().toISOString() }
              : n,
          ),
        })),

      deleteNote: (id) =>
        set((state) => {
          const notes = state.notes
            // notu sil
            .filter((n) => n.id !== id)
            // diğer notların bu nota olan bağlantılarını da temizle
            .map((n) =>
              n.links.includes(id)
                ? { ...n, links: n.links.filter((l) => l !== id) }
                : n,
            );
          return {
            notes,
            selectedNoteId:
              state.selectedNoteId === id
                ? (notes[0]?.id ?? null)
                : state.selectedNoteId,
          };
        }),

      selectNote: (id) => set({ selectedNoteId: id, currentView: 'editor' }),

      toggleLink: (sourceId, targetId) =>
        set((state) => ({
          notes: state.notes.map((n) => {
            if (n.id !== sourceId) return n;
            const linked = n.links.includes(targetId);
            return {
              ...n,
              links: linked
                ? n.links.filter((l) => l !== targetId)
                : [...n.links, targetId],
              updatedAt: new Date().toISOString(),
            };
          }),
        })),

      setSearchQuery: (q) => set({ searchQuery: q }),
      setActiveTagFilter: (tag) => set({ activeTagFilter: tag }),
      setView: (view) => set({ currentView: view }),

      setTheme: (theme) =>
        set((state) => ({ settings: { ...state.settings, theme } })),
      setApiKey: (apiKey) =>
        set((state) => ({ settings: { ...state.settings, apiKey } })),
      setModel: (model) =>
        set((state) => ({ settings: { ...state.settings, model } })),

      clearAllNotes: () => set({ notes: [], selectedNoteId: null }),

      openAIModal: () => set({ isAIModalOpen: true }),
      closeAIModal: () => set({ isAIModalOpen: false }),
      openSettings: () => set({ isSettingsModalOpen: true }),
      closeSettings: () => set({ isSettingsModalOpen: false }),
    }),
    {
      name: 'arda-notes',
      partialize: (state) => ({
        notes: state.notes,
        settings: state.settings,
      }),
    },
  ),
);
