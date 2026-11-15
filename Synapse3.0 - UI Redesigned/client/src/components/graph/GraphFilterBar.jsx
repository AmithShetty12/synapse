import { Sparkles, Tag as TagIcon } from 'lucide-react';
import { Button } from '../ui/Button';

export function GraphFilterBar({
  yearRange,
  onYearRangeChange,
  minYear,
  maxYear,
  tags,
  activeTag,
  onTagChange,
  savedOnly,
  onSavedOnlyChange,
  onLabelCluster,
  clusterState,
}) {
  return (
    <div className="absolute left-3 right-3 top-3 z-10 flex max-w-none flex-wrap items-center gap-2 rounded-card border border-border bg-ink-raised/95 px-3 py-2.5 shadow-lg backdrop-blur sm:left-4 sm:right-auto sm:max-w-[calc(100%-22rem)]">
      <div className="flex items-center gap-2 text-xs text-text-muted">
        <span className="font-mono-tight">{yearRange[0]}</span>
        <input
          type="range"
          min={minYear}
          max={maxYear}
          value={yearRange[0]}
          onChange={(e) => onYearRangeChange([Math.min(Number(e.target.value), yearRange[1]), yearRange[1]])}
           className="w-16 accent-violet sm:w-20"
        />
        <span className="text-text-faint">–</span>
        <input
          type="range"
          min={minYear}
          max={maxYear}
          value={yearRange[1]}
          onChange={(e) => onYearRangeChange([yearRange[0], Math.max(Number(e.target.value), yearRange[0])])}
           className="w-16 accent-violet sm:w-20"
        />
        <span className="font-mono-tight">{yearRange[1]}</span>
      </div>

      <div className="h-5 w-px bg-border" />

      <select
        value={activeTag}
        onChange={(e) => onTagChange(e.target.value)}
        className="rounded-md border border-border-strong bg-transparent px-2 py-1 text-xs text-text"
      >
        <option value="">
          All tags
        </option>
        {tags.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>

      <button
        onClick={() => onSavedOnlyChange(!savedOnly)}
        className={
          'flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors ' +
          (savedOnly ? 'border-transparent bg-violet-soft text-violet-strong' : 'border-border-strong text-text-muted')
        }
      >
        <TagIcon size={11} /> Saved only
      </button>

      <div className="h-5 w-px bg-border" />

      <Button size="sm" variant="secondary" onClick={onLabelCluster} loading={clusterState?.isPending}>
        <Sparkles size={13} className="text-coral" /> Label this cluster
      </Button>
    </div>
  );
}
