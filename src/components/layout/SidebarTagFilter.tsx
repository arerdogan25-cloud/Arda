import { useNoteStore } from '../../store/useNoteStore';
import { aggregateTags } from '../../utils/noteUtils';

export function SidebarTagFilter() {
  const notes = useNoteStore((s) => s.notes);
  const activeTagFilter = useNoteStore((s) => s.activeTagFilter);
  const setActiveTagFilter = useNoteStore((s) => s.setActiveTagFilter);

  const tags = aggregateTags(notes);
  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 px-1 pb-1">
      {tags.map(({ tag, count }) => {
        const active = tag === activeTagFilter;
        return (
          <button
            key={tag}
            onClick={() => setActiveTagFilter(active ? null : tag)}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? 'bg-brand-600 text-white'
                : 'bg-slate-200/70 text-slate-600 hover:bg-slate-300/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            #{tag}
            <span className={active ? 'opacity-80' : 'opacity-50'}> {count}</span>
          </button>
        );
      })}
    </div>
  );
}
