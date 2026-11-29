import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bookmark, Moon, Search, Settings, Sun, User as UserIcon, LogOut, Shell } from 'lucide-react';
import { useAuthStore } from '../../stores/auth';
import { useThemeStore, useIsDark } from '../../stores/theme';
import { useCompareStore } from '../../stores/compare';
import { usePaletteStore } from '../../stores/palette';
import { logout as logoutRequest } from '../../api/auth';
import { queryClient } from '../../lib/queryClient';
import { toast } from '../../stores/toast';
import { Avatar } from '../ui/Avatar';
import { cn } from '../../lib/cn';
import { mediaUrl } from '../../lib/media';

const NAV = [
  { to: '/catalog', label: 'Catalog' },
  { to: '/trending', label: 'Trending' },
  { to: '/finder', label: 'Finder' },
  { to: '/compare', label: 'Compare' },
];

/** Header — nav, command-palette search, theme, auth-aware menu. Sticky; gains a shadow once scrolled. */
export function Header() {
  const user = useAuthStore((s) => s.user);
  const setTheme = useThemeStore((s) => s.setTheme);
  const isDark = useIsDark();
  const openPalette = usePaletteStore((s) => s.setOpen);
  const compareCount = useCompareStore((s) => s.items.length);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-surface/80 backdrop-blur-xl transition-[border-color,box-shadow] duration-300',
        scrolled ? 'border-line shadow-[0_8px_30px_-12px_rgb(0_0_0/0.25)]' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="NovaTech Hub home">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30 transition-transform duration-500 group-hover:rotate-[18deg]">
            <Shell className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
            NovaTech<span className="text-gradient-brand">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'focus-ring relative rounded-lg px-3.5 py-2 text-[15px] font-medium transition-colors lg:text-base',
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {item.to === '/compare' && compareCount > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-fuchsia-500 px-1 text-[10px] font-bold text-white">
                      {compareCount}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-3 -bottom-px h-0.5 origin-left rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 transition-transform duration-300',
                      isActive ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => openPalette(true)}
          aria-label="Search gadgets"
          className="focus-ring group ml-auto hidden h-11 min-w-0 max-w-sm flex-1 items-center gap-2 rounded-xl border border-line bg-surface-raised px-3.5 text-[15px] text-ink-faint transition-colors hover:border-indigo-400 hover:text-ink-muted md:flex"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate text-left">Search gadgets, brands…</span>
          <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold">
            {isMac ? '⌘' : 'Ctrl'} K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          {user && (
            <Link
              to="/wishlist"
              className="focus-ring hidden h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink sm:flex dark:hover:bg-slate-800"
              aria-label="My wishlist"
              title="Wishlist"
            >
              <Bookmark className="h-5 w-5" aria-hidden="true" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink dark:hover:bg-slate-800"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
          </button>

          {user ? <UserMenu /> : <SignInLink />}
        </div>
      </div>
    </header>
  );
}

function SignInLink() {
  return (
    <Link to="/login" className="focus-ring btn-shine ml-1 inline-flex h-10 items-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-[15px] font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:shadow-lg hover:shadow-indigo-500/40">
      Sign in
    </Link>
  );
}

function UserMenu() {
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const signOut = useCallback(async () => {
    setOpen(false);
    try {
      await logoutRequest();
    } catch {
      // Cookie may already be invalid — clear locally regardless.
    }
    clearSession();
    queryClient.clear();
    toast.info('Signed out', 'See you next time.');
    navigate('/');
  }, [clearSession, navigate]);

  if (!user) return null;

  const username = user.username;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="focus-ring ml-1 flex h-9 w-9 items-center justify-center rounded-full"
        aria-label={`Account menu for ${username}`}
      >
        <Avatar src={mediaUrl(user.avatarUrl)} alt={user.name ?? username} size="sm" />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-pop-in card absolute right-0 top-11 z-50 w-56 overflow-hidden p-1"
        >
          <div className="border-b border-line px-3 py-2">
            <p className="truncate text-sm font-semibold text-ink">{user.name ?? username}</p>
            <p className="truncate text-xs text-ink-muted">@{username}</p>
          </div>
          <MenuItem to={`/u/${username}`} icon={<UserIcon className="h-4 w-4" />} label="My profile" onClose={() => setOpen(false)} />
          <MenuItem to="/wishlist" icon={<Bookmark className="h-4 w-4" />} label="My wishlist" onClose={() => setOpen(false)} />
          {user.role === 'ADMIN' && (
            <MenuItem to="/admin" icon={<Settings className="h-4 w-4" />} label="Admin panel" onClose={() => setOpen(false)} />
          )}
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            className="focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  to,
  icon,
  label,
  onClose,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  onClose: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClose}
      role="menuitem"
      className="focus-ring flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
    >
      {icon}
      {label}
    </Link>
  );
}