import { useNoteStore } from '../../store/useNoteStore';
import { useFilteredNotes } from '../../hooks/useFilteredNotes';
import { SidebarNoteItem } from './SidebarNoteItem';
import { SidebarTagFilter } from './SidebarTagFilter';
import { Button } from '../ui/Button';
import {
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  NetworkIcon,
  NoteIcon,
  SettingsIcon,
} from '../ui/icons';

export function Sidebar() {
  const notes = useFilteredNotes();
  const totalNotes = useNoteStore((s) => s.notes.length);
  const searchQuery = useNoteStore((s) => s.searchQuery);
  const setSearchQuery = useNoteStore((s) => s.setSearchQuery);
  const createNote = useNoteStore((s) => s.createNote);
  const currentView = useNoteStore((s) => s.currentView);
  const setView = useNoteStore((s) => s.setView);
  const openAIModal = useNoteStore((s) => s.openAIModal);
  const openSettings = useNoteStore((s) => s.openSettings);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-slate-200 bg-white/60 backdrop-blur dark:border-slate-800 dark:bg-slate-900/40 sm:w-80">
      {/* Marka + ayarlar */}
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-2">
          <img src="/arda.svg" alt="" className="h-7 w-7" />
          <span className="text-lg font-bold tracking-tight">Arda</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={openSettings}
          aria-label="Ayarlar"
        >
          <SettingsIcon />
        </Button>
      </div>

      {/* Görünüm değiştirici */}
      <div className="mx-4 mt-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-200/60 p-1 dark:bg-slate-800/60">
        <button
          onClick={() => setView('editor')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
            currentView === 'editor'
              ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-200'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <NoteIcon width={15} height={15} /> Notlar
        </button>
        <button
          onClick={() => setView('brain')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
            currentView === 'brain'
              ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-200'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          <NetworkIcon width={15} height={15} /> Beyin
        </button>
      </div>

      {/* Eylemler */}
      <div className="flex gap-2 px-4 pt-3">
        <Button variant="primary" className="flex-1" onClick={() => createNote()}>
          <PlusIcon width={16} height={16} /> Yeni not
        </Button>
        <Button variant="subtle" onClick={openAIModal} aria-label="AI ile dönüştür">
          <SparklesIcon width={16} height={16} /> AI
        </Button>
      </div>

      {/* Arama */}
      <div className="relative px-4 pt-3">
        <SearchIcon
          width={16}
          height={16}
          className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Notlarda ara…"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-brand-900/40"
        />
      </div>

      {/* Etiket filtresi */}
      <div className="px-3 pt-3">
        <SidebarTagFilter />
      </div>

      {/* Not listesi */}
      <div className="scroll-thin mt-1 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {notes.length === 0 ? (
          <p className="px-2 pt-6 text-center text-sm text-slate-400">
            {totalNotes === 0
              ? 'Henüz not yok. “Yeni not” ile başla veya AI ile bir metni dönüştür.'
              : 'Eşleşen not bulunamadı.'}
          </p>
        ) : (
          notes.map((note) => <SidebarNoteItem key={note.id} note={note} />)
        )}
      </div>
    </aside>
  );
}
