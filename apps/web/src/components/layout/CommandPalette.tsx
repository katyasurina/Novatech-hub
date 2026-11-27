import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  CornerDownLeft,
  Flame,
  GitCompareArrows,
  LayoutGrid,
  Search,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_LABELS } from '@novatech/shared';
import { fetchCatalog } from '../../api/catalog';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { usePaletteStore } from '../../stores/palette';
import { useAuthStore } from '../../stores/auth';
import { mediaUrl } from '../../lib/media';
import { formatMoney } from '../../lib/format';
import { cn } from '../../lib/cn';

interface Entry {
  id: string;
  label: string;
  hint?: string;
  icon?: LucideIcon;
  image?: string;
  to: string;
}

const PAGES: Entry[] = [
  { id: 'catalog', label: 'Catalog', hint: 'All gadgets', icon: LayoutGrid, to: '/catalog' },
  { id: 'trending', label: 'Trending', hint: 'Ranked by live score', icon: Flame, to: '/trending' },
  { id: 'finder', label: 'Gadget finder', hint: 'Answer 3 questions', icon: Sparkles, to: '/finder' },
  { id: 'compare', label: 'Compare', hint: 'Side-by-side table', icon: GitCompareArrows, to: '/compare' },
];

/**
 * Ctrl/⌘+K command palette: jump to a page or category, or search products as
 * you type. Fully keyboard driven (↑ ↓ Enter Esc) and announced as a dialog.
 */
export function CommandPalette() {
  const open = usePaletteStore((s) => s.open);
  const setOpen = usePaletteStore((s) => s.setOpen);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const debounced = useDebouncedValue(query.trim(), 220);

  // Global shortcut: Ctrl/⌘+K toggles, "/" opens when not typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName ?? '');
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!usePaletteStore.getState().open);
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  // Reset on open, close on route change.
  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);
  useEffect(() => setOpen(false), [pathname, setOpen]);

  const searching = debounced.length >= 2;
  const results = useQuery({
    queryKey: ['palette', debounced],
    queryFn: () => fetchCatalog({ q: debounced, pageSize: 6, page: 1, sort: 'trending' }),
    enabled: open && searching,
    staleTime: 30_000,
  });

  const entries: Entry[] = useMemo(() => {
    if (searching) {
      const items = results.data?.items ?? [];
      const found: Entry[] = items.map((p) => ({
        id: p.id,
        label: p.name,
        hint: `${p.brand} · ${formatMoney(p.priceMinor, p.currency)}`,
        image: p.imageUrl,
        to: `/p/${p.slug}`,
      }));
      return [
        ...found,
        {
          id: 'all',
          label: `See all results for “${debounced}”`,
          icon: Search,
          to: `/catalog?q=${encodeURIComponent(debounced)}`,
        },
      ];
    }
    const base = [...PAGES];
    if (user) base.push({ id: 'wishlist', label: 'My wishlist', icon: Bookmark, to: '/wishlist' });
    return [
      ...base,
      ...CATEGORIES.map((c) => ({
        id: `cat-${c}`,
        label: CATEGORY_LABELS[c],
        hint: 'Category',
        icon: LayoutGrid,
        to: `/catalog?category=${c}`,
      })),
    ];
  }, [searching, results.data, debounced, user]);

  useEffect(() => setActive(0), [entries.length, debounced]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    setOpen(false);
    navigate(entry.to);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % entries.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + entries.length) % entries.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(entries[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[12vh] sm:pt-[16vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onKeyDown={onKeyDown}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface-raised shadow-card-lg"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-5 w-5 shrink-0 text-ink-faint" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search gadgets, or jump to a page…"
                aria-label="Search"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={`palette-opt-${active}`}
                className="h-14 w-full bg-transparent text-base text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold text-ink-faint sm:block">
                ESC
              </kbd>
            </div>

            <ul id="palette-list" ref={listRef} role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
              {searching && results.isLoading && (
                <li className="px-3 py-6 text-center text-sm text-ink-muted">Searching…</li>
              )}
              {searching && !results.isLoading && (results.data?.items.length ?? 0) === 0 && (
                <li className="px-3 pb-2 pt-4 text-center text-sm text-ink-muted">
                  No gadgets match “{debounced}”.
                </li>
              )}
              {!searching && (
                <li className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-widest text-ink-faint" aria-hidden="true">
                  Go to
                </li>
              )}
              {entries.map((entry, i) => {
                const Icon = entry.icon;
                const selected = i === active;
                return (
                  <li
                    key={entry.id}
                    id={`palette-opt-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(entry)}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                      selected ? 'bg-indigo-50 dark:bg-indigo-950/60' : 'bg-transparent',
                    )}
                  >
                    {entry.image ? (
                      <img
                        src={mediaUrl(entry.image)}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-lg bg-slate-100 object-cover ring-1 ring-line dark:bg-slate-800"
                      />
                    ) : (
                      <span
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                          selected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-ink-muted dark:bg-slate-800',
                        )}
                      >
                        {Icon && <Icon className="h-[18px] w-[18px]" aria-hidden="true" />}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{entry.label}</span>
                      {entry.hint && <span className="block truncate text-xs text-ink-muted">{entry.hint}</span>}
                    </span>
                    {selected && <CornerDownLeft className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>

            <div className="hidden items-center gap-4 border-t border-line px-4 py-2 text-[11px] text-ink-faint sm:flex">
              <span><kbd className="font-semibold">↑↓</kbd> navigate</span>
              <span><kbd className="font-semibold">↵</kbd> open</span>
              <span className="ml-auto">Press <kbd className="font-semibold">/</kbd> anywhere to search</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
