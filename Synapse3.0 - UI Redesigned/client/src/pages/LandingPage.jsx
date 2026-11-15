import { ArrowRight, BookOpen, CircleDot, GitBranch, Search, Sparkles, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SynapseMark } from '../components/ui/SynapseMark';

const features = [
  {
    icon: GitBranch,
    title: 'Follow the citation graph',
    description:
      'Every paper you save becomes a node. Click it to pull in the papers it cites and the papers that cite it — even ones you haven\'t saved yet — and watch your reading list turn into a map.',
  },
  {
    icon: Sparkles,
    title: 'Let AI do the first pass',
    description:
      'Auto-generated summaries and key contributions on save, plain-language explanations of why two papers are connected, and side-by-side comparisons across up to five papers at once.',
  },
  {
    icon: Tags,
    title: 'Organize it your way',
    description:
      'Collections, tags, and notes that stay attached to your personal copy of a paper — search and filter your whole library in seconds.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-ink">
      <header className="relative z-10 flex items-center justify-between border-b border-border/70 px-6 py-5 lg:px-12">
        <div className="flex items-center gap-2">
          <SynapseMark size={28} />
          <span className="font-display text-xl font-semibold text-text">Synapse</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-text-muted hover:text-text"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-violet px-4 py-2 text-sm font-semibold text-white shadow-[0_4px_14px_-6px_var(--violet)] transition-all hover:-translate-y-0.5 hover:bg-violet-strong"
          >
            Open workspace
          </Link>
        </div>
      </header>

      <main>
        <section className="surface-grid relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-24 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:px-12 lg:pb-32 lg:pt-24">
          <div className="relative z-10 animate-rise">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet/30 bg-violet-soft px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-violet-strong">
              <span className="h-1.5 w-1.5 rounded-full bg-coral signal-pulse" />
              A reading room for connected ideas
            </span>
            <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[0.98] tracking-[-0.04em] text-text sm:text-6xl lg:text-[5.6rem]">
              Read the field.
              <br />
              <span className="text-violet">See the signal.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-text-muted">
              Synapse turns a pile of saved papers into a living map of the ideas behind your work.
              Follow citations, surface patterns, and let AI make the dense parts easier to enter.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-violet px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_var(--violet)] transition-all hover:-translate-y-0.5 hover:bg-violet-strong"
            >
              Start your library <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-border-strong px-6 py-3 text-sm font-semibold text-text hover:border-violet hover:text-violet"
            >
              I already have an account
            </Link>
            </div>
            <div className="mt-12 flex items-center gap-8 border-t border-border pt-5 text-xs text-text-faint">
              <span><strong className="font-mono-tight text-text">01</strong> / save what matters</span>
              <span><strong className="font-mono-tight text-text">02</strong> / trace the thread</span>
              <span className="hidden sm:inline"><strong className="font-mono-tight text-text">03</strong> / make a claim</span>
            </div>
          </div>

          <div className="relative min-h-[390px] animate-rise-delay lg:min-h-[500px]">
            <div className="absolute inset-5 rounded-[2rem] border border-border bg-ink-raised/65 shadow-[0_30px_70px_-50px_var(--text)] backdrop-blur-sm" />
            <div className="surface-grid absolute inset-0 overflow-hidden rounded-[2rem] border border-border-strong/70">
              <div className="absolute left-[19%] top-[23%] h-4 w-4 rounded-full bg-coral ring-8 ring-coral/10" />
              <div className="absolute left-[53%] top-[15%] h-3 w-3 rounded-full bg-violet ring-8 ring-violet/10" />
              <div className="absolute left-[72%] top-[42%] h-5 w-5 rounded-full bg-teal ring-8 ring-teal/10" />
              <div className="absolute left-[40%] top-[58%] h-7 w-7 rounded-full bg-violet ring-[14px] ring-violet/10" />
              <div className="absolute left-[76%] top-[76%] h-3 w-3 rounded-full bg-coral ring-8 ring-coral/10" />
              <div className="absolute left-[13%] top-[72%] h-3 w-3 rounded-full bg-teal ring-8 ring-teal/10" />
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 500 500" fill="none" aria-hidden="true">
                <path d="M100 122L268 82L360 220L205 310L68 365L385 395L360 220" stroke="var(--violet)" strokeOpacity=".44" strokeWidth="1.5" />
                <path d="M268 82L205 310M205 310L360 220M100 122L205 310" stroke="var(--teal)" strokeOpacity=".36" strokeWidth="1" strokeDasharray="5 7" />
              </svg>
              <div className="absolute left-7 top-7 rounded-xl border border-border bg-ink-raised/90 p-3 shadow-sm">
                <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-text-faint">
                  <CircleDot size={12} className="text-coral" /> citation field
                </div>
                <p className="font-mono-tight text-xs text-text">47 connected works</p>
              </div>
              <div className="absolute bottom-7 right-7 max-w-[190px] rounded-xl border border-coral/25 bg-coral-soft/90 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-coral">
                  <Sparkles size={12} /> AI reading note
                </div>
                <p className="text-xs leading-relaxed text-text">These two papers share a method, but disagree on what counts as evidence.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-6 pb-28 lg:grid-cols-[.8fr_1fr_1fr_1fr] lg:px-12">
          <div className="flex flex-col justify-between rounded-card bg-text p-6 text-ink">
            <BookOpen size={22} className="text-coral" />
            <div className="mt-10">
              <p className="font-mono-tight text-xs text-ink/60">THE WORKSPACE</p>
              <p className="mt-2 font-display text-2xl leading-tight">A calmer way to hold a complicated question.</p>
            </div>
          </div>
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="group rounded-card border border-border bg-ink-raised p-6 transition-all hover:-translate-y-1 hover:border-violet/50">
              <span className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-violet-soft text-violet-strong transition-transform group-hover:rotate-[-8deg]">
                <Icon size={19} />
              </span>
              <h3 className="mb-2 font-display text-base font-semibold text-text">{title}</h3>
              <p className="text-sm leading-relaxed text-text-muted">{description}</p>
            </div>
          ))}
        </section>
        <section className="border-y border-border bg-ink-raised/60 px-6 py-16 lg:px-12">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <div>
              <p className="font-mono-tight text-xs uppercase tracking-[0.16em] text-coral">How it feels</p>
              <h2 className="mt-3 max-w-md font-display text-3xl font-semibold tracking-[-0.03em] text-text sm:text-4xl">
                Less tab-switching. More seeing the shape of the work.
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ['01', 'Save', 'Drop in a DOI, arXiv ID, title, or PDF.'],
                ['02', 'Trace', 'Open a paper and follow its citation trail.'],
                ['03', 'Compare', 'Put several arguments side by side.'],
              ].map(([number, title, body]) => (
                <div key={number} className="border-l border-border pl-4">
                  <p className="font-mono-tight text-xs text-violet">{number}</p>
                  <h3 className="mt-3 font-display text-lg font-semibold text-text">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col items-center justify-between gap-3 border-t border-border px-6 py-8 text-sm text-text-faint sm:flex-row lg:px-12">
        <span>Synapse — for the work between the papers.</span>
        <span className="flex items-center gap-1.5 text-xs"><Search size={13} /> Built for focused reading</span>
      </footer>
    </div>
  );
}
