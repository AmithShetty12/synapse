import { ArrowUpRight, Library, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState, InlineError } from '../components/ui/ErrorState';
import { FieldError, Input, Label, TextArea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { useCollections, useCreateCollection, useDeleteCollection } from '../hooks/useCollections';
import { getErrorMessage } from '../lib/axios';

export default function CollectionsPage() {
  const { data, isLoading, isError, error, refetch } = useCollections();
  const createCollection = useCreateCollection();
  const deleteCollection = useDeleteCollection();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState('');

  function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('Give your collection a name.');
      return;
    }
    createCollection.mutate(
      { name: name.trim(), description: description.trim() },
      {
        onSuccess: () => {
          setModalOpen(false);
          setName('');
          setDescription('');
        },
      }
    );
  }

  function handleDelete(id, e) {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this collection? Papers stay in your library.')) return;
    deleteCollection.mutate(id);
  }

  const collections = data?.collections || [];

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 font-mono-tight text-[10px] uppercase tracking-[0.18em] text-coral">Curated threads</p>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-text">Collections</h2>
          <p className="mt-2 text-sm text-text-muted">Group papers by project, theme, or reading list.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={16} /> New collection
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-card" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={refetch} />
      ) : collections.length === 0 ? (
        <EmptyState
          title="No collections yet"
          description="Collections group your saved papers by project or theme — and each one gets its own mini citation graph."
          action={
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={16} /> Create your first collection
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <Link key={c.id} to={`/collections/${c.id}`}>
              <Card className="group relative h-full overflow-hidden p-5 transition-all hover:-translate-y-1 hover:border-violet/50 hover:shadow-[0_18px_30px_-22px_var(--violet)]">
                <span className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-violet-soft text-violet-strong">
                  <Library size={16} />
                </span>
                <ArrowUpRight className="absolute right-5 top-5 text-text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" size={17} />
                <h3 className="mb-1 font-display text-lg font-semibold text-text">{c.name}</h3>
                <p className="mb-3 text-sm text-text-muted line-clamp-2">{c.description || 'No description.'}</p>
                <p className="font-mono-tight text-xs text-text-faint">
                  {c.paperCount} {c.paperCount === 1 ? 'paper' : 'papers'}
                </p>
                <button
                  onClick={(e) => handleDelete(c.id, e)}
                  aria-label={`Delete collection ${c.name}`}
                  className="absolute right-11 top-4 rounded-md p-1 text-text-faint opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New collection">
        <form onSubmit={handleCreate} className="space-y-4">
          {createCollection.isError && <InlineError message={getErrorMessage(createCollection.error)} />}
          <div>
            <Label htmlFor="c-name">Name</Label>
            <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} error={nameError} />
            <FieldError>{nameError}</FieldError>
          </div>
          <div>
            <Label htmlFor="c-description">Description (optional)</Label>
            <TextArea id="c-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={createCollection.isPending}>
              Create collection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
