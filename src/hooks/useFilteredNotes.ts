import { useMemo } from 'react';
import { useNoteStore } from '../store/useNoteStore';
import { searchNotes } from '../lib/search';
import type { Note } from '../types';

/** Arama + etiket filtresi + güncellenme tarihine göre sıralı not listesi. */
export function useFilteredNotes(): Note[] {
  const notes = useNoteStore((s) => s.notes);
  const searchQuery = useNoteStore((s) => s.searchQuery);
  const activeTagFilter = useNoteStore((s) => s.activeTagFilter);

  return useMemo(() => {
    let result = searchNotes(notes, searchQuery);
    if (activeTagFilter) {
      result = result.filter((n) => n.tags.includes(activeTagFilter));
    }
    return [...result].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, searchQuery, activeTagFilter]);
}
