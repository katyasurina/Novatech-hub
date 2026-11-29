import { useRef } from 'react';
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
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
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
import { Counter } from '../components/motion/Counter';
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

function Hero({ data }: { data: HomeAggregates }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 });
  const sy = useSpring(my, { stiffness: 80, damping: 20 });
  const fx = useTransform(sx, (v) => v * -22);
  const fy = useTransform(sy, (v) => v * -16);

  // Scroll-linked parallax: backdrop drifts slower, copy fades and lifts away.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgScroll = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 160]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0]);

  const totalProducts = data.categories.reduce((n, c) => n + c.count, 0);
  const leaders = data.trending.slice(0, 3);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const line = (i: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 28, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.8, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      className="grain relative isolate flex min-h-[max(600px,calc(100svh-4rem))] flex-col justify-center overflow-hidden bg-slate-950"
    >
      {/* Layered backdrop: photo, aurora blobs, grid, legibility gradient */}
      <motion.div style={{ y: bgScroll }} className="absolute inset-x-0 -top-40 bottom-0 -z-10 bg-[radial-gradient(120%_90%_at_20%_0%,#1e1b4b_0%,#0b0b1f_55%,#05050f_100%)]">
        <div className="animate-float absolute -left-24 top-10 h-[420px] w-[420px] rounded-full bg-indigo-500/40 blur-[110px]" />
        <div className="animate-float-slow absolute right-[8%] top-[18%] h-[360px] w-[360px] rounded-full bg-fuchsia-500/30 blur-[110px]" />
        <div className="animate-float absolute bottom-[-10%] left-[35%] h-[300px] w-[300px] rounded-full bg-amber-400/20 blur-[100px]" />
        <div className="grid-bg absolute inset-0" />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950/80 to-transparent" />
      </motion.div>

      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-8 pt-14 sm:px-8 sm:pb-36 sm:pt-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:px-12"
      >
        <div className="max-w-2xl text-left text-white">
          <motion.p
            {...line(0)}
            className="glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-violet-200"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping-soft absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Community-rated · live
          </motion.p>

          <h1
            className="mt-6 font-display font-bold leading-[1.04] tracking-tight"
            style={{ fontSize: 'clamp(2.5rem, min(5.6vw, 8.6vh), 5.25rem)' }}
          >
            <motion.span {...line(1)} className="block">
              Gadget reviews,
            </motion.span>
            <motion.span {...line(2)} className="text-gradient block pb-1">
              honestly averaged
            </motion.span>
            <motion.span {...line(3)} className="block text-white/95">
              by the people who use them.
            </motion.span>
          </h1>

          <motion.p {...line(4)} className="mt-6 max-w-md text-base text-white/75 sm:text-lg">
            Every score is computed in real time from real reviews — no sponsored scores, no rounded hype.
          </motion.p>

          <motion.div {...line(5)} className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4">
            <Button
              asChild
              size="lg"
              className="btn-shine bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-xl shadow-violet-600/40 transition-all hover:-translate-y-0.5 hover:shadow-violet-500/60"
            >
              <Link to="/catalog">
                Browse the catalog <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="glass border-white/25 text-white hover:border-white/50 hover:bg-white/15 hover:text-white"
            >
              <Link to="/finder">
                <Wand2 className="h-4 w-4" aria-hidden="true" /> Find my gadget
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Live ranking card (desktop): a clean list, no photography */}
        {leaders.length > 0 && (
          <motion.div
            style={{ x: fx, y: fy }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="hidden lg:block"
          >
            <div className="glass rounded-3xl p-6 text-white shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-display text-lg font-bold">
                  <TrendingUp className="h-5 w-5 text-amber-300" aria-hidden="true" /> Live ranking
                </p>
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> updating
                </span>
              </div>
              <ol className="mt-5 space-y-3">
                {leaders.map((p, i) => (
                  <motion.li
                    key={p.id}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.9 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      to={`/p/${p.slug}`}
                      className="focus-ring group flex items-center gap-4 rounded-2xl bg-white/[0.06] p-3 transition-colors hover:bg-white/[0.12]"
                    >
                      <span className="w-6 text-center font-display text-xl font-bold text-white/50">{i + 1}</span>
                      <img
                        src={mediaUrl(p.imageUrl)}
                        alt=""
                        className="h-12 w-12 shrink-0 rounded-xl bg-white/10 object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{p.name}</span>
                        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/10">
                          <motion.span
                            className="block h-full rounded-full bg-gradient-to-r from-indigo-400 to-fuchsia-400"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, p.score * 10)}%` }}
                            transition={{ duration: 1.1, delay: 1.2 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </span>
                      </span>
                      <span className="font-display text-2xl font-bold tabular-nums">{p.score.toFixed(1)}</span>
                    </Link>
                  </motion.li>
                ))}
              </ol>
              <Link
                to="/trending"
                className="focus-ring mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-200 hover:text-white"
              >
                Full ranking <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Stats strip */}
      <div className="relative px-4 pb-6 sm:absolute sm:inset-x-0 sm:bottom-0 sm:px-8 lg:px-12">
        <motion.dl
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="glass mx-auto grid max-w-7xl grid-cols-2 divide-white/10 rounded-2xl text-white sm:grid-cols-4 sm:divide-x"
        >
          {[
            { k: 'Gadgets rated', v: totalProducts, s: '' },
            { k: 'Categories', v: CATEGORIES.length, s: '' },
            { k: 'Rating scale', v: 10, s: '-point' },
            { k: 'Sponsored scores', v: 0, s: '' },
          ].map((s) => (
            <div key={s.k} className="px-4 py-3 text-center sm:py-4">
              <dd className="font-display text-2xl font-bold tabular-nums sm:text-3xl">
                <Counter value={s.v} suffix={s.s} />
              </dd>
              <dt className="mt-0.5 text-[11px] uppercase tracking-widest text-white/60">{s.k}</dt>
            </div>
          ))}
        </motion.dl>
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
