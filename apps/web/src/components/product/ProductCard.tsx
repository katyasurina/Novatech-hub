import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import type { CatalogProduct } from '@novatech/shared';
import { CATEGORY_LABELS } from '@novatech/shared';
import { formatMoney } from '../../lib/format';
import { cn } from '../../lib/cn';
import { Badge } from '../ui/Badge';
import { RatingDisplay } from '../ui/Ratings';
import { WishlistButton } from './WishlistButton';
import { CompareButton } from './CompareButton';
import { ProgressiveImage } from '../ui/ProgressiveImage';
import { mediaUrl } from '../../lib/media';

interface ProductCardProps {
  product: CatalogProduct;
  className?: string;
  /** Optional footer strip inside the card (e.g. "Saved 2d ago"). */
  footer?: React.ReactNode;
}

/** Fallback artwork when the product's image URL is missing or broken. */
const PLACEHOLDER_IMAGE = '/media/products/placeholder.svg';

/** Catalog/grid card: image, category, rating + count, price, wishlist toggle. */
export function ProductCard({ product, className, footer }: ProductCardProps) {
  const { imageUrl, name, tagline, brand, category, priceMinor, currency, averageRating, reviewCount, slug } =
    product;

  const [imageFailed, setImageFailed] = useState(false);
  const src = imageUrl && !imageFailed ? mediaUrl(imageUrl) : PLACEHOLDER_IMAGE;

  return (
    <Link
      to={`/p/${slug}`}
      className={cn(
        'focus-ring glow-ring group card block overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <ProgressiveImage
          src={src}
          alt={name}
          onError={() => {
            if (imageUrl && !imageFailed) setImageFailed(true);
          }}
          className="h-full w-full object-contain sm:object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* Hover gradient sheen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute left-3 top-3">
          <Badge tone="neutral" className="bg-white/90 text-slate-700 backdrop-blur dark:bg-slate-900/80 dark:text-slate-200">
            {CATEGORY_LABELS[category]}
          </Badge>
        </div>
        <div className="absolute right-3 top-3 z-20 md:translate-y-1 md:opacity-0 md:transition-all md:duration-300 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
          <CompareButton product={product} />
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">{brand}</p>
            <h3 className="mt-1 line-clamp-2 text-[15px] font-bold leading-snug sm:truncate sm:text-lg text-ink transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-300">
              {name}
            </h3>
            <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-ink-muted">{tagline}</p>
          </div>
          <WishlistButton product={product} className="shrink-0" />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex items-center gap-1.5">
            <RatingDisplay value={averageRating} showDenominator={false} />
            <span className="text-[15px] tabular-nums text-ink-faint">({reviewCount})</span>
            <MessageSquare className="hidden sm:block ml-1 h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
          </div>
          <span className="ml-auto shrink-0 text-sm font-bold tabular-nums text-ink sm:text-lg">
            {formatMoney(priceMinor, currency)}
          </span>
        </div>
      </div>

      {footer && <div className="border-t border-line px-4 py-2">{footer}</div>}
    </Link>
  );
}