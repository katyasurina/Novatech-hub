import { useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Crown, GitCompareArrows, Plus, X } from 'lucide-react';
import { CATEGORY_LABELS } from '@novatech/shared';
import { fetchProductDetail, type ProductDetailPayload } from '../api/product';
import { useCompareStore, COMPARE_MAX } from '../stores/compare';
import { ProgressiveImage } from '../components/ui/ProgressiveImage';
import { RatingDisplay } from '../components/ui/Ratings';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { mediaUrl } from '../lib/media';
import { formatDate, formatMoney } from '../lib/format';
import { cn } from '../lib/cn';

/**
 * Side-by-side comparison of up to four products. Prices, ratings and review
 * counts come from the same live endpoints as the product pages; the winner of
 * each numeric row is marked, and "differences only" hides rows that match.
 */
export function ComparePage() {
  const items = useCompareStore((s) => s.items);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);
  const [diffOnly, setDiffOnly] = useState(false);

  const results = useQueries({
    queries: items.map((item) => ({
      queryKey: ['product', item.slug],
      queryFn: () => fetchProductDetail(item.slug),
      staleTime: 60_000,
    })),
  });

  const loading = results.some((r) => r.isLoading);
  const loaded = results.map((r) => r.data).filter((d): d is ProductDetailPayload => !!d);

  const rows = buildRows(loaded);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
          <GitCompareArrows className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-2xl font-bold text-ink sm:text-3xl">Nothing to compare yet</h1>
        <p className="mt-3 text-ink-muted">
          Tap the compare icon on any product card to line up to {COMPARE_MAX} gadgets side by side — price,
          live rating and every spec in one table.
        </p>
        <Button asChild size="lg" className="btn-shine mt-8">
          <Link to="/catalog">
            Browse the catalog <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    );
  }

  const visibleRows = diffOnly ? rows.filter((r) => r.differs) : rows;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500 dark:text-indigo-300">
            Side by side
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Compare gadgets</h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="focus-within:ring-2 focus-within:ring-indigo-500/40 flex cursor-pointer select-none items-center gap-2 rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={diffOnly}
              onChange={(e) => setDiffOnly(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            Differences only
          </label>
          <Button variant="ghost" size="md" onClick={clear}>
            Clear all
          </Button>
        </div>
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table
          className="w-full table-fixed border-separate border-spacing-0 text-left text-sm"
          style={{ minWidth: `${128 + Math.max(items.length, 2) * 176}px` }}
        >
          <caption className="sr-only">Product comparison</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-20 w-32 bg-surface-raised p-3 sm:w-40 sm:p-4" />
              {items.map((item, i) => {
                const detail = results[i]?.data?.product;
                return (
                  <th key={item.slug} scope="col" className="border-l border-line p-3 align-top sm:p-4">
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="relative"
                    >
                      <button
                        type="button"
                        onClick={() => remove(item.slug)}
                        aria-label={`Remove ${item.name} from comparison`}
                        className="focus-ring absolute right-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur hover:bg-slate-900 dark:bg-white/80 dark:text-slate-900"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <Link to={`/p/${item.slug}`} className="focus-ring block rounded-xl">
                        <ProgressiveImage
                          src={mediaUrl(item.imageUrl)}
                          alt={item.name}
                          className="aspect-[4/3] w-full rounded-xl ring-1 ring-line"
                        />
                        <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                          {detail?.brand ?? ' '}
                        </p>
                        <p className="mt-0.5 font-bold leading-snug text-ink hover:text-indigo-600 dark:hover:text-indigo-300">
                          {item.name}
                        </p>
                      </Link>
                    </motion.div>
                  </th>
                );
              })}
              {items.length < COMPARE_MAX && (
                <th scope="col" className="hidden border-l border-line p-4 align-middle sm:table-cell">
                  <Link
                    to="/catalog"
                    className="focus-ring flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-xs font-medium text-ink-muted transition-colors hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300"
                  >
                    <Plus className="h-5 w-5" aria-hidden="true" />
                    Add product
                  </Link>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading && loaded.length === 0 && (
              <tr>
                <td colSpan={items.length + 2} className="p-6">
                  <Skeleton className="h-40 w-full" />
                </td>
              </tr>
            )}
            {visibleRows.map((row) => (
              <tr key={row.key} className="group">
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-t border-line bg-surface-raised p-3 text-xs font-semibold uppercase tracking-wide text-ink-faint sm:p-4"
                >
                  {row.label}
                </th>
                {items.map((item) => {
                  const idx = loaded.findIndex((l) => l.product.slug === item.slug);
                  const cell = idx >= 0 ? row.cells[idx] : undefined;
                  return (
                    <td
                      key={item.slug}
                      className={cn(
                        'border-l border-t border-line p-3 align-middle transition-colors group-hover:bg-slate-50 dark:group-hover:bg-slate-800/40 sm:p-4',
                        cell?.best && 'bg-emerald-50/70 dark:bg-emerald-950/30',
                      )}
                    >
                      {cell ? (
                        <span className="inline-flex flex-wrap items-center gap-1.5 text-ink">
                          {cell.node}
                          {cell.best && (
                            <Crown
                              className="h-3.5 w-3.5 text-amber-500"
                              aria-label="Best in this row"
                            />
                          )}
                        </span>
                      ) : (
                        <Skeleton className="h-4 w-20" />
                      )}
                    </td>
                  );
                })}
                {items.length < COMPARE_MAX && <td className="hidden border-l border-t border-line sm:table-cell" />}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {diffOnly && visibleRows.length === 0 && !loading && (
        <p className="mt-4 text-center text-sm text-ink-muted">These products are identical on every row.</p>
      )}
    </div>
  );
}

interface Cell {
  node: React.ReactNode;
  best?: boolean;
}
interface Row {
  key: string;
  label: string;
  differs: boolean;
  cells: Cell[];
}

function buildRows(list: ProductDetailPayload[]): Row[] {
  if (list.length === 0) return [];

  const best = (vals: Array<number | null>, mode: 'max' | 'min'): Set<number> => {
    const nums = vals.filter((v): v is number => v !== null);
    if (nums.length < 2) return new Set();
    const target = mode === 'max' ? Math.max(...nums) : Math.min(...nums);
    if (nums.every((n) => n === target)) return new Set();
    return new Set(vals.map((v, i) => (v === target ? i : -1)).filter((i) => i >= 0));
  };
  const differs = (vals: Array<string | number | null>) => new Set(vals.map(String)).size > 1;

  const prices = list.map((l) => l.product.priceMinor);
  const ratings = list.map((l) => l.summary.average);
  const counts = list.map((l) => l.summary.count);
  const bestPrice = best(prices, 'min');
  const bestRating = best(ratings, 'max');
  const bestCount = best(counts, 'max');

  const rows: Row[] = [
    {
      key: 'price',
      label: 'Price',
      differs: differs(prices),
      cells: list.map((l, i) => ({
        node: <strong className="tabular-nums">{formatMoney(l.product.priceMinor, l.product.currency)}</strong>,
        best: bestPrice.has(i),
      })),
    },
    {
      key: 'rating',
      label: 'Community rating',
      differs: differs(ratings),
      cells: list.map((l, i) => ({
        node: <RatingDisplay value={l.summary.average} />,
        best: bestRating.has(i),
      })),
    },
    {
      key: 'reviews',
      label: 'Reviews',
      differs: differs(counts),
      cells: list.map((l, i) => ({
        node: <span className="tabular-nums">{l.summary.count}</span>,
        best: bestCount.has(i),
      })),
    },
    {
      key: 'category',
      label: 'Category',
      differs: differs(list.map((l) => l.product.category)),
      cells: list.map((l) => ({ node: CATEGORY_LABELS[l.product.category] })),
    },
    {
      key: 'released',
      label: 'Released',
      differs: differs(list.map((l) => formatDate(l.product.releaseDate))),
      cells: list.map((l) => ({ node: formatDate(l.product.releaseDate) })),
    },
  ];

  const specKeys: string[] = [];
  for (const l of list) for (const k of Object.keys(l.product.specs)) if (!specKeys.includes(k)) specKeys.push(k);
  for (const k of specKeys) {
    const vals = list.map((l) => l.product.specs[k] ?? null);
    rows.push({
      key: `spec:${k}`,
      label: k,
      differs: differs(vals),
      cells: vals.map((v) => ({ node: v ?? <span className="text-ink-faint">—</span> })),
    });
  }
  return rows;
}
