import { GitCompareArrows } from 'lucide-react';
import { useCompareStore, COMPARE_MAX } from '../../stores/compare';
import { toast } from '../../stores/toast';
import { cn } from '../../lib/cn';

interface CompareButtonProps {
  product: { slug: string; name: string; imageUrl: string };
  className?: string;
  /** Show the text label next to the icon (product page). */
  label?: boolean;
}

/** Toggles a product in the compare tray (max COMPARE_MAX). Safe inside a <Link>. */
export function CompareButton({ product, className, label = false }: CompareButtonProps) {
  const active = useCompareStore((s) => s.items.some((i) => i.slug === product.slug));
  const toggle = useCompareStore((s) => s.toggle);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${product.name} from comparison` : `Compare ${product.name}`}
      title={active ? 'Remove from comparison' : 'Add to comparison'}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const result = toggle({ slug: product.slug, name: product.name, imageUrl: product.imageUrl });
        if (result === 'full') toast.info('Comparison is full', `You can compare up to ${COMPARE_MAX} products.`);
      }}
      className={cn(
        'focus-ring inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
        label ? 'h-10 px-3.5' : 'h-8 w-8',
        active
          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
          : 'bg-white/90 text-slate-600 ring-1 ring-black/5 hover:bg-white hover:text-indigo-600 dark:bg-slate-900/80 dark:text-slate-300 dark:ring-white/10 dark:hover:text-indigo-300',
        className,
      )}
    >
      <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
      {label && <span>{active ? 'In comparison' : 'Compare'}</span>}
    </button>
  );
}
