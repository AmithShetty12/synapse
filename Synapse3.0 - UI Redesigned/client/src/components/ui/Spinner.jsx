import { SynapseMark } from './SynapseMark';

export function Spinner({ label = 'Loading…', size = 40 }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-text-muted">
      <SynapseMark size={size} pulse />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

export function InlineSpinner({ size = 16, className = '' }) {
  return <SynapseMark size={size} pulse className={className} />;
}
