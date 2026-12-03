import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Flame,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Wand2,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { CatalogProduct, TrendingProduct } from '@novatech/shared';
import { CATEGORY_LABELS, CATEGORIES } from '@novatech/shared';
import { fetchHomeAggregates } from '../api/home';
import { SkeletonList } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { ProductCard } from '../components/product/ProductCard';
import { RatingDisplay } from '../components/ui/Ratings';
import { ScoreBreakdown } from '../components/product/ScoreBreakdown';
import { Button } from '../components/ui/Button';
import { ProgressiveImage } from '../components/ui/ProgressiveImage';
import { Reveal } from '../components/motion/Reveal';
import { useRecentStore } from '../stores/recent';
import { CATEGORY_ICONS, CATEGORY_TINTS } from '../lib/categoryIcons';
import { mediaUrl } from '../lib/media';
import { formatMoney } from '../lib/format';
import { cn } from '../lib/cn';

const HOME_KEY = ['home'] as const;

export function HomePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: HOME_KEY,
    queryFn: fetchHomeAggregates,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
        <div className="h-80 animate-pulse rounded-3xl bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-amber-500/20" />
        <SkeletonList rows={4} className="mt-14" />
      </div>
    );
  }

  if (isError || !data) {
    return <ErrorState title="Couldn't load the home feed" onRetry={() => void refetch()} />;
  }

  return (
    <div className="animate-fade-in pb-24 md:pb-20">
      <Hero />
      <CategoryMarquee />

      {data.featured.length > 0 && (
        <Section
          title="Featured this week"
          kicker="Hand-picked"
          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
          linkTo="/catalog"
          linkLabel="See all"
        >
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {data.featured.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.07}>
                <ProductCard product={toCatalogProduct(p)} className="h-full" />
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      <RecentlyViewed />

      <Section title="Browse by category" kicker="Explore" linkTo="/catalog" linkLabel="See all">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {data.categories.map(({ category, count, bestSeller }, i) => {
            const Icon = CATEGORY_ICONS[category];
            return (
              <Reveal key={category} delay={(i % 3) * 0.07}>
                <Link
                  to={`/catalog?category=${category}`}
                  className="focus-ring glow-ring card group flex h-full flex-col gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110',
                          CATEGORY_TINTS[category],
                        )}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-base font-bold text-ink">{CATEGORY_LABELS[category]}</span>
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-ink-muted dark:bg-slate-800">
                      {count} products
                    </span>
                  </div>
                  {bestSeller ? (
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
                      <ProgressiveImage
                        src={mediaUrl(bestSeller.imageUrl)}
                        alt={bestSeller.name}
                        className="h-16 w-16 shrink-0 rounded-lg ring-1 ring-line transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                          Top rated
                        </p>
                        <p className="truncate text-sm font-semibold text-ink">{bestSeller.name}</p>
                        <div className="mt-0.5 flex items-center gap-2">
                          <RatingDisplay value={bestSeller.averageRating} showDenominator={false} className="text-sm" />
                          <span className="text-xs text-ink-faint">{formatMoney(bestSeller.priceMinor, bestSeller.currency)}</span>
                        </div>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-ink-faint transition-all duration-300 group-hover:translate-x-1 group-hover:text-indigo-500"
                        aria-hidden="true"
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-ink-muted">No reviews yet — be the first!</p>
                  )}
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Section>

      <Section
        title="Trending now"
        kicker="Live ranking"
        icon={<Flame className="h-4 w-4" aria-hidden="true" />}
        linkTo="/trending"
        linkLabel="See all"
      >
        <div className="grid grid-cols-1 gap-3 sm:gap-5 lg:grid-cols-2">
          {data.trending.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 0.08}>
              <div className="glow-ring card group relative flex h-full flex-col gap-4 overflow-hidden p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover sm:flex-row sm:p-5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-5 right-3 select-none font-display text-[96px] font-bold leading-none text-slate-900/[0.04] dark:text-white/[0.05]"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <Link to={`/p/${p.slug}`} className="focus-ring shrink-0 overflow-hidden rounded-xl">
                  <ProgressiveImage
                    src={mediaUrl(p.imageUrl)}
                    alt={p.name}
                    className="h-40 w-full rounded-xl transition-transform duration-500 group-hover:scale-105 sm:h-32 sm:w-44"
                  />
                </Link>
                <div className="relative min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                        {p.brand}
                      </p>
                      <Link
                        to={`/p/${p.slug}`}
                        className="focus-ring font-display text-lg font-bold leading-snug text-ink hover:text-indigo-600 dark:hover:text-indigo-300"
                      >
                        {p.name}
                      </Link>
                    </div>
                    <ScoreRing score={p.score} />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">{p.tagline}</p>
                  <ScoreBreakdown product={p} compact className="mt-3 border-0 p-0 shadow-none" />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <FinderBanner />
      <TrustBanner />
    </div>
  );
}

/** Circular 0–10 score gauge that sweeps to its value on mount. */
function ScoreRing({ score }: { score: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, score / 10));
  return (
    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center" aria-label={`Score ${score.toFixed(1)} out of 10`}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="22" cy="22" r={r} fill="none" strokeWidth="3.5" className="stroke-slate-200 dark:stroke-slate-700" />
        <motion.circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="stroke-indigo-500 dark:stroke-indigo-400"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - pct) }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </svg>
      <span className="text-sm font-bold tabular-nums text-ink">{score.toFixed(1)}</span>
    </span>
  );
}

function Hero() {
  const reduce = useReducedMotion();

  const line = (i: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 28, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.8, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section className="relative isolate overflow-hidden bg-[#07050f]">
      {/* Photo backdrop: neon ring + podium with gadgets, anchored right */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 -z-10 bg-cover bg-[position:70%_center] bg-no-repeat lg:bg-right"
        style={{ backgroundImage: `url(/media/hero-bg.jpg)` }}
      />
      {/* Keep the copy legible on narrow screens where the photo sits behind it */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07050f] via-[#07050f]/70 to-transparent lg:via-[#07050f]/20" />

      <div className="mx-auto flex w-full max-w-7xl items-center px-5 py-20 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:px-12">
        <div className="max-w-xl text-white">
          <motion.p {...line(0)} className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300">
            Community-rated
          </motion.p>

          <h1
            className="mt-4 font-display font-bold leading-[1.04] tracking-tight"
            style={{ fontSize: 'clamp(2.5rem, min(4.6vw, 8vh), 4.4rem)' }}
          >
            <motion.span {...line(1)} className="block">
              Gadget reviews,
            </motion.span>
            <motion.span {...line(2)} className="block text-violet-400">
              honestly averaged
            </motion.span>
            <motion.span {...line(3)} className="block">
              by the people who use them.
            </motion.span>
          </h1>

          <motion.p {...line(4)} className="mt-6 max-w-md text-base text-white/75 sm:text-lg">
            Every score you see is computed in real time from real reviews — no sponsored scores, no rounded hype.
          </motion.p>

          <motion.div {...line(5)} className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
            <Button
              asChild
              size="lg"
              className="bg-violet-600 text-white shadow-xl shadow-violet-600/40 transition-all hover:-translate-y-0.5 hover:bg-violet-500"
            >
              <Link to="/catalog">
                Browse the catalog <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/15 bg-white/[0.04] text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <Link to="/finder">
                <Wand2 className="h-4 w-4" aria-hidden="true" /> Find my gadget
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Endless, hover-pausable ribbon of category chips beneath the hero. */
function CategoryMarquee() {
  const chips = [...CATEGORIES, ...CATEGORIES, ...CATEGORIES, ...CATEGORIES];
  return (
    <div className="group relative overflow-hidden border-b border-line bg-surface-raised py-4" aria-hidden="true">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface-raised to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface-raised to-transparent" />
      <div className="animate-marquee flex w-max items-center gap-3 group-hover:[animation-play-state:paused]">
        {chips.map((c, i) => {
          const Icon = CATEGORY_ICONS[c];
          return (
            <span
              key={`${c}-${i}`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line px-4 py-1.5 text-sm font-medium text-ink-muted"
            >
              <Icon className="h-4 w-4 text-indigo-500" />
              {CATEGORY_LABELS[c]}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function RecentlyViewed() {
  const items = useRecentStore((s) => s.items);
  const clear = useRecentStore((s) => s.clear);
  if (items.length === 0) return null;
  return (
    <Section
      title="Pick up where you left off"
      kicker="Recently viewed"
      icon={<Clock className="h-4 w-4" aria-hidden="true" />}
      action={
        <button
          type="button"
          onClick={clear}
          className="focus-ring rounded-lg px-2 py-1 text-sm font-medium text-ink-muted hover:text-ink"
        >
          Clear
        </button>
      }
    >
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {items.map((p) => (
          <li key={p.slug} className="w-44 shrink-0 snap-start sm:w-52">
            <Link
              to={`/p/${p.slug}`}
              className="focus-ring glow-ring card group block overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
            >
              <ProgressiveImage
                src={mediaUrl(p.imageUrl)}
                alt={p.name}
                className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-3">
                <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                <p className="text-xs text-ink-muted">{formatMoney(p.priceMinor, p.currency)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function FinderBanner() {
  return (
    <div className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
      <Reveal>
        <div className="grain relative isolate overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white sm:px-12 sm:py-16">
          <div className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-fuchsia-500/40 blur-[90px]" />
          <div className="absolute -bottom-24 left-10 -z-10 h-72 w-72 rounded-full bg-indigo-500/40 blur-[90px]" />
          <div className="grid-bg absolute inset-0 -z-10" />
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                <Wand2 className="h-4 w-4" aria-hidden="true" /> Gadget finder
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
                Not sure what to buy? <span className="text-gradient">Let the ratings decide.</span>
              </h2>
              <p className="mt-3 text-white/70">
                Pick a category, a budget and what matters most. We rank the catalog live from real reviews.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="btn-shine shrink-0 !bg-white !text-slate-900 shadow-xl hover:!bg-white/90"
            >
              <Link to="/finder">
                Start the finder <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

function TrustBanner() {
  return (
    <div className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
        {[
          { icon: ShieldCheck, title: 'No fake scores', body: 'Averages and histograms are Postgres aggregates over VISIBLE reviews only.', tint: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950' },
          { icon: TrendingUp, title: 'Transparent ranking', body: 'Every trending score ships with its own formula breakdown.', tint: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950' },
          { icon: Sparkles, title: 'Realtime reviews', body: 'New reviews appear on product pages the moment they are posted.', tint: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950' },
        ].map(({ icon: Icon, title, body, tint, bg }, i) => (
          <Reveal key={title} delay={i * 0.08}>
            <div className="card flex h-full gap-4 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
              <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', bg)}>
                <Icon className={cn('h-5 w-5', tint)} aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-base font-bold text-ink">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function Section({
  title,
  kicker,
  icon,
  children,
  linkTo,
  linkLabel,
  action,
}: {
  title: string;
  kicker?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  linkTo?: string;
  linkLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 sm:mt-20 sm:px-6">
      <Reveal>
        <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
          <div>
            {kicker && (
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500 dark:text-indigo-300">
                {icon}
                {kicker}
              </p>
            )}
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
          </div>
          {action}
          {linkTo && (
            <Link
              to={linkTo}
              className="focus-ring group flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950"
            >
              {linkLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </Reveal>
      {children}
    </section>
  );
}

function toCatalogProduct(t: TrendingProduct): CatalogProduct {
  return {
    id: t.id, slug: t.slug, name: t.name, tagline: t.tagline, category: t.category,
    brand: t.brand, priceMinor: t.priceMinor, currency: t.currency, imageUrl: t.imageUrl,
    featured: false, releaseDate: null, createdAt: new Date(0),
    averageRating: t.averageRating, reviewCount: t.reviewCount,
  };
}