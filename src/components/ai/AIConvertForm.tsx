import { useState } from 'react';
import { useNoteStore } from '../../store/useNoteStore';
import { useAI } from '../../hooks/useAI';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { TagInput } from '../editor/TagInput';
import { MarkdownPreview } from '../editor/MarkdownPreview';
import { SparklesIcon } from '../ui/icons';
import type { AIConvertResult } from '../../types';

export function AIConvertForm({ onDone }: { onDone: () => void }) {
  const { convert, isLoading, error } = useAI();
  const updateNote = useNoteStore((s) => s.updateNote);
  const createNote = useNoteStore((s) => s.createNote);
  const openSettings = useNoteStore((s) => s.openSettings);
  const closeAIModal = useNoteStore((s) => s.closeAIModal);
  const hasKey = useNoteStore((s) => Boolean(s.settings.apiKey.trim()));

  const [raw, setRaw] = useState('');
  const [result, setResult] = useState<AIConvertResult | null>(null);

  const handleConvert = async () => {
    const r = await convert(raw);
    if (r) setResult(r);
  };

  const handleCreate = () => {
    if (!result) return;
    const id = createNote();
    updateNote(id, {
      title: result.title,
      content: result.content,
      tags: result.tags,
      aiGenerated: true,
    });
    onDone();
  };

  if (!hasKey) {
    return (
      <div className="space-y-3 py-2 text-center">
        <SparklesIcon width={32} height={32} className="mx-auto text-brand-400" />
        <p className="text-sm text-slate-600 dark:text-slate-300">
          AI özelliğini kullanmak için Anthropic API anahtarını eklemen gerekiyor.
        </p>
        <Button
          variant="primary"
          onClick={() => {
            closeAIModal();
            openSettings();
          }}
        >
          Ayarlara git
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!result ? (
        <>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Ham metnini yapıştır
            </label>
            <textarea
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={8}
              autoFocus
              placeholder="Dağınık düşüncelerini, notlarını veya kopyaladığın bir metni buraya yapıştır. Claude bunu metaforik başlıklı, düzenli bir nota dönüştürecek…"
              className="scroll-thin w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-brand-900/40"
            />
          </div>

          {error && (
            <p className="whitespace-pre-wrap rounded-lg bg-red-50 p-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onDone}>
              İptal
            </Button>
            <Button
              variant="primary"
              onClick={handleConvert}
              disabled={isLoading || !raw.trim()}
            >
              {isLoading ? (
                <>
                  <Spinner className="h-4 w-4" /> Dönüştürülüyor…
                </>
              ) : (
                <>
                  <SparklesIcon width={16} height={16} /> Claude ile dönüştür
                </>
              )}
            </Button>
          </div>
        </>
      ) : (
        <>
          {/* Sonuç önizleme + düzenleme */}
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
              Başlık
            </label>
            <input
              value={result.title}
              onChange={(e) => setResult({ ...result, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-lg font-semibold outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
              İçerik önizleme
            </label>
            <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <MarkdownPreview content={result.content} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">
              Etiketler
            </label>
            <div className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">
              <TagInput
                tags={result.tags}
                onChange={(tags) => setResult({ ...result, tags })}
              />
            </div>
          </div>

          <div className="flex justify-between gap-2">
            <Button variant="ghost" onClick={() => setResult(null)}>
              ← Yeniden dönüştür
            </Button>
            <Button variant="primary" onClick={handleCreate}>
              Not olarak kaydet
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
