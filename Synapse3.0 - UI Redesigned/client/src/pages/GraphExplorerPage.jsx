import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { GraphCanvas } from '../components/graph/GraphCanvas';
import { GraphFilterBar } from '../components/graph/GraphFilterBar';
import { GraphSidePanel } from '../components/graph/GraphSidePanel';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { Spinner } from '../components/ui/Spinner';
import { SynapseMark } from '../components/ui/SynapseMark';
import { useClusterLabel, useExplainConnection } from '../hooks/useAi';
import { useGraph } from '../hooks/useGraph';
import { useExpandPaper, useSavePaper } from '../hooks/usePapers';
import { useUIStore } from '../store/uiStore';

const MAX_COMFORTABLE_NODES = 60;

export default function GraphExplorerPage() {
  const { paperId } = useParams();
  const navigate = useNavigate();
  const graphQuery = useGraph(paperId, 1);
  const expandPaper = useExpandPaper();
  const savePaper = useSavePaper();
  const explainConnection = useExplainConnection();
  const clusterLabel = useClusterLabel();
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);

  const [nodesMap, setNodesMap] = useState(new Map());
  const [edgesMap, setEdgesMap] = useState(new Map());
  const [selection, setSelection] = useState(null);
  const [yearRange, setYearRange] = useState(null);
  const [activeTag, setActiveTag] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [clusterResult, setClusterResult] = useState(null);
  const [hasAutoExpanded, setHasAutoExpanded] = useState(false);

  useEffect(() => {
    if (!graphQuery.data) return;
    setNodesMap((prev) => {
      const next = new Map(prev);
      graphQuery.data.nodes.forEach((n) => next.set(n.id, n));
      return next;
    });
    setEdgesMap((prev) => {
      const next = new Map(prev);
      graphQuery.data.edges.forEach((e) => next.set(e.id, e));
      return next;
    });
  }, [graphQuery.data]);

  // Auto-expand the focal paper once so a freshly-opened graph isn't a lone dot.
  useEffect(() => {
    if (hasAutoExpanded || !graphQuery.data) return;
    if (graphQuery.data.edges.length === 0) {
      setHasAutoExpanded(true);
      expandPaper.mutate(paperId, {
        onSuccess: (data) => mergeExpansion(data),
      });
    } else {
      setHasAutoExpanded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphQuery.data]);

  useEffect(() => {
    if (!yearRange) {
      const years = Array.from(nodesMap.values()).map((n) => n.year).filter(Boolean);
      if (years.length) setYearRange([Math.min(...years), Math.max(...years)]);
    }
  }, [nodesMap, yearRange]);

  function mergeExpansion(data) {
    setNodesMap((prev) => {
      const next = new Map(prev);
      data.nodes.forEach((n) => next.set(n.id, n));
      return next;
    });
    setEdgesMap((prev) => {
      const next = new Map(prev);
      data.edges.forEach((e) => next.set(e.id, e));
      return next;
    });
    if (data.message) toast(data.message);
  }

  function handleExpand(node) {
    if (nodesMap.size >= MAX_COMFORTABLE_NODES) {
      const proceed = window.confirm(
        `This graph already has ${nodesMap.size} nodes. Expanding further can make the layout hard to read — load more anyway?`
      );
      if (!proceed) return;
    }
    expandPaper.mutate(node.id, {
      onSuccess: (data) => {
        mergeExpansion(data);
        if (data.nodes.length === 0 && !data.message) {
          toast('No new connections found — this paper may already be fully expanded.');
        }
      },
    });
  }

  function handleSave(node) {
    savePaper.mutate(
      { semanticScholarId: node.semanticScholarId, title: node.title, authors: node.authors, year: node.year },
      {
        onSuccess: () => {
          toast.success('Saved to your library.');
          setNodesMap((prev) => {
            const next = new Map(prev);
            next.set(node.id, { ...node, isSaved: true });
            return next;
          });
          setSelection((sel) => (sel?.node?.id === node.id ? { ...sel, node: { ...node, isSaved: true } } : sel));
        },
      }
    );
  }

  function handleNodeClick(node) {
    setSelection({ type: 'node', node });
  }

  function handleLinkClick(link) {
    const sourceId = link.source?.id ?? link.source;
    const targetId = link.target?.id ?? link.target;
    const citing = nodesMap.get(sourceId);
    const cited = nodesMap.get(targetId);
    setSelection({ type: 'edge', citing, cited });
    if (citing && cited) {
      explainConnection.mutate({ citingPaperId: citing.id, citedPaperId: cited.id });
    }
  }

  const nodes = useMemo(() => Array.from(nodesMap.values()), [nodesMap]);
  const edges = useMemo(() => Array.from(edgesMap.values()), [edgesMap]);

  const allTags = useMemo(() => {
    const set = new Set();
    nodes.forEach((n) => n.tags?.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [nodes]);

  const mutedIds = useMemo(() => {
    if (!yearRange) return new Set();
    const muted = new Set();
    nodes.forEach((n) => {
      const failsYear = n.year && (n.year < yearRange[0] || n.year > yearRange[1]);
      const failsTag = activeTag && !n.tags?.includes(activeTag);
      const failsSaved = savedOnly && !n.isSaved;
      if (failsYear || failsTag || failsSaved) muted.add(n.id);
    });
    return muted;
  }, [nodes, yearRange, activeTag, savedOnly]);

  function handleLabelCluster() {
    const visibleIds = nodes.filter((n) => !mutedIds.has(n.id)).map((n) => n.id);
    if (visibleIds.length === 0) {
      toast.error('No visible nodes to label — adjust your filters first.');
      return;
    }
    clusterLabel.mutate(visibleIds, {
      onSuccess: (data) => setClusterResult(data),
      onError: () => setClusterResult(null),
    });
  }

  if (graphQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <Spinner label="Loading the citation graph…" />
      </div>
    );
  }

  if (graphQuery.isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink px-4">
        <ErrorState message="Couldn't load this paper's graph." onRetry={graphQuery.refetch} />
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-ink">
      <div className="absolute left-4 bottom-4 z-10 flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={14} /> Back
        </Button>
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-ink-raised/90 px-3 py-1.5 text-xs text-text-muted backdrop-blur">
          <SynapseMark size={14} /> {nodes.length} nodes · {edges.length} edges
        </div>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="rounded-full border border-border bg-ink-raised/90 p-2 text-text-muted backdrop-blur hover:text-text"
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>

      {clusterResult && (
        <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-card border border-coral/30 bg-coral-soft px-4 py-2.5 text-center shadow-lg">
          <p className="font-display text-sm font-semibold text-coral">{clusterResult.label}</p>
          <p className="text-xs text-text-muted">{clusterResult.description}</p>
        </div>
      )}

      {yearRange && (
        <GraphFilterBar
          yearRange={yearRange}
          onYearRangeChange={setYearRange}
          minYear={Math.min(...nodes.map((n) => n.year || yearRange[0]))}
          maxYear={Math.max(...nodes.map((n) => n.year || yearRange[1]))}
          tags={allTags}
          activeTag={activeTag}
          onTagChange={setActiveTag}
          savedOnly={savedOnly}
          onSavedOnlyChange={setSavedOnly}
          onLabelCluster={handleLabelCluster}
          clusterState={clusterLabel}
        />
      )}

      <GraphSidePanel
        selection={selection}
        onClose={() => setSelection(null)}
        onExpand={handleExpand}
        onSave={handleSave}
        expandState={expandPaper}
        saveState={savePaper}
        explainState={explainConnection}
      />

      <GraphCanvas
        nodes={nodes}
        edges={edges}
        onNodeClick={handleNodeClick}
        onLinkClick={handleLinkClick}
        mutedIds={mutedIds}
        focusedId={paperId}
        height={typeof window !== 'undefined' ? window.innerHeight : 700}
      />

      <Link
        to={`/papers/${paperId}`}
        className="absolute right-4 bottom-4 z-10 rounded-full border border-border bg-ink-raised/90 px-3 py-1.5 text-xs text-text-muted backdrop-blur hover:text-text"
      >
        View focal paper detail
      </Link>
    </div>
  );
}
