import { useMemo, useState } from 'react';
import { useNoteStore } from '../../store/useNoteStore';
import { useAI } from '../../hooks/useAI';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { LinkIcon, SparklesIcon, CloseIcon, PlusIcon } from '../ui/icons';
import { displayTitle } from '../../utils/noteUtils';
import type { Note } from '../../types';

export function LinkManager({ note }: { note: Note }) {
  const allNotes = useNoteStore((s) => s.notes);
  const toggleLink = useNoteStore((s) => s.toggleLink);
  const selectNote = useNoteStore((s) => s.selectNote);
  const { findLinks, isLoading, error } = useAI();

  const [adding, setAdding] = useState(false);
  const [suggestions, setSuggestions] = useState<
    Array<{ id: string; reason: string }> | null
  >(null);

  const byId = useMemo(
    () => new Map(allNotes.map((n) => [n.id, n])),
    [allNotes],
  );

  const linked = note.links
    .map((id) => byId.get(id))
    .filter((n): n is Note => Boolean(n));

  const candidates = allNotes.filter(
    (n) => n.id !== note.id && !note.links.includes(n.id),
  );

  const handleSuggest = async () => {
    setSuggestions(null);
    const result = await findLinks(
      { title: note.title, content: note.content },
      candidates.map((c) => ({
        id: c.id,
        title: c.title,
        content: c.content,
      })),
    );
    setSuggestions(result);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <LinkIcon width={13} height={13} /> Bağlantılar
        </span>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSuggest}
            disabled={isLoading || candidates.length === 0}
            title="AI ile ilgili notları öner"
          >
            {isLoading ? (
              <Spinner className="h-3.5 w-3.5" />
            ) : (
              <SparklesIcon width={13} height={13} />
            )}
            Öner
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAdding((v) => !v)}
            disabled={candidates.length === 0}
          >
            <PlusIcon width={13} height={13} /> Ekle
          </Button>
        </div>
      </div>

      {/* Mevcut bağlantılar */}
      <div className="flex flex-wrap gap-1.5">
        {linked.length === 0 && !adding && (
          <span className="text-xs text-slate-400">
            Henüz bağlantı yok. Notları birbirine bağlayarak beyin ağını ör.
          </span>
        )}
        {linked.map((n) => (
          <span
            key={n.id}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <button
              onClick={() => selectNote(n.id)}
              className="max-w-[160px] truncate font-medium hover:text-brand-600 dark:hover:text-brand-400"
            >
              {displayTitle(n)}
            </button>
            <button
              onClick={() => toggleLink(note.id, n.id)}
              className="rounded p-0.5 text-slate-400 hover:text-red-500"
              aria-label="Bağlantıyı kaldır"
            >
              <CloseIcon width={11} height={11} />
            </button>
          </span>
        ))}
      </div>

      {/* Ekleme dropdown'u */}
      {adding && candidates.length > 0 && (
        <select
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) {
              toggleLink(note.id, e.target.value);
              setAdding(false);
            }
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="" disabled>
            Bağlanacak notu seç…
          </option>
          {candidates.map((c) => (
            <option key={c.id} value={c.id}>
              {displayTitle(c)}
            </option>
          ))}
        </select>
      )}

      {/* AI önerileri */}
      {suggestions && (
        <div className="space-y-1.5 rounded-lg border border-brand-100 bg-brand-50/60 p-2 dark:border-brand-900/40 dark:bg-brand-900/20">
          {suggestions.length === 0 ? (
            <p className="text-xs text-slate-500">
              AI ilgili bir not bulamadı.
            </p>
          ) : (
            suggestions.map((s) => {
              const n = byId.get(s.id);
              if (!n) return null;
              return (
                <div
                  key={s.id}
                  className="flex items-start justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{displayTitle(n)}</p>
                    <p className="text-slate-500">{s.reason}</p>
                  </div>
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => {
                      toggleLink(note.id, s.id);
                      setSuggestions((prev) =>
                        prev ? prev.filter((x) => x.id !== s.id) : prev,
                      );
                    }}
                  >
                    Bağla
                  </Button>
                </div>
              );
            })
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
