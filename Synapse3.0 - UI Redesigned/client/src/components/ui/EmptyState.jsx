import { SynapseMark } from './SynapseMark';

export function EmptyState({ title, description, action, icon }) {
  return (
    <div className="surface-grid flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-border-strong bg-ink-raised/60 px-6 py-16 text-center">
      {icon ?? <span className="signal-pulse"><SynapseMark size={44} className="opacity-70" /></span>}
      <h3 className="font-display text-lg font-semibold text-text">{title}</h3>
      {description && <p className="max-w-sm text-sm text-text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
