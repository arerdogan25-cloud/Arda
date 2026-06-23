import { useNoteStore } from '../../store/useNoteStore';
import { displayTitle, previewText, relativeTime } from '../../utils/noteUtils';
import { SparklesIcon, TrashIcon, LinkIcon } from '../ui/icons';
import type { Note } from '../../types';

export function SidebarNoteItem({ note }: { note: Note }) {
  const selectedNoteId = useNoteStore((s) => s.selectedNoteId);
  const selectNote = useNoteStore((s) => s.selectNote);
  const deleteNote = useNoteStore((s) => s.deleteNote);

  const active = note.id === selectedNoteId;

  return (
    <button
      onClick={() => selectNote(note.id)}
      className={`group w-full rounded-xl border px-3 py-2.5 text-left transition-colors ${
        active
          ? 'border-brand-300 bg-brand-50 dark:border-brand-700/60 dark:bg-brand-900/30'
          : 'border-transparent hover:bg-slate-200/60 dark:hover:bg-slate-800/70'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold">
          {note.aiGenerated && (
            <SparklesIcon
              width={13}
              height={13}
              className="shrink-0 text-brand-500"
            />
          )}
          <span className="truncate">{displayTitle(note)}</span>
        </h3>
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            if (confirm('Bu not silinsin mi?')) deleteNote(note.id);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.stopPropagation();
              if (confirm('Bu not silinsin mi?')) deleteNote(note.id);
            }
          }}
          className="shrink-0 rounded p-1 text-slate-400 opacity-0 transition hover:text-red-500 group-hover:opacity-100"
          aria-label="Notu sil"
        >
          <TrashIcon width={14} height={14} />
        </span>
      </div>

      {previewText(note.content) && (
        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
          {previewText(note.content)}
        </p>
      )}

      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
        <span>{relativeTime(note.updatedAt)}</span>
        {note.links.length > 0 && (
          <span className="inline-flex items-center gap-0.5">
            <LinkIcon width={11} height={11} />
            {note.links.length}
          </span>
        )}
        {note.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            #{tag}
          </span>
        ))}
      </div>
    </button>
  );
}
