import { forwardRef } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/** Tab tuşunu yakalayıp 2 boşluk ekleyen ham markdown textarea. */
export const MarkdownTextarea = forwardRef<HTMLTextAreaElement, Props>(
  function MarkdownTextarea({ value, onChange, placeholder }, ref) {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const target = e.currentTarget;
        const { selectionStart, selectionEnd } = target;
        const next =
          value.slice(0, selectionStart) + '  ' + value.slice(selectionEnd);
        onChange(next);
        // imleci eklenen boşlukların ardına taşı
        requestAnimationFrame(() => {
          target.selectionStart = target.selectionEnd = selectionStart + 2;
        });
      }
    };

    return (
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        spellCheck={false}
        className="scroll-thin h-full w-full resize-none bg-transparent p-5 font-mono text-sm leading-relaxed outline-none placeholder:text-slate-400"
      />
    );
  },
);
