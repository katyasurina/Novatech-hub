import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { useCompareStore, COMPARE_MAX } from '../../stores/compare';
import { mediaUrl } from '../../lib/media';

/** Floating tray: shows the products queued for comparison, on every page. */
export function CompareTray() {
  const items = useCompareStore((s) => s.items);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);
  const { pathname } = useLocation();
  const hidden = items.length === 0 || pathname === '/compare';

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.aside
          key="compare-tray"
          aria-label="Products selected for comparison"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="fixed inset-x-3 bottom-[4.75rem] z-40 mx-auto flex max-w-xl items-center gap-3 rounded-2xl border border-line bg-surface-raised/90 p-2.5 pl-3 shadow-card-lg backdrop-blur-xl md:bottom-6"
        >
          <ul className="flex min-w-0 flex-1 items-center gap-2">
            {items.map((item) => (
              <li key={item.slug} className="group relative">
                <img
                  src={mediaUrl(item.imageUrl)}
                  alt={item.name}
                  title={item.name}
                  className="h-11 w-11 rounded-xl bg-slate-100 object-cover ring-1 ring-line dark:bg-slate-800"
                />
                <button
                  type="button"
                  onClick={() => remove(item.slug)}
                  aria-label={`Remove ${item.name}`}
                  className="focus-ring absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white opacity-100 shadow md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 dark:bg-white dark:text-slate-900"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            ))}
            {Array.from({ length: Math.max(0, 2 - items.length) }).map((_, i) => (
              <li
                key={`empty-${i}`}
                aria-hidden="true"
                className="h-11 w-11 rounded-xl border border-dashed border-line"
              />
            ))}
            <li className="ml-1 hidden text-xs text-ink-muted sm:block">
              {items.length}/{COMPARE_MAX}
            </li>
          </ul>
          <button
            type="button"
            onClick={clear}
            className="focus-ring hidden rounded-lg px-2 py-1 text-xs font-medium text-ink-muted hover:text-ink sm:block"
          >
            Clear
          </button>
          <Link
            to="/compare"
            className={`focus-ring btn-shine inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-colors ${
              items.length >= 2 ? 'bg-indigo-600 hover:bg-indigo-500' : 'pointer-events-none bg-slate-400 dark:bg-slate-700'
            }`}
            aria-disabled={items.length < 2}
          >
            Compare
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
