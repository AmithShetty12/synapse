import { BookOpen, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AddPaperModal } from '../components/papers/AddPaperModal';
import { PaperCard } from '../components/papers/PaperCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Input } from '../components/ui/Input';
import { PaperCardSkeleton } from '../components/ui/Skeleton';
import { useCollections } from '../hooks/useCollections';
import { usePapers } from '../hooks/usePapers';
import { getErrorMessage } from '../lib/axios';

export default function DashboardPage() {
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [year, setYear] = useState('');
  const [collection, setCollection] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const filters = useMemo(
    () => ({
      search: search || undefined,
      tag: tag || undefined,
      year: year || undefined,
      collection: collection || undefined,
    }),
    [search, tag, year, collection]
  );

  const { data, isLoading, isError, error, refetch } = usePapers(filters);
  const { data: collectionsData } = useCollections();

  const papers = data?.papers || [];
  const allTags = useMemo(() => {
    const set = new Set();
    papers.forEach((p) => p.tags?.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [papers]);
  const allYears = useMemo(() => {
    const set = new Set();
    papers.forEach((p) => p.year && set.add(p.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [papers]);

  const hasActiveFilters = search || tag || year || collection;

  function clearFilters() {
    setSearch('');
    setTag('');
    setYear('');
    setCollection('');
  }

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 font-mono-tight text-[10px] uppercase tracking-[0.18em] text-coral">Your research field</p>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-text">The library, in motion.</h2>
          <p className="mt-2 max-w-xl text-sm text-text-muted">
            Search, filter, and keep the threads you want close. {papers.length ? `${papers.length} papers are currently in view.` : 'Start with one paper and let the map grow.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-lg border border-border bg-ink-raised px-3 py-2 text-xs text-text-muted sm:flex">
            <BookOpen size={14} className="text-teal" /> {papers.length} saved works
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add paper
          </Button>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-lg">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-faint" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your library by title, author, or abstract"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-text-faint">
          <SlidersHorizontal size={14} />
          <span>{hasActiveFilters ? 'Filters active' : 'Browse by signal'}</span>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-56">
          <div className="rounded-card border border-border bg-ink-raised p-4 shadow-[0_12px_28px_-24px_var(--text)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text">Filters</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-violet hover:underline">
                  <X size={12} /> Clear
                </button>
              )}
            </div>

            <div className="mb-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-text-faint">Collection</p>
              <select
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-ink-raised px-2.5 py-1.5 text-sm text-text"
              >
                <option value="">All collections</option>
                {collectionsData?.collections?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-text-faint">Year</p>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-lg border border-border-strong bg-ink-raised px-2.5 py-1.5 text-sm text-text"
              >
                <option value="">Any year</option>
                {allYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-text-faint">Tags</p>
              {allTags.length === 0 ? (
                <p className="text-xs text-text-faint">No tags yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {allTags.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTag(tag === t ? '' : t)}
                      className={
                        'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ' +
                        (tag === t
                          ? 'border-transparent bg-violet-soft text-violet-strong'
                          : 'border-border-strong text-text-muted hover:border-violet')
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>

        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <PaperCardSkeleton key={i} />
              ))}
            </div>
          ) : isError ? (
            <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
          ) : papers.length === 0 ? (
            hasActiveFilters ? (
              <EmptyState
                title="No papers match those filters"
                description="Try clearing a filter or searching for something else."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="Your library is empty"
                description="Save your first paper by pasting a DOI, an arXiv ID, or a title — or enter one manually. Synapse will fetch the metadata and start building your citation graph from there."
                action={
                  <Button onClick={() => setModalOpen(true)}>
                    <Plus size={16} /> Add your first paper
                  </Button>
                }
              />
            )
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {papers.map((paper) => (
                <PaperCard key={paper.id} paper={paper} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddPaperModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
