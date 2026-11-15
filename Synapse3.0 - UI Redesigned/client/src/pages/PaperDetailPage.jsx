import { Check, Download, ExternalLink, GitBranch, Plus, Sparkles, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ErrorState, InlineError } from '../components/ui/ErrorState';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { Spinner } from '../components/ui/Spinner';
import { Tag } from '../components/ui/Tag';
import { useSuggestTags, useSummarizePaper } from '../hooks/useAi';
import { useAddPaperToCollection, useCollections, useRemovePaperFromCollection } from '../hooks/useCollections';
import {
  useDeletePaper,
  usePaper,
  useRemovePdf,
  useUpdatePaper,
  useUploadPdf,
} from '../hooks/usePapers';
import { getErrorMessage } from '../lib/axios';

export default function PaperDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = usePaper(id);
  const updatePaper = useUpdatePaper(id);
  const deletePaper = useDeletePaper();
  const uploadPdf = useUploadPdf(id);
  const removePdf = useRemovePdf(id);
  const summarize = useSummarizePaper(id);
  const suggestTags = useSuggestTags();
  const { data: collectionsData } = useCollections();
  const addToCollection = useAddPaperToCollection();
  const removeFromCollection = useRemovePaperFromCollection();

  const [newTag, setNewTag] = useState('');
  const [newNote, setNewNote] = useState('');
  const [suggestedTags, setSuggestedTags] = useState([]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (isError) {
    return <ErrorState message={getErrorMessage(error)} onRetry={refetch} />;
  }

  const paper = data.paper;

  function addTag(tag) {
    const clean = tag.trim().toLowerCase();
    if (!clean || paper.tags.includes(clean)) return;
    updatePaper.mutate({ tags: [...paper.tags, clean] });
    setSuggestedTags((prev) => prev.filter((t) => t !== clean));
  }

  function removeTag(tag) {
    updatePaper.mutate({ tags: paper.tags.filter((t) => t !== tag) });
  }

  function handleAddNote(e) {
    e.preventDefault();
    if (!newNote.trim()) return;
    updatePaper.mutate({ addNote: newNote.trim() }, { onSuccess: () => setNewNote('') });
  }

  function handleUploadPdf(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadPdf.mutate(file, {
      onSuccess: () => toast.success('PDF attached — AI analysis will now use the full document.'),
    });
  }

  function handleDelete() {
    if (!window.confirm('Remove this paper from your library? The paper stays available in the citation graph.')) return;
    deletePaper.mutate(id, { onSuccess: () => navigate('/dashboard') });
  }

  function handleSuggestTags() {
    suggestTags.mutate(id, {
      onSuccess: (data) => setSuggestedTags(data.tags.filter((t) => !paper.tags.includes(t))),
    });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 font-mono-tight text-[10px] uppercase tracking-[0.18em] text-coral">Saved work</p>
          <h1 className="max-w-3xl font-display text-3xl font-semibold leading-tight tracking-[-0.03em] text-text">{paper.title}</h1>
          <p className="mt-1 text-sm text-text-muted">
            {paper.authors?.join(', ') || 'Unknown authors'}
          </p>
          <p className="mt-0.5 font-mono-tight text-xs text-text-faint">
            {paper.year ?? 'Year unknown'}
            {paper.venue ? ` · ${paper.venue}` : ''}
            {paper.doi ? ` · DOI: ${paper.doi}` : ''}
            {paper.arxivId ? ` · arXiv:${paper.arxivId}` : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate(`/graph/${paper.id}`)}>
            <GitBranch size={15} /> Explore in graph
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={handleDelete}
            loading={deletePaper.isPending}
            aria-label="Remove paper from library"
            title="Remove from library"
          >
            <Trash2 size={15} />
          </Button>
        </div>
      </div>

      {updatePaper.isError && (
        <div className="mb-5">
          <InlineError message={getErrorMessage(updatePaper.error)} />
        </div>
      )}

      {paper.externalUrl && (
        <a
          href={paper.externalUrl}
          target="_blank"
          rel="noreferrer"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-violet hover:underline"
        >
          View source <ExternalLink size={13} />
        </a>
      )}

      <Card className="mb-5 border-coral/30 bg-coral-soft/25 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 font-display text-base font-semibold text-text">
            <Sparkles size={16} className="text-coral" /> AI summary
          </h2>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => summarize.mutate(Boolean(paper.aiSummary))}
            loading={summarize.isPending}
          >
            {paper.aiSummary ? 'Regenerate' : 'Generate summary'}
          </Button>
        </div>

        {summarize.isPending && <Spinner label="Analyzing this paper…" size={30} />}
        {summarize.isError && <InlineError message={getErrorMessage(summarize.error)} />}

        {!summarize.isPending && (summarize.data?.summary || paper.aiSummary) && (
          <>
            <p className="mb-3 text-sm leading-relaxed text-text">
              {summarize.data?.summary || paper.aiSummary}
            </p>
            {(summarize.data?.keyContributions || paper.aiKeyContributions)?.length > 0 && (
              <>
                <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text-faint">
                  Key contributions
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm text-text-muted">
                  {(summarize.data?.keyContributions || paper.aiKeyContributions).map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}

        {!summarize.isPending && !summarize.data?.summary && !paper.aiSummary && !summarize.isError && (
          <p className="text-sm text-text-muted">
            No AI summary yet.{' '}
            {paper.pdfUrl
              ? "Generate one — since you've uploaded the PDF, it'll be based on the full paper."
              : 'Generate one from the abstract, or attach a PDF below first for deeper analysis.'}
          </p>
        )}
      </Card>

      <Card className="mb-5 p-5">
        <h2 className="mb-3 font-display text-base font-semibold text-text">Abstract</h2>
        <p className="text-sm leading-relaxed text-text-muted">{paper.abstract || 'No abstract available.'}</p>
      </Card>

      <Card className="mb-5 p-5">
        <h2 className="mb-3 font-display text-base font-semibold text-text">PDF</h2>
        {paper.pdfUrl ? (
  <div>
    <div className="mb-2 flex items-center justify-between">
      <a
        href={paper.pdfUrl}
        download
        className="flex items-center gap-2 text-sm text-violet hover:underline"
      >
        <Download size={16} /> Download PDF
      </a>

      <button
        onClick={() => removePdf.mutate()}
        disabled={removePdf.isPending}
        className="text-xs text-danger hover:underline disabled:opacity-50"
      >
        Remove PDF
      </button>
    </div>

    <div className="overflow-hidden rounded-lg border border-border-strong">
      <embed
        src={paper.pdfUrl}
        type="application/pdf"
        className="h-[480px] w-full"
      />
    </div>
  </div>
) : (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong px-3 py-4 text-sm text-text-muted hover:border-violet hover:text-violet">
            <Upload size={16} />
            Attach the PDF for deeper AI analysis
            <input type="file" accept="application/pdf" className="hidden" onChange={handleUploadPdf} />
          </label>
        )}
        {uploadPdf.isError && <div className="mt-2"><InlineError message={getErrorMessage(uploadPdf.error)} /></div>}
        {removePdf.isError && <div className="mt-2"><InlineError message={getErrorMessage(removePdf.error)} /></div>}
      </Card>

      <Card className="mb-5 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-text">Tags</h2>
          <Button size="sm" variant="ghost" onClick={handleSuggestTags} loading={suggestTags.isPending}>
            <Sparkles size={14} className="text-coral" /> Suggest tags
          </Button>
        </div>
        {suggestTags.isError && <div className="mb-2"><InlineError message={getErrorMessage(suggestTags.error)} /></div>}
        <div className="mb-3 flex flex-wrap gap-2">
          {paper.tags.map((tag) => (
            <Tag key={tag} tone="violet" onRemove={() => removeTag(tag)}>
              {tag}
            </Tag>
          ))}
          {paper.tags.length === 0 && <p className="text-sm text-text-faint">No tags yet.</p>}
        </div>
        {suggestedTags.length > 0 && (
          <div className="mb-3">
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-text-faint">AI suggested</p>
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map((tag) => (
                <button key={tag} onClick={() => addTag(tag)}>
                  <Tag tone="coral">+ {tag}</Tag>
                </button>
              ))}
            </div>
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTag(newTag);
            setNewTag('');
          }}
          className="flex gap-2"
        >
          <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Add a tag" className="h-9" />
          <Button type="submit" size="sm" variant="secondary">
            <Plus size={14} />
          </Button>
        </form>
      </Card>

      <Card className="mb-5 p-5">
        <h2 className="mb-3 font-display text-base font-semibold text-text">Collections</h2>
        {(collectionsData?.collections?.length || 0) === 0 ? (
          <p className="text-sm text-text-faint">
            You don't have any collections yet.{' '}
            <Link to="/collections" className="text-violet hover:underline">
              Create one
            </Link>{' '}
            to start grouping papers.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {collectionsData.collections.map((c) => {
              const isIn = paper.collections?.some((pc) => String(pc) === String(c.id));
              return (
                <button
                  key={c.id}
                  onClick={() =>
                    isIn
                      ? removeFromCollection.mutate({ collectionId: c.id, paperId: id })
                      : addToCollection.mutate({ collectionId: c.id, paperId: id })
                  }
                  className={
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ' +
                    (isIn
                      ? 'border-transparent bg-violet-soft text-violet-strong'
                      : 'border-border-strong text-text-muted hover:border-violet hover:text-violet')
                  }
                >
                  {isIn ? <Check size={12} /> : <Plus size={12} />}
                  {c.name}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-display text-base font-semibold text-text">Notes</h2>
        <div className="mb-4 space-y-3">
          {paper.notes.length === 0 && <p className="text-sm text-text-faint">No notes yet. Jot one down below.</p>}
          {paper.notes.map((note) => (
            <div key={note._id} className="rounded-lg border border-border-strong px-3 py-2.5">
              <p className="text-sm text-text">{note.content}</p>
              <p className="mt-1 font-mono-tight text-xs text-text-faint">
                {new Date(note.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
        <form onSubmit={handleAddNote} className="flex gap-2">
          <Input
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Add a note about this paper"
          />
          <Button type="submit" variant="secondary" loading={updatePaper.isPending}>
            Add note
          </Button>
        </form>
      </Card>
    </div>
  );
}
