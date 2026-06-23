import { useState } from 'react';
import { CloseIcon } from '../ui/icons';

interface Props {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export function TagInput({ tags, onChange }: Props) {
  const [draft, setDraft] = useState('');

  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/\s+/g, '-');
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setDraft('');
  };

  const removeTag = (tag: string) => onChange(tags.filter((t) => t !== tag));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-200"
        >
          #{tag}
          <button
            onClick={() => removeTag(tag)}
            className="rounded-full p-0.5 hover:bg-brand-200/70 dark:hover:bg-brand-800"
            aria-label={`${tag} etiketini kaldır`}
          >
            <CloseIcon width={11} height={11} />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag(draft);
          } else if (e.key === 'Backspace' && !draft && tags.length) {
            removeTag(tags[tags.length - 1]);
          }
        }}
        onBlur={() => draft && addTag(draft)}
        placeholder={tags.length ? 'etiket ekle…' : 'etiket ekle (Enter)…'}
        className="min-w-[120px] flex-1 bg-transparent py-1 text-xs outline-none placeholder:text-slate-400"
      />
    </div>
  );
}
