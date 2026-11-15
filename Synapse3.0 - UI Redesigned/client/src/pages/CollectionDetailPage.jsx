import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { GraphCanvas } from '../components/graph/GraphCanvas';
import { PaperCard } from '../components/papers/PaperCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { PaperCardSkeleton, Skeleton } from '../components/ui/Skeleton';
import { useCollection } from '../hooks/useCollections';
import { useCollectionGraph } from '../hooks/useGraph';
import { usePapers } from '../hooks/usePapers';
import { getErrorMessage } from '../lib/axios';

export default function CollectionDetailPage() {
  const { id } = useParams();
  const collectionQuery = useCollection(id);
  const papersQuery = usePapers({ collection: id });
  const graphQuery = useCollectionGraph(id);

  if (collectionQuery.isError) {
    return <ErrorState message={getErrorMessage(collectionQuery.error)} onRetry={collectionQuery.refetch} />;
  }

  const collection = collectionQuery.data?.collection;
  const papers = papersQuery.data?.papers || [];

  return (
    <div>
      <Link to="/collections" className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text">
        <ArrowLeft size={14} /> All collections
      </Link>

      {collectionQuery.isLoading ? (
        <Skeleton className="mb-6 h-8 w-1/3" />
      ) : (
        <div className="mb-8">
          <p className="mb-2 font-mono-tight text-[10px] uppercase tracking-[0.18em] text-coral">Collection thread</p>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-text">{collection.name}</h1>
          {collection.description && <p className="mt-1 text-sm text-text-muted">{collection.description}</p>}
        </div>
      )}

      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-text">Citation graph</h2>
          <span className="font-mono-tight text-[10px] uppercase tracking-[0.14em] text-text-faint">live field</span>
        </div>
        <div className="surface-grid relative overflow-hidden rounded-card border border-border bg-ink-raised">
          {graphQuery.isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : graphQuery.isError ? (
            <div className="p-6">
              <ErrorState message={getErrorMessage(graphQuery.error)} onRetry={graphQuery.refetch} />
            </div>
          ) : graphQuery.data.nodes.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="Nothing to graph yet"
                description="Add papers to this collection to see how they cite each other."
              />
            </div>
          ) : (
            <GraphCanvas nodes={graphQuery.data.nodes} edges={graphQuery.data.edges} height={320} cooldownTicks={60} />
          )}
        </div>
      </div>

      <h2 className="mb-3 font-display text-base font-semibold text-text">Papers in this collection</h2>
      {papersQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <PaperCardSkeleton key={i} />
          ))}
        </div>
      ) : papers.length === 0 ? (
        <EmptyState
          title="No papers here yet"
          description="Save a paper from the dashboard, then add it to this collection from its detail page."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {papers.map((paper) => (
            <PaperCard key={paper.id} paper={paper} />
          ))}
        </div>
      )}
    </div>
  );
}
