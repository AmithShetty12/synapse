import { ArrowUpRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../ui/Card';
import { Tag } from '../ui/Tag';

export function PaperCard({ paper }) {
  return (
    <Card className="group flex h-full flex-col p-5 transition-all hover:-translate-y-1 hover:border-violet/55 hover:shadow-[0_18px_30px_-22px_var(--violet)]">
      <Link to={`/papers/${paper.id}`} className="flex-1">
        <div className="mb-4 flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold leading-snug text-text line-clamp-2">
            {paper.title}
          </h3>
          <span className="flex shrink-0 items-center gap-2 text-text-faint">
            {paper.pdfUrl && <FileText size={15} className="text-teal" aria-label="PDF attached" />}
            <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
        <p className="mb-1 text-xs text-text-muted line-clamp-1">
          {paper.authors?.slice(0, 3).join(', ')}
          {paper.authors?.length > 3 ? ', et al.' : ''}
        </p>
        <p className="mb-4 font-mono-tight text-[11px] uppercase tracking-[0.08em] text-text-faint">
          {paper.year ?? 'Year unknown'}
          {paper.venue ? ` · ${paper.venue}` : ''}
        </p>
        <p className="mb-3 text-sm text-text-muted line-clamp-3">
          {paper.aiSummary || paper.abstract || 'No abstract available yet.'}
        </p>
      </Link>
      {paper.tags?.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-1.5">
          {paper.tags.slice(0, 4).map((tag) => (
            <Tag key={tag} tone="violet">
              {tag}
            </Tag>
          ))}
        </div>
      )}
    </Card>
  );
}
