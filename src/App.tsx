import { useEffect } from 'react';
import { useNoteStore } from './store/useNoteStore';
import { ThemeProvider } from './components/ui/ThemeProvider';
import { Sidebar } from './components/layout/Sidebar';
import { NoteEditor } from './components/editor/NoteEditor';
import { BrainView } from './components/brain/BrainView';
import { AIConvertModal } from './components/ai/AIConvertModal';
import { SettingsModal } from './components/settings/SettingsModal';

export default function App() {
  const currentView = useNoteStore((s) => s.currentView);
  const createNote = useNoteStore((s) => s.createNote);
  const openAIModal = useNoteStore((s) => s.openAIModal);
  const openSettings = useNoteStore((s) => s.openSettings);

  // Klavye kısayolları
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === 'n') {
        e.preventDefault();
        createNote();
      } else if (mod && e.key === 'k') {
        e.preventDefault();
        openAIModal();
      } else if (mod && e.key === ',') {
        e.preventDefault();
        openSettings();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createNote, openAIModal, openSettings]);

  return (
    <ThemeProvider>
      <div className="flex h-full overflow-hidden">
        <Sidebar />
        <main className="min-w-0 flex-1 bg-white dark:bg-slate-900">
          {currentView === 'editor' ? <NoteEditor /> : <BrainView />}
        </main>
      </div>
      <AIConvertModal />
      <SettingsModal />
    </ThemeProvider>
  );
}
