import { useEffect } from 'react';
import { useNoteStore } from '../../store/useNoteStore';

/**
 * Tema sınıfını <html> üzerine uygular.
 * 'system' modunda işletim sistemi tercihini dinler.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useNoteStore((s) => s.settings.theme);

  useEffect(() => {
    const root = document.documentElement;

    const apply = () => {
      const isDark =
        theme === 'dark' ||
        (theme === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', isDark);
    };

    apply();

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  return <>{children}</>;
}
