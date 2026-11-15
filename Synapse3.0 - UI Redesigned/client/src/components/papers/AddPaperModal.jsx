import clsx from 'clsx';
import { FileText, Search, Upload } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Label, TextArea, FieldError } from '../ui/Input';
import { InlineError } from '../ui/ErrorState';
import { useLookupPaper, useSavePaper, useUploadPdf } from '../../hooks/usePapers';
import { getErrorMessage } from '../../lib/axios';

const emptyManual = { title: '', authors: '', abstract: '', year: '', venue: '', doi: '', arxivId: '', externalUrl: '' };

export function AddPaperModal({ open, onClose }) {
  const [tab, setTab] = useState('lookup');
  const [identifier, setIdentifier] = useState('');
  const [preview, setPreview] = useState(null);
  const [manual, setManual] = useState(emptyManual);
  const [manualErrors, setManualErrors] = useState({});
  const [savedPaperId, setSavedPaperId] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);

  const lookup = useLookupPaper();
  const save = useSavePaper();
  const uploadPdf = useUploadPdf(savedPaperId);

  function reset() {
    setTab('lookup');
    setIdentifier('');
    setPreview(null);
    setManual(emptyManual);
    setManualErrors({});
    setSavedPaperId(null);
    setPdfFile(null);
    lookup.reset();
    save.reset();
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleLookup(e) {
    e.preventDefault();
    if (!identifier.trim()) return;
    lookup.mutate(identifier, { onSuccess: (data) => setPreview(data.preview) });
  }

  function handleSavePreview() {
    save.mutate(preview, {
      onSuccess: (data) => {
        toast.success('Saved to your library.');
        setSavedPaperId(data.paper.id);
      },
    });
  }

  function validateManual() {
    const errs = {};
    if (!manual.title.trim()) errs.title = 'Title is required.';
    if (manual.year && Number.isNaN(Number(manual.year))) errs.year = 'Year must be a number.';
    setManualErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSaveManual(e) {
    e.preventDefault();
    if (!validateManual()) return;
    save.mutate(
      {
        title: manual.title.trim(),
        authors: manual.authors
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        abstract: manual.abstract.trim(),
        year: manual.year ? Number(manual.year) : null,
        venue: manual.venue.trim(),
        doi: manual.doi.trim(),
        arxivId: manual.arxivId.trim(),
        externalUrl: manual.externalUrl.trim(),
      },
      {
        onSuccess: (data) => {
          toast.success('Saved to your library.');
          setSavedPaperId(data.paper.id);
        },
      }
    );
  }

  function handleUploadPdf() {
    if (!pdfFile) return;
    uploadPdf.mutate(pdfFile, {
      onSuccess: () => {
        toast.success('PDF attached.');
        handleClose();
      },
    });
  }

  const savedTitle = preview?.title || manual.title;

  return (
    <Modal open={open} onClose={handleClose} title="Add a paper" maxWidth="max-w-xl">
      {savedPaperId ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg border border-teal/30 bg-teal-soft px-3 py-2.5 text-sm text-teal">
            <FileText size={16} className="mt-0.5 shrink-0" />
            <span>
              <strong>{savedTitle}</strong> is in your library. Want to attach the PDF now for deeper AI
              analysis?
            </span>
          </div>
          <div>
            <Label htmlFor="pdf-upload">PDF file (optional)</Label>
            <input
              id="pdf-upload"
              type="file"
              accept="application/pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-violet-soft file:px-3 file:py-2 file:text-sm file:font-medium file:text-violet-strong hover:file:bg-violet-soft/80"
            />
            {uploadPdf.isError && <div className="mt-2"><InlineError message={getErrorMessage(uploadPdf.error)} /></div>}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={handleClose}>
              Skip for now
            </Button>
            <Button onClick={handleUploadPdf} disabled={!pdfFile} loading={uploadPdf.isPending}>
              <Upload size={15} /> Upload PDF
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4 flex gap-1 rounded-lg bg-ink p-1">
            <button
              onClick={() => setTab('lookup')}
              className={clsx(
                'flex-1 rounded-md py-2 text-sm font-medium transition-colors',
                tab === 'lookup' ? 'bg-ink-raised text-text shadow-sm' : 'text-text-muted hover:text-text'
              )}
            >
              Paste a DOI / arXiv / title
            </button>
            <button
              onClick={() => setTab('manual')}
              className={clsx(
                'flex-1 rounded-md py-2 text-sm font-medium transition-colors',
                tab === 'manual' ? 'bg-ink-raised text-text shadow-sm' : 'text-text-muted hover:text-text'
              )}
            >
              Enter manually
            </button>
          </div>

          {tab === 'lookup' ? (
            <div className="space-y-4">
              <form onSubmit={handleLookup} className="flex gap-2">
                <Input
                  autoFocus
                  placeholder="10.1145/... or arXiv:1706.03762 or a paper title"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
                <Button type="submit" variant="secondary" loading={lookup.isPending}>
                  <Search size={15} /> Look up
                </Button>
              </form>

              {lookup.isError && <InlineError message={getErrorMessage(lookup.error)} />}

              {preview && (
                <div className="rounded-lg border border-border-strong bg-ink p-4">
                  <h4 className="mb-1 font-display text-sm font-semibold text-text">{preview.title}</h4>
                  <p className="mb-1 text-xs text-text-muted line-clamp-1">{preview.authors?.join(', ')}</p>
                  <p className="mb-2 font-mono-tight text-xs text-text-faint">
                    {preview.year ?? 'Year unknown'}
                    {preview.venue ? ` · ${preview.venue}` : ''}
                  </p>
                  <p className="mb-3 text-sm text-text-muted line-clamp-3">{preview.abstract}</p>
                  {save.isError && <div className="mb-3"><InlineError message={getErrorMessage(save.error)} /></div>}
                  <div className="flex justify-end">
                    <Button size="sm" onClick={handleSavePreview} loading={save.isPending}>
                      Save paper
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSaveManual} className="space-y-3">
              <div>
                <Label htmlFor="m-title">Title</Label>
                <Input
                  id="m-title"
                  value={manual.title}
                  onChange={(e) => setManual({ ...manual, title: e.target.value })}
                  error={manualErrors.title}
                />
                <FieldError>{manualErrors.title}</FieldError>
              </div>
              <div>
                <Label htmlFor="m-authors">Authors (comma-separated)</Label>
                <Input
                  id="m-authors"
                  value={manual.authors}
                  onChange={(e) => setManual({ ...manual, authors: e.target.value })}
                  placeholder="Ada Lovelace, Alan Turing"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="m-year">Year</Label>
                  <Input
                    id="m-year"
                    value={manual.year}
                    onChange={(e) => setManual({ ...manual, year: e.target.value })}
                    error={manualErrors.year}
                  />
                  <FieldError>{manualErrors.year}</FieldError>
                </div>
                <div>
                  <Label htmlFor="m-venue">Venue</Label>
                  <Input id="m-venue" value={manual.venue} onChange={(e) => setManual({ ...manual, venue: e.target.value })} />
                </div>
              </div>
              <div>
                <Label htmlFor="m-abstract">Abstract</Label>
                <TextArea
                  id="m-abstract"
                  rows={3}
                  value={manual.abstract}
                  onChange={(e) => setManual({ ...manual, abstract: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="m-doi">DOI</Label>
                  <Input id="m-doi" value={manual.doi} onChange={(e) => setManual({ ...manual, doi: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="m-arxiv">arXiv ID</Label>
                  <Input id="m-arxiv" value={manual.arxivId} onChange={(e) => setManual({ ...manual, arxivId: e.target.value })} />
                </div>
              </div>
              {save.isError && <InlineError message={getErrorMessage(save.error)} />}
              <div className="flex justify-end pt-1">
                <Button type="submit" loading={save.isPending}>
                  Save paper
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </Modal>
  );
}
