import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react';
import { CATEGORIES, CATEGORY_LABELS, type Category, type CatalogSort } from '@novatech/shared';
import { fetchCatalog } from '../api/catalog';
import { ProductCard } from '../components/product/ProductCard';
import { SkeletonList } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { Button } from '../components/ui/Button';
import { CATEGORY_ICONS } from '../lib/categoryIcons';
import { cn } from '../lib/cn';

const BUDGETS: Array<{ label: string; hint: string; max?: number }> = [
  { label: 'Under $50', hint: 'Small upgrades', max: 50 },
  { label: 'Under $150', hint: 'Sweet spot', max: 150 },
  { label: 'Under $400', hint: 'Serious gear', max: 400 },
  { label: 'Under $1,000', hint: 'Flagship territory', max: 1000 },
  { label: 'No limit', hint: 'Show me the best' },
];

const PRIORITIES: Array<{ label: string; hint: string; sort: CatalogSort }> = [
  { label: 'Best rated', hint: 'Highest community score', sort: 'top_rated' },
  { label: 'Most reviewed', hint: 'Proven by many people', sort: 'most_reviewed' },
  { label: 'Cheapest first', hint: 'Lowest price wins', sort: 'price_asc' },
  { label: 'Newest', hint: 'Latest releases', sort: 'newest' },
];

interface Answers {
  category?: Category | 'ANY';
  budget?: number | 'ANY';
  sort?: CatalogSort;
}

const STEPS = ['Category', 'Budget', 'Priority'] as const;

/** Three-question picker that turns answers into a ranked, live catalog query. */
export function FinderPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const done = step >= STEPS.length;

  const results = useQuery({
    queryKey: ['finder', answers],
    queryFn: () =>
      fetchCatalog({
        page: 1,
        pageSize: 6,
        sort: answers.sort ?? 'top_rated',
        category: answers.category && answers.category !== 'ANY' ? answers.category : undefined,
        maxPrice: typeof answers.budget === 'number' ? answers.budget : undefined,
      }),
    enabled: done,
  });

  const choose = (patch: Answers) => {
    setAnswers((a) => ({ ...a, ...patch }));
    setStep((s) => s + 1);
  };
  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  const catalogLink = (() => {
    const p = new URLSearchParams();
    if (answers.category && answers.category !== 'ANY') p.set('category', answers.category);
    if (typeof answers.budget === 'number') p.set('maxPrice', String(answers.budget));
    if (answers.sort) p.set('sort', answers.sort);
    const qs = p.toString();
    return `/catalog${qs ? `?${qs}` : ''}`;
  })();

  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[420px] bg-[radial-gradient(60%_60%_at_50%_0%,rgb(99_102_241/0.18),transparent)]" />
      <div className="mx-auto max-w-4xl px-4 pb-24 pt-10 sm:px-6 sm:pt-16">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-raised px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Gadget finder
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {done ? 'Your shortlist' : 'Find your next gadget in 3 taps'}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-ink-muted">
            {done
              ? 'Ranked live from real reviews — nothing sponsored, nothing hardcoded.'
              : 'Answer three quick questions and we’ll rank the catalog for you.'}
          </p>
        </div>

        {/* Progress */}
        <ol className="mx-auto mt-8 flex max-w-sm items-center gap-2" aria-label="Progress">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300',
                  i < step || done
                    ? 'bg-indigo-600 text-white'
                    : i === step
                      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-500 dark:bg-indigo-950 dark:text-indigo-200'
                      : 'bg-slate-100 text-ink-faint dark:bg-slate-800',
                )}
                aria-current={i === step && !done ? 'step' : undefined}
              >
                {i < step || done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
              </span>
              {i < STEPS.length - 1 && (
                <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <span
                    className="block h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: i < step ? '100%' : '0%' }}
                  />
                </span>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {step === 0 && (
                <Question title="What are you shopping for?">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {CATEGORIES.map((c) => {
                      const Icon = CATEGORY_ICONS[c];
                      return (
                        <Option key={c} onClick={() => choose({ category: c })} label={CATEGORY_LABELS[c]} icon={<Icon className="h-6 w-6" aria-hidden="true" />} />
                      );
                    })}
                    <Option className="col-span-2 sm:col-span-3" onClick={() => choose({ category: 'ANY' })} label="Surprise me" hint="Any category" icon={<Sparkles className="h-6 w-6" aria-hidden="true" />} />
                  </div>
                </Question>
              )}
              {step === 1 && (
                <Question title="What’s your budget?">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {BUDGETS.map((b) => (
                      <Option key={b.label} onClick={() => choose({ budget: b.max ?? 'ANY' })} label={b.label} hint={b.hint} wide />
                    ))}
                  </div>
                </Question>
              )}
              {step === 2 && (
                <Question title="What matters most?">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {PRIORITIES.map((p) => (
                      <Option key={p.sort} onClick={() => choose({ sort: p.sort })} label={p.label} hint={p.hint} wide />
                    ))}
                  </div>
                </Question>
              )}
              {done && (
                <div>
                  {results.isLoading ? (
                    <SkeletonList rows={3} />
                  ) : results.isError ? (
                    <ErrorState title="Couldn’t build your shortlist" onRetry={() => void results.refetch()} />
                  ) : (results.data?.items.length ?? 0) === 0 ? (
                    <div className="card px-6 py-12 text-center">
                      <p className="font-semibold text-ink">Nothing fits that combination.</p>
                      <p className="mt-1 text-sm text-ink-muted">Try a higher budget or a different category.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                      {results.data!.items.map((p, i) => (
                        <motion.div
                          key={p.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className="relative"
                        >
                          {i === 0 && (
                            <span className="absolute -top-2.5 left-4 z-20 rounded-full bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-lg">
                              Top pick
                            </span>
                          )}
                          <ProductCard product={p} />
                        </motion.div>
                      ))}
                    </div>
                  )}
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Button variant="outline" onClick={reset}>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
                    </Button>
                    <Button asChild>
                      <Link to={catalogLink}>
                        Open in catalog <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {step > 0 && !done && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-5 text-center text-xl font-semibold text-ink sm:text-2xl">{title}</h2>
      {children}
    </div>
  );
}

function Option({
  label,
  hint,
  icon,
  wide = false,
  className,
  onClick,
}: {
  label: string;
  hint?: string;
  icon?: React.ReactNode;
  wide?: boolean;
  className?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'focus-ring glow-ring group card flex items-center gap-3 p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover active:scale-[0.98]',
        !wide && 'flex-col justify-center py-6 text-center',
        className,
      )}
    >
      {icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-transform duration-300 group-hover:scale-110 dark:bg-indigo-950 dark:text-indigo-300">
          {icon}
        </span>
      )}
      <span>
        <span className="block text-sm font-bold text-ink sm:text-base">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-ink-muted">{hint}</span>}
      </span>
      {wide && (
        <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-ink-faint transition-transform duration-300 group-hover:translate-x-1 group-hover:text-indigo-500" aria-hidden="true" />
      )}
    </button>
  );
}
