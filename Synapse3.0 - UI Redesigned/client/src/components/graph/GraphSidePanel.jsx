import { ExternalLink, Loader2, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';
import { InlineError } from '../ui/ErrorState';
import { getErrorMessage } from '../../lib/axios';

export function GraphSidePanel({ selection, onClose, onExpand, onSave, expandState, saveState, explainState }) {
  if (!selection) return null;

  return (
    <aside className="absolute bottom-3 left-3 right-3 z-10 max-h-[42vh] overflow-y-auto rounded-card border border-border bg-ink-raised/95 p-4 shadow-xl backdrop-blur sm:bottom-auto sm:left-auto sm:right-4 sm:top-4 sm:w-80 sm:max-h-[calc(100%-2rem)]">
      <div className="mb-3 flex items-start justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-text">
          {selection.type === 'edge' ? 'Citation connection' : selection.node.isSaved ? 'Saved paper' : 'Not yet saved'}
        </h3>
        <button onClick={onClose} aria-label="Close panel" className="text-text-faint hover:text-text">
          <X size={16} />
        </button>
      </div>

      {selection.type === 'node' && (
        <NodePanel selection={selection} onExpand={onExpand} onSave={onSave} expandState={expandState} saveState={saveState} />
      )}

      {selection.type === 'edge' && <EdgePanel selection={selection} explainState={explainState} />}
    </aside>
  );
}

function NodePanel({ selection, onExpand, onSave, expandState, saveState }) {
  const { node } = selection;
  return (
    <div>
      <h4 className="mb-1 text-sm font-semibold leading-snug text-text">{node.title}</h4>
      <p className="mb-1 text-xs text-text-muted line-clamp-2">{node.authors?.join(', ')}</p>
      <p className="mb-3 font-mono-tight text-xs text-text-faint">
        {node.year ?? 'Year unknown'} · {node.citationCount ?? 0} citations
      </p>

      {node.tags?.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {node.tags.map((t) => (
            <span key={t} className="rounded-full bg-violet-soft px-2 py-0.5 text-xs text-violet-strong">
              {t}
            </span>
          ))}
        </div>
      )}

      {expandState?.isError && <div className="mb-2"><InlineError message={getErrorMessage(expandState.error)} /></div>}
      {saveState?.isError && <div className="mb-2"><InlineError message={getErrorMessage(saveState.error)} /></div>}

      <div className="flex flex-col gap-2">
        {node.isSaved ? (
          <Link to={`/papers/${node.id}`}>
            <Button variant="secondary" size="sm" className="w-full">
              View paper detail <ExternalLink size={13} />
            </Button>
          </Link>
        ) : (
          <Button size="sm" className="w-full" onClick={() => onSave(node)} loading={saveState?.isPending}>
            Save to library
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => onExpand(node)}
          loading={expandState?.isPending}
        >
          Expand citations
        </Button>
      </div>
    </div>
  );
}

function EdgePanel({ selection, explainState }) {
  const { citing, cited } = selection;
  return (
    <div>
      <p className="mb-1 text-xs text-text-muted">
        <span className="font-medium text-text">{citing?.title || 'This paper'}</span> cites
      </p>
      <p className="mb-3 text-xs font-medium text-text">{cited?.title || 'this paper'}</p>

      <div className="rounded-lg border border-coral/30 bg-coral-soft px-3 py-2.5">
        <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-coral">
          <Sparkles size={13} /> Connection explanation
        </p>
        {explainState?.isPending && (
          <p className="flex items-center gap-1.5 text-sm text-text-muted">
            <Loader2 size={13} className="animate-spin" /> Thinking about the connection…
          </p>
        )}
        {explainState?.isError && <InlineError message={getErrorMessage(explainState.error)} />}
        {explainState?.data?.explanation && (
          <p className="text-sm leading-relaxed text-text">{explainState.data.explanation}</p>
        )}
      </div>
    </div>
  );
}
