import clsx from 'clsx';
import { X } from 'lucide-react';

const toneClasses = {
  default: 'bg-ink-overlay text-text-muted border-border-strong',
  violet: 'bg-violet-soft text-violet-strong border-transparent',
  teal: 'bg-teal-soft text-teal border-transparent',
  coral: 'bg-coral-soft text-coral border-transparent',
};

export function Tag({ children, tone = 'default', onRemove, className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium',
        toneClasses[tone],
        className
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove tag ${children}`}
          className="rounded-full hover:bg-text/10 p-0.5"
        >
          <X size={11} />
        </button>
      )}
    </span>
  );
}
