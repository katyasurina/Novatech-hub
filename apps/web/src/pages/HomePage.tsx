import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Flame,
  Sparkles,
  ShieldCheck,
  Star,
  TrendingUp,
  Wand2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { CatalogProduct, HomeAggregates, TrendingProduct } from '@novatech/shared';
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
import { formatMoney, formatRating } from '../lib/format';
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
      <Hero data={data} />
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

const SHOWCASE_INTERVAL = 4200;

/**
 * Products that take turns on the hero stage: everything the home payload
 * carries, de-duplicated, best-rated first. Products sitting at the flat 7.2
 * seed score go last so the stage opens on something that stands out.
 */
function pickShowcase(data: HomeAggregates): TrendingProduct[] {
  const seen = new Set<string>();
  const pool: TrendingProduct[] = [];
  for (const p of [
    ...data.featured,
    ...data.trending,
    ...data.categories.map((c) => c.bestSeller).filter((p): p is TrendingProduct => p !== null),
  ]) {
    if (!seen.has(p.id)) {
      seen.add(p.id);
      pool.push(p);
    }
  }
  const flat = (p: TrendingProduct) =>
    p.score.toFixed(1) === '7.2' || (p.averageRating !== null && p.averageRating.toFixed(1) === '7.2');
  return pool
    .sort(
      (a, b) =>
        Number(flat(a)) - Number(flat(b)) ||
        (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
        b.reviewCount - a.reviewCount,
    )
    .slice(0, 6);
}

function Hero({ data }: { data: HomeAggregates }) {
  const reduce = useReducedMotion();
  const items = pickShowcase(data);

  const line = (i: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 28, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.8, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section className="grain relative isolate overflow-hidden bg-[#07050f]">
      {/* Static backdrop: deep violet falloff toward the stage. Never changes. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_72%_45%,#2a1250_0%,#130a29_45%,#07050f_80%)]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#07050f] to-transparent" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-5 pb-14 pt-12 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-4 lg:px-12 lg:py-10">
        <div className="relative z-10 max-w-2xl text-white">
          <motion.p
            {...line(0)}
            className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300"
          >
            Community-rated
          </motion.p>

          <h1
            className="mt-4 font-display font-bold leading-[1.04] tracking-tight"
            style={{ fontSize: 'clamp(2.5rem, min(4.6vw, 8vh), 4.4rem)' }}
          >
            <motion.span {...line(1)} className="block">
              Gadget reviews,
            </motion.span>
            <motion.span {...line(2)} className="block bg-gradient-to-r from-violet-300 via-violet-400 to-fuchsia-300 bg-clip-text pb-1 text-transparent">
              honestly averaged
            </motion.span>
            <motion.span {...line(3)} className="block">
              by the people who use them.
            </motion.span>
          </h1>

          <motion.p {...line(4)} className="mt-6 max-w-md text-base text-white/70 sm:text-lg">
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
              <Link to="/trending">What&rsquo;s trending</Link>
            </Button>
          </motion.div>
        </div>

        {items.length > 0 && <ShowcaseStage items={items} />}
      </div>
    </section>
  );
}

/**
 * Neon ring + podium that stay put while products take turns on it.
 * Auto-advances, pauses on hover/focus, and dots let you jump to any product.
 */
function ShowcaseStage({ items }: { items: TrendingProduct[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = items[index % items.length]!;

  useEffect(() => {
    if (paused || reduce || items.length < 2) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % items.length), SHOWCASE_INTERVAL);
    return () => window.clearTimeout(t);
  }, [index, paused, reduce, items.length]);

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.35, ease }}
      className="relative mx-auto aspect-[1/0.92] w-full max-w-[640px]"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Glow pooled behind the ring */}
      <div aria-hidden="true" className="absolute left-1/2 top-[40%] h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/25 blur-[100px]" />

      {/* Neon ring */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[2%] aspect-square w-[72%] -translate-x-1/2 rounded-full border-[3px] border-violet-50"
        style={{
          boxShadow:
            '0 0 4px 1px #ede9fe, 0 0 16px 3px #a78bfa, 0 0 46px 8px rgba(139,92,246,.6), inset 0 0 4px 1px #ede9fe, inset 0 0 18px 3px rgba(167,139,250,.55)',
        }}
      />

      {/* Podium: lower tier, upper tier, rim light */}
      <div aria-hidden="true" className="absolute bottom-[2%] left-1/2 h-[17%] w-[96%] -translate-x-1/2">
        <div className="absolute inset-x-0 bottom-0 h-[78%] rounded-[50%] bg-gradient-to-b from-[#3a2470] via-[#1c1138] to-[#0a0616] shadow-[0_40px_90px_-10px_rgba(124,58,237,.6)]" />
        <div className="absolute inset-x-0 top-[6%] h-[64%] rounded-[50%] bg-[radial-gradient(60%_80%_at_50%_20%,#5a3a9e_0%,#2a1a52_60%,#1a1033_100%)] shadow-[inset_0_2px_0_rgba(221,214,254,.55),0_0_28px_rgba(139,92,246,.45)]" />
      </div>
      <div aria-hidden="true" className="absolute bottom-[9%] left-1/2 h-[17%] w-[76%] -translate-x-1/2">
        <div className="absolute inset-x-0 bottom-0 h-[72%] rounded-[50%] bg-gradient-to-b from-[#4a2f8a] via-[#24164a] to-[#120a24]" />
        <div className="absolute inset-x-0 top-0 h-[66%] rounded-[50%] bg-[radial-gradient(55%_80%_at_50%_25%,#7c5cd6_0%,#3b2378_50%,#1f1240_100%)] shadow-[inset_0_2px_0_rgba(237,233,254,.75),0_0_36px_rgba(167,139,250,.55)]" />
        {/* Light flash across the podium every time a product lands */}
        <motion.div
          key={`flash-${index}`}
          className="absolute inset-x-[12%] top-[4%] h-[56%] rounded-[50%] bg-violet-300/40 blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0] }}
          transition={{ duration: 1.1, delay: 0.35, ease: 'easeOut' }}
        />
      </div>

      {/* The product on stage */}
      <div className="absolute bottom-[19%] left-1/2 w-[54%] -translate-x-1/2" style={{ perspective: 1200 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={current.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -70, rotateY: -28, scale: 0.85, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, rotateY: 0, scale: 1, filter: 'blur(0px)' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, rotateY: 28, scale: 0.85, filter: 'blur(6px)' }}
            transition={{ duration: 0.85, ease }}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Link
                to={`/p/${current.slug}`}
                className="focus-ring group block overflow-hidden rounded-[1.75rem] bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,.7),0_0_50px_-5px_rgba(139,92,246,.55)] ring-1 ring-white/20"
                aria-label={`${current.name} — ${formatRating(current.averageRating ?? current.score)} out of 10`}
              >
                <img
                  src={mediaUrl(current.imageUrl)}
                  alt=""
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Name + score tag, swaps in sync with the product */}
      <div className="absolute right-0 top-[8%] z-10 sm:right-[-2%]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.5, ease }}
            className="glass flex items-center gap-3 rounded-2xl py-2.5 pl-4 pr-3 text-white shadow-2xl shadow-black/40"
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-200/80">
                {current.brand}
              </span>
              <span className="block max-w-[11rem] truncate font-display text-base font-bold">{current.name}</span>
            </span>
            <span className="flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1.5 font-display text-lg font-bold tabular-nums">
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" aria-hidden="true" />
              {formatRating(current.averageRating ?? current.score)}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      {items.length > 1 && (
        <div className="absolute inset-x-0 -bottom-3 flex justify-center gap-2" role="tablist" aria-label="Showcased products">
          {items.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={p.name}
              onClick={() => setIndex(i)}
              className="focus-ring relative h-1.5 w-8 overflow-hidden rounded-full bg-white/15"
            >
              {i === index && (
                <motion.span
                  key={`bar-${index}-${paused}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-violet-300"
                  initial={{ width: paused || reduce ? '100%' : '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: paused || reduce ? 0 : SHOWCASE_INTERVAL / 1000, ease: 'linear' }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </motion.div>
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