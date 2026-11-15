import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import { forwardRef } from 'react';

const variants = {
  primary: 'bg-violet text-white shadow-[0_4px_12px_-5px_var(--violet)] hover:-translate-y-0.5 hover:bg-violet-strong disabled:hover:translate-y-0 disabled:hover:bg-violet',
  secondary:
    'bg-ink-raised text-text border border-border-strong hover:-translate-y-0.5 hover:border-violet hover:text-violet',
  ghost: 'bg-transparent text-text-muted hover:bg-ink-overlay hover:text-text',
  danger: 'bg-transparent text-danger border border-danger/40 hover:bg-danger/10',
};

const sizes = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

export const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, disabled, className, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
});
