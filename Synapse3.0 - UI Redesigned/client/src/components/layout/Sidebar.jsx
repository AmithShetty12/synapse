import clsx from 'clsx';
import { BookOpen, GitCompareArrows, LayoutGrid, Library, Moon, Sun, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';
import { SynapseMark } from '../ui/SynapseMark';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/collections', label: 'Collections', icon: Library },
  { to: '/analysis', label: 'Cross-Paper Analysis', icon: GitCompareArrows },
];

export function Sidebar() {
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  return (
    <>
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
           className="fixed inset-0 z-30 bg-text/35 lg:hidden"
        />
      )}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-ink-raised transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="border-b border-border px-5 py-5">
          <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SynapseMark size={26} />
            <span className="font-display text-lg font-semibold text-text">Synapse</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="rounded-md p-1 text-text-muted hover:text-text lg:hidden"
          >
            <X size={18} />
          </button>
          </div>
          <p className="mt-4 pl-9 font-mono-tight text-[10px] uppercase tracking-[0.18em] text-text-faint">
            Research, connected
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-text-faint">Workspace</p>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'group relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-violet-soft text-violet-strong before:absolute before:-left-3 before:h-6 before:w-0.5 before:rounded-full before:bg-violet'
                    : 'text-text-muted hover:translate-x-0.5 hover:bg-ink-overlay hover:text-text'
                )
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border px-3 py-4">
          <NavLink
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-ink-overlay hover:text-text"
          >
            <BookOpen size={17} />
            Profile & settings
          </NavLink>
          <button
            onClick={toggleTheme}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-ink-overlay hover:text-text"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </aside>
    </>
  );
}
