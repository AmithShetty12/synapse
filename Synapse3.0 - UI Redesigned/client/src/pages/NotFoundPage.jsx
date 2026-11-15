import { Link } from 'react-router-dom';
import { SynapseMark } from '../components/ui/SynapseMark';

export default function NotFoundPage() {
  return (
    <div className="surface-grid flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-ink px-4 text-center">
      <SynapseMark size={48} className="opacity-70" />
      <p className="font-mono-tight text-xs uppercase tracking-[0.18em] text-coral">Signal lost · 404</p>
      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-text">This thread ends here.</h1>
      <p className="max-w-sm text-sm text-text-muted">
        That page doesn't exist, or the link is out of date. Let's get you back to your library.
      </p>
      <Link
        to="/dashboard"
        className="mt-2 rounded-lg bg-violet px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-strong"
      >
        Go to dashboard
      </Link>
    </div>
  );
}
