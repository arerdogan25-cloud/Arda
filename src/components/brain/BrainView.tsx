import { useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useNoteStore } from '../../store/useNoteStore';
import { displayTitle } from '../../utils/noteUtils';
import { NetworkIcon } from '../ui/icons';

interface GraphNode {
  id: string;
  label: string;
  val: number;
  color: string;
}
interface GraphLink {
  source: string;
  target: string;
}

const PALETTE = [
  '#3563ff', '#16a34a', '#db2777', '#f59e0b',
  '#7c3aed', '#0891b2', '#dc2626', '#0d9488',
];

function colorForTag(tag?: string): string {
  if (!tag) return '#94a3b8';
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

/** Konteyner boyutunu ölçer (force-graph sabit boyut ister). */
function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, size };
}

export function BrainView() {
  const notes = useNoteStore((s) => s.notes);
  const selectNote = useNoteStore((s) => s.selectNote);
  const theme = useNoteStore((s) => s.settings.theme);
  const { ref, size } = useSize();

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const graphData = useMemo(() => {
    const ids = new Set(notes.map((n) => n.id));
    const nodes: GraphNode[] = notes.map((n) => ({
      id: n.id,
      label: displayTitle(n),
      val: 1 + n.links.length,
      color: colorForTag(n.tags[0]),
    }));

    // Karşılıklı bağlantıları tekilleştir.
    const seen = new Set<string>();
    const links: GraphLink[] = [];
    for (const n of notes) {
      for (const target of n.links) {
        if (!ids.has(target)) continue;
        const key = [n.id, target].sort().join('::');
        if (seen.has(key)) continue;
        seen.add(key);
        links.push({ source: n.id, target });
      }
    }
    return { nodes, links };
  }, [notes]);

  if (notes.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-slate-400">
        <NetworkIcon width={48} height={48} className="opacity-40" />
        <div>
          <p className="text-sm font-medium">Beyin ağı boş</p>
          <p className="text-xs">
            Not ekleyip aralarında bağlantı kurdukça burada bir ağ belirecek.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <NetworkIcon width={16} height={16} /> Beyin Ağı
          </h2>
          <p className="text-xs text-slate-400">
            {graphData.nodes.length} not · {graphData.links.length} bağlantı ·
            düğüme tıkla → notu aç
          </p>
        </div>
      </div>

      <div ref={ref} className="min-h-0 flex-1">
        {size.width > 0 && (
          <ForceGraph2D
            width={size.width}
            height={size.height}
            graphData={graphData}
            backgroundColor="rgba(0,0,0,0)"
            nodeRelSize={5}
            nodeVal={(n) => (n as GraphNode).val}
            linkColor={() => (isDark ? 'rgba(148,163,184,0.35)' : 'rgba(100,116,139,0.4)')}
            linkWidth={1.5}
            cooldownTicks={80}
            onNodeClick={(n) => selectNote((n as GraphNode).id)}
            nodeCanvasObjectMode={() => 'after'}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const n = node as GraphNode & { x: number; y: number };
              const radius = Math.sqrt(n.val) * 4;

              ctx.beginPath();
              ctx.arc(n.x, n.y, radius, 0, 2 * Math.PI);
              ctx.fillStyle = n.color;
              ctx.fill();
              ctx.lineWidth = 1.5 / globalScale;
              ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
              ctx.stroke();

              // Etiket
              const fontSize = Math.max(11 / globalScale, 3);
              ctx.font = `${fontSize}px Inter, sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
              const label =
                n.label.length > 22 ? n.label.slice(0, 22) + '…' : n.label;
              ctx.fillText(label, n.x, n.y + radius + 1.5);
            }}
          />
        )}
      </div>
    </div>
  );
}
