import type { Note } from '../types';

/**
 * Saf full-text arama. Başlık, içerik ve etiketlerde alt dize eşleşmesi arar.
 * Birkaç yüz nota kadar her tuş vuruşunda çalıştırmak sorunsuzdur.
 */
export function searchNotes(notes: Note[], query: string): Note[] {
  const q = query.trim().toLowerCase();
  if (!q) return notes;
  return notes.filter(
    (note) =>
      note.title.toLowerCase().includes(q) ||
      note.content.toLowerCase().includes(q) ||
      note.tags.some((tag) => tag.toLowerCase().includes(q)),
  );
}
