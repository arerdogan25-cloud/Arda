import { useRef, useState } from 'react';
import { useNoteStore } from '../../store/useNoteStore';
import { Button } from '../ui/Button';
import { SunIcon, MoonIcon, SettingsIcon } from '../ui/icons';
import type { Note, ThemeMode } from '../../types';

const THEMES: Array<{ value: ThemeMode; label: string; icon: typeof SunIcon }> = [
  { value: 'light', label: 'Açık', icon: SunIcon },
  { value: 'dark', label: 'Koyu', icon: MoonIcon },
  { value: 'system', label: 'Sistem', icon: SettingsIcon },
];

const MODELS = [
  { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5 (hızlı)' },
  { value: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 (dengeli)' },
  { value: 'claude-opus-4-8', label: 'Claude Opus 4.8 (en güçlü)' },
];

export function SettingsForm() {
  const settings = useNoteStore((s) => s.settings);
  const setTheme = useNoteStore((s) => s.setTheme);
  const setApiKey = useNoteStore((s) => s.setApiKey);
  const setModel = useNoteStore((s) => s.setModel);
  const clearAllNotes = useNoteStore((s) => s.clearAllNotes);
  const notes = useNoteStore((s) => s.notes);

  const [showKey, setShowKey] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arda-notlar-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result)) as Note[];
        if (!Array.isArray(imported)) throw new Error('Geçersiz biçim');
        // mevcut notlarla ID çakışmadan birleştir
        const existingIds = new Set(notes.map((n) => n.id));
        const merged = [
          ...notes,
          ...imported.filter((n) => n.id && !existingIds.has(n.id)),
        ];
        useNoteStore.setState({ notes: merged });
        alert(`${merged.length - notes.length} not içe aktarıldı.`);
      } catch {
        alert('Dosya okunamadı. Geçerli bir Arda yedeği olduğundan emin ol.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* API anahtarı */}
      <section className="space-y-2">
        <label className="block text-sm font-medium">Anthropic API anahtarı</label>
        <div className="flex gap-2">
          <input
            type={showKey ? 'text' : 'password'}
            value={settings.apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-…"
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-800"
          />
          <Button variant="subtle" size="sm" onClick={() => setShowKey((v) => !v)}>
            {showKey ? 'Gizle' : 'Göster'}
          </Button>
        </div>
        <p className="text-xs text-slate-400">
          Anahtarın yalnızca bu tarayıcıda saklanır ve doğrudan Anthropic'e
          gönderilir. Paylaşılan bir bilgisayarda kullanma.{' '}
          <a
            href="https://console.anthropic.com/settings/keys"
            target="_blank"
            rel="noreferrer"
            className="text-brand-600 underline dark:text-brand-400"
          >
            Anahtar al
          </a>
        </p>
      </section>

      {/* Model */}
      <section className="space-y-2">
        <label className="block text-sm font-medium">AI modeli</label>
        <select
          value={settings.model}
          onChange={(e) => setModel(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-800"
        >
          {MODELS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </section>

      {/* Tema */}
      <section className="space-y-2">
        <label className="block text-sm font-medium">Tema</label>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTheme(value)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-sm font-medium transition ${
                settings.theme === value
                  ? 'border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-600 dark:bg-brand-900/30 dark:text-brand-200'
                  : 'border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'
              }`}
            >
              <Icon width={15} height={15} /> {label}
            </button>
          ))}
        </div>
      </section>

      {/* Veri */}
      <section className="space-y-2">
        <label className="block text-sm font-medium">Veri</label>
        <div className="flex flex-wrap gap-2">
          <Button variant="subtle" size="sm" onClick={handleExport}>
            Dışa aktar (JSON)
          </Button>
          <Button
            variant="subtle"
            size="sm"
            onClick={() => fileRef.current?.click()}
          >
            İçe aktar
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (
                confirm(
                  'TÜM notlar kalıcı olarak silinecek. Bu işlem geri alınamaz. Emin misin?',
                )
              ) {
                clearAllNotes();
              }
            }}
          >
            Tüm notları sil
          </Button>
        </div>
      </section>
    </div>
  );
}
