import { useEffect, useRef, useState } from 'react';
import { useNoteStore } from '../../store/useNoteStore';
import { EditorToolbar, type EditorMode } from './EditorToolbar';
import { MarkdownTextarea } from './MarkdownTextarea';
import { MarkdownPreview } from './MarkdownPreview';
import { TagInput } from './TagInput';
import { LinkManager } from './LinkManager';
import { NoteIcon } from '../ui/icons';

export function NoteEditor() {
  const note = useNoteStore((s) =>
    s.notes.find((n) => n.id === s.selectedNoteId),
  );
  const updateNote = useNoteStore((s) => s.updateNote);
  const openAIModal = useNoteStore((s) => s.openAIModal);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [mode, setMode] = useState<EditorMode>('split');

  const loadedId = useRef<string | null>(null);
  const dirty = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Seçili not değişince yerel taslağı yükle (kullanıcı düzenlemesi olarak işaretleme).
  useEffect(() => {
    if (note && note.id !== loadedId.current) {
      loadedId.current = note.id;
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags);
      dirty.current = false;
    }
    if (!note) loadedId.current = null;
  }, [note]);

  // Debounce'lu otomatik kayıt. Yalnızca gerçek kullanıcı düzenlemesinde yazar.
  useEffect(() => {
    if (!dirty.current || !loadedId.current) return;
    const id = loadedId.current;
    const t = setTimeout(() => {
      updateNote(id, { title, content, tags });
    }, 500);
    return () => clearTimeout(t);
  }, [title, content, tags, updateNote]);

  if (!note) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-slate-400">
        <NoteIcon width={48} height={48} className="opacity-40" />
        <div>
          <p className="text-sm font-medium">Seçili not yok</p>
          <p className="text-xs">
            Soldan bir not seç ya da yeni bir not oluştur.
          </p>
        </div>
      </div>
    );
  }

  const onTitle = (v: string) => {
    dirty.current = true;
    setTitle(v);
  };
  const onContent = (v: string) => {
    dirty.current = true;
    setContent(v);
  };
  const onTags = (v: string[]) => {
    dirty.current = true;
    setTags(v);
  };

  const wrap = (before: string, after: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const selected = content.slice(s, e);
    const next = content.slice(0, s) + before + selected + after + content.slice(e);
    onContent(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.selectionStart = s + before.length;
      ta.selectionEnd = e + before.length;
    });
  };

  return (
    <div className="flex h-full flex-col">
      {/* Başlık */}
      <div className="px-5 pt-5">
        <input
          value={title}
          onChange={(e) => onTitle(e.target.value)}
          placeholder="Başlık…"
          className="w-full bg-transparent text-2xl font-bold tracking-tight outline-none placeholder:text-slate-300 dark:placeholder:text-slate-600"
        />
      </div>

      <EditorToolbar
        mode={mode}
        onModeChange={setMode}
        onWrap={wrap}
        onAIConvert={openAIModal}
      />

      {/* Editör / önizleme alanı */}
      <div className="min-h-0 flex-1">
        {mode === 'edit' && (
          <MarkdownTextarea
            ref={textareaRef}
            value={content}
            onChange={onContent}
            placeholder="Markdown ile yaz…  (Tab girinti ekler)"
          />
        )}
        {mode === 'preview' && <MarkdownPreview content={content} />}
        {mode === 'split' && (
          <div className="grid h-full grid-cols-2 divide-x divide-slate-200 dark:divide-slate-800">
            <MarkdownTextarea
              ref={textareaRef}
              value={content}
              onChange={onContent}
              placeholder="Markdown ile yaz…"
            />
            <MarkdownPreview content={content} />
          </div>
        )}
      </div>

      {/* Alt panel: etiketler + bağlantılar */}
      <div className="space-y-3 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
        <TagInput tags={tags} onChange={onTags} />
        <LinkManager note={note} />
      </div>
    </div>
  );
}
