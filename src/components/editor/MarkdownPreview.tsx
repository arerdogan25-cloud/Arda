import { useMemo } from 'react';
import { renderMarkdown } from '../../lib/markdown';

export function MarkdownPreview({ content }: { content: string }) {
  const html = useMemo(() => renderMarkdown(content), [content]);

  if (!content.trim()) {
    return (
      <div className="flex h-full items-center justify-center p-5 text-sm text-slate-400">
        Önizleme burada görünecek…
      </div>
    );
  }

  return (
    <div
      className="scroll-thin prose prose-slate h-full max-w-none overflow-y-auto p-5 prose-headings:font-semibold prose-a:text-brand-600 dark:prose-invert dark:prose-a:text-brand-400"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
