import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  gfm: true,
  breaks: true,
});

/**
 * Markdown → güvenli HTML.
 * marked ham HTML üretebildiği için çıktı MUTLAKA DOMPurify'dan geçirilir (XSS koruması).
 */
export function renderMarkdown(content: string): string {
  const rawHtml = marked.parse(content, { async: false }) as string;
  return DOMPurify.sanitize(rawHtml);
}
