import { GitCompareArrows, ListOrdered, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState, InlineError } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';
import { useComparePapers } from '../hooks/useAi';
import { usePapers } from '../hooks/usePapers';
import { getErrorMessage } from '../lib/axios';

const MIN_PAPERS = 2;
const MAX_PAPERS = 5;

export default function AnalysisPage() {
  const { data, isLoading, isError, error, refetch } = usePapers({ limit: 50 });
  const [selected, setSelected] = useState([]);
  const compare = useComparePapers();

  const papers = data?.papers || [];

  function toggle(id) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id);
      if (prev.length >= MAX_PAPERS) return prev;
      return [...prev, id];
    });
    compare.reset();
  }

  function handleCompare() {
    compare.mutate(selected);
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-card" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;
  }

  if (papers.length < MIN_PAPERS) {
    return (
      <EmptyState
        title="Save at least 2 papers to compare"
        description="Cross-paper analysis looks for common ground, key differences, and a suggested reading order across papers you've already saved."
      />
    );
  }

  return (
    <div>
      <div className="mb-8">
        <p className="mb-2 font-mono-tight text-[10px] uppercase tracking-[0.18em] text-coral">Synthesis desk</p>
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-text">Put the arguments in the room.</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted">
          Pick {MIN_PAPERS}–{MAX_PAPERS} papers from your library to compare what they share, how they differ,
          and a suggested order to read them in.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {papers.map((paper) => {
          const isChecked = selected.includes(paper.id);
          return (
            <label
              key={paper.id}
              className={
                'flex cursor-pointer items-start gap-3 rounded-card border p-4 transition-all ' +
                (isChecked ? 'border-violet bg-violet-soft/60 shadow-[0_8px_18px_-16px_var(--violet)]' : 'border-border bg-ink-raised hover:-translate-y-0.5 hover:border-border-strong')
              }
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggle(paper.id)}
                disabled={!isChecked && selected.length >= MAX_PAPERS}
                className="mt-1 accent-violet"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text">{paper.title}</p>
                <p className="truncate text-xs text-text-faint">
                  {paper.authors?.slice(0, 2).join(', ')} · {paper.year ?? 'n.d.'}
                </p>
              </div>
            </label>
          );
        })}
      </div>

      <div className="mb-6 flex items-center gap-3">
        <Button onClick={handleCompare} disabled={selected.length < MIN_PAPERS} loading={compare.isPending}>
          <GitCompareArrows size={15} /> Compare {selected.length || ''} papers
        </Button>
        {selected.length > 0 && selected.length < MIN_PAPERS && (
          <p className="text-xs text-text-faint">Pick at least {MIN_PAPERS} to compare.</p>
        )}
      </div>

      {compare.isPending && <Spinner label="Comparing these papers…" />}
      {compare.isError && <InlineError message={getErrorMessage(compare.error)} />}

      {compare.data && (
        <div className="space-y-4">
          <Card className="border-coral/30 bg-coral-soft/35 p-5">
            <h3 className="mb-2 flex items-center gap-1.5 font-display text-base font-semibold text-text">
              <Sparkles size={15} className="text-coral" /> Common ground
            </h3>
            <p className="text-sm leading-relaxed text-text-muted">{compare.data.commonGround}</p>
          </Card>
          <Card className="p-5">
            <h3 className="mb-2 font-display text-base font-semibold text-text">Key differences</h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-text-muted">
              {compare.data.keyDifferences.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="mb-2 flex items-center gap-1.5 font-display text-base font-semibold text-text"><ListOrdered size={15} className="text-teal" /> Suggested reading order</h3>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-text-muted">
              {compare.data.suggestedReadingOrder.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
          </Card>
        </div>
      )}
    </div>
  );
}
