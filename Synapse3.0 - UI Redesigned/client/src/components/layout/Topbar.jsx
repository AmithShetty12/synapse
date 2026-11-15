import { Menu, Search, User } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { useLogout } from '../../hooks/useAuth';

export function Topbar({ title }) {
  const user = useAuthStore((s) => s.user);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onClickAway(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', onClickAway);
    return () => document.removeEventListener('mousedown', onClickAway);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-ink/85 px-4 py-3 backdrop-blur-md lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation"
          className="rounded-md p-1.5 text-text-muted hover:text-text lg:hidden"
        >
          <Menu size={20} />
        </button>
        {title && (
          <div>
            <p className="font-mono-tight text-[10px] uppercase tracking-[0.16em] text-text-faint">Synapse workspace</p>
            <h1 className="font-display text-lg font-semibold leading-tight text-text">{title}</h1>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Link to="/dashboard" className="hidden items-center gap-2 rounded-lg border border-border bg-ink-raised px-3 py-2 text-xs text-text-faint transition-colors hover:border-violet hover:text-text sm:flex">
          <Search size={14} />
          <span>Search library</span>
          <kbd className="rounded border border-border-strong px-1.5 py-0.5 font-mono-tight text-[10px]">/</kbd>
        </Link>
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 rounded-full border border-border-strong px-1.5 py-1 pr-3 text-sm text-text hover:border-violet"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-7 w-7 rounded-full object-cover" />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-soft text-violet-strong">
              <User size={15} />
            </span>
          )}
          <span className="max-w-[10rem] truncate">{user?.name || 'Account'}</span>
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-border bg-ink-raised py-1 shadow-lg"
          >
            <Link
              to="/profile"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="block px-4 py-2 text-sm text-text hover:bg-ink-overlay"
            >
              Profile &amp; settings
            </Link>
            <button
              role="menuitem"
              onClick={() => logout.mutate()}
              className="block w-full px-4 py-2 text-left text-sm text-danger hover:bg-ink-overlay"
            >
              Log out
            </button>
          </div>
        )}
      </div>
      </div>
    </header>
  );
}
