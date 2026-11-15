import clsx from 'clsx';
import { forwardRef } from 'react';

export const Input = forwardRef(function Input({ className, error, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={clsx(
        'w-full h-10 rounded-lg border bg-ink-raised px-3 text-sm text-text placeholder:text-text-faint',
        'transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet/15',
        error ? 'border-danger' : 'border-border-strong focus:border-violet',
        className
      )}
      {...props}
    />
  );
});

export const TextArea = forwardRef(function TextArea({ className, error, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={clsx(
        'w-full rounded-lg border bg-ink-raised px-3 py-2 text-sm text-text placeholder:text-text-faint',
        'transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet/15',
        error ? 'border-danger' : 'border-border-strong focus:border-violet',
        className
      )}
      {...props}
    />
  );
});

export function Label({ children, className, ...props }) {
  return (
    <label className={clsx('mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-text-muted', className)} {...props}>
      {children}
    </label>
  );
}

export function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1 text-xs text-danger">{children}</p>;
}
