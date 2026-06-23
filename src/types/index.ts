/**
 * Arda — çekirdek veri tipleri.
 * Bütün uygulamanın paylaştığı sözleşme bu dosyadadır.
 */

/** Tek bir not. Markdown içerik + etiketler + beyin ağı bağlantıları. */
export interface Note {
  id: string;
  title: string;
  content: string; // Markdown
  tags: string[];
  /** Bağlı diğer notların ID'leri (beyin ağı kenarları). */
  links: string[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  /** AI tarafından üretildiyse true. */
  aiGenerated?: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  /** Anthropic API anahtarı — yalnızca localStorage'da, yalnızca Anthropic'e gider. */
  apiKey: string;
  /** AI dönüşümünde kullanılacak model. */
  model: string;
}

/** Claude'un ham metni dönüştürdüğünde döndürdüğü yapı. */
export interface AIConvertResult {
  title: string;
  content: string;
  tags: string[];
}

export type AppView = 'editor' | 'brain';
