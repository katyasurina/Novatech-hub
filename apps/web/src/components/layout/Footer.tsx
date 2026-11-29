import { Link } from 'react-router-dom';
import { Shell, Heart } from 'lucide-react';
import { CATEGORIES, CATEGORY_LABELS } from '@novatech/shared';

/**
 * Footer — brand + honesty note, explore links, and category shortcuts so the
 * catalogue is always two clicks away.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16 border-t border-line bg-surface-raised pb-20 md:pb-0">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link to="/" className="inline-flex items-center gap-2" aria-label="NovaTech Hub home">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/20">
                <Shell className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                NovaTech
                <span className="bg-gradient-to-r from-indigo-500 to-fuchsia-500 bg-clip-text text-transparent">Hub</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-ink-muted">
              Every rating, histogram and trending score on this site is computed live from real
              reviews in the database — nothing is hardcoded.
            </p>
          </div>

          <nav aria-label="Explore" className="lg:justify-self-center">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-ink-faint">Explore</h2>
            <ul className="mt-4 space-y-3 text-base">
              <li>
                <Link to="/catalog" className="focus-ring rounded transition-colors text-ink-muted hover:text-indigo-600 dark:hover:text-indigo-300">
                  Catalog
                </Link>
              </li>
              <li>
                <Link to="/trending" className="focus-ring rounded transition-colors text-ink-muted hover:text-indigo-600 dark:hover:text-indigo-300">
                  Trending
                </Link>
              </li>
              <li>
                <Link to="/finder" className="focus-ring rounded transition-colors text-ink-muted hover:text-indigo-600 dark:hover:text-indigo-300">
                  Gadget finder
                </Link>
              </li>
              <li>
                <Link to="/compare" className="focus-ring rounded transition-colors text-ink-muted hover:text-indigo-600 dark:hover:text-indigo-300">
                  Compare
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="focus-ring rounded transition-colors text-ink-muted hover:text-indigo-600 dark:hover:text-indigo-300">
                  Wishlist
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Categories" className="lg:justify-self-end">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-ink-faint">Categories</h2>
            <ul className="mt-4 space-y-3 text-base">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/catalog?category=${cat}`}
                    className="focus-ring rounded transition-colors text-ink-muted hover:text-indigo-600 dark:hover:text-indigo-300"
                  >
                    {CATEGORY_LABELS[cat]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-10 flex items-center justify-center gap-1 border-t border-line pt-6 text-center text-sm text-ink-faint">
          Built with <Heart className="h-3 w-3 text-red-500" aria-hidden="true" /> and a PostgreSQL full-text dream · {year}
        </p>
      </div>
    </footer>
  );
}