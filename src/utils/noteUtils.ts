import type { Note } from '../types';

/** Yeni boş not üret. */
export function createEmptyNote(): Note {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: '',
    content: '',
    tags: [],
    links: [],
    createdAt: now,
    updatedAt: now,
  };
}

/** Markdown'dan kabaca düz metin önizleme çıkar (sidebar için). */
export function previewText(content: string, maxLen = 90): string {
  const stripped = content
    .replace(/^#+\s+/gm, '') // başlık işaretleri
    .replace(/[*_`~>#-]/g, '') // markdown sembolleri
    .replace(/\[\[([^\]]+)\]\]/g, '$1') // wikilink
    .replace(/\!?\[([^\]]*)\]\([^)]*\)/g, '$1') // link/görsel
    .replace(/\s+/g, ' ')
    .trim();
  return stripped.length > maxLen ? stripped.slice(0, maxLen) + '…' : stripped;
}

/** Görüntüleme başlığı: boşsa "Başlıksız not". */
export function displayTitle(note: Note): string {
  return note.title.trim() || 'Başlıksız not';
}

/** "2 gün önce" tarzı göreli zaman (Türkçe). */
export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hour = Math.floor(min / 60);
  const day = Math.floor(hour / 24);

  if (sec < 60) return 'az önce';
  if (min < 60) return `${min} dk önce`;
  if (hour < 24) return `${hour} sa önce`;
  if (day < 7) return `${day} gün önce`;
  return new Date(iso).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Bütün notlardan benzersiz etiketleri sayımlarıyla topla. */
export function aggregateTags(notes: Note[]): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>();
  for (const note of notes) {
    for (const tag of note.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
