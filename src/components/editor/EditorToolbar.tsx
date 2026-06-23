import { Button } from '../ui/Button';
import { EyeIcon, SplitIcon, PencilIcon, SparklesIcon } from '../ui/icons';

export type EditorMode = 'edit' | 'split' | 'preview';

interface Props {
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  onWrap: (before: string, after: string) => void;
  onAIConvert: () => void;
}

const modeButtons: Array<{ mode: EditorMode; icon: typeof EyeIcon; label: string }> =
  [
    { mode: 'edit', icon: PencilIcon, label: 'Yaz' },
    { mode: 'split', icon: SplitIcon, label: 'Bölünmüş' },
    { mode: 'preview', icon: EyeIcon, label: 'Önizleme' },
  ];

export function EditorToolbar({ mode, onModeChange, onWrap, onAIConvert }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3 py-2 dark:border-slate-800">
      {/* Biçimlendirme */}
      <div className="flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onWrap('**', '**')}
          title="Kalın"
          className="font-bold"
        >
          B
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onWrap('*', '*')}
          title="İtalik"
          className="italic"
        >
          I
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onWrap('`', '`')}
          title="Kod"
          className="font-mono"
        >
          {'</>'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onWrap('## ', '')}
          title="Başlık"
        >
          H
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onWrap('[', '](url)')}
          title="Bağlantı"
        >
          🔗
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="subtle" size="sm" onClick={onAIConvert} title="AI ile dönüştür">
          <SparklesIcon width={14} height={14} /> AI
        </Button>

        {/* Mod değiştirici */}
        <div className="flex rounded-lg bg-slate-200/60 p-0.5 dark:bg-slate-800/60">
          {modeButtons.map(({ mode: m, icon: Icon, label }) => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              title={label}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition ${
                mode === m
                  ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-200'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              <Icon width={14} height={14} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
