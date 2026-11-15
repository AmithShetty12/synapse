import clsx from 'clsx';

export function Card({ className, children, ...props }) {
  return (
    <div
      className={clsx(
        'rounded-card border border-border bg-ink-raised shadow-[0_12px_28px_-24px_var(--text)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
