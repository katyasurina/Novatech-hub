import { NavLink } from 'react-router-dom';
import { Flame, GitCompareArrows, Home, LayoutGrid, Search, Wand2 } from 'lucide-react';
import { usePaletteStore } from '../../stores/palette';
import { useCompareStore } from '../../stores/compare';
import { cn } from '../../lib/cn';

const TAB = 'focus-ring relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors';

/** Mobile-only tab bar: the primary routes within thumb reach. */
export function BottomNav() {
  const setOpen = usePaletteStore((s) => s.setOpen);
  const compareCount = useCompareStore((s) => s.items.length);

  const item = (to: string, label: string, Icon: typeof Home, end = false) => (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(TAB, isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-ink-muted active:text-ink')
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'relative flex h-7 w-11 items-center justify-center rounded-full transition-all duration-300',
              isActive && 'bg-indigo-100 dark:bg-indigo-950',
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label === 'Compare' && compareCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-fuchsia-500 px-1 text-[10px] font-bold text-white">
                {compareCount}
              </span>
            )}
          </span>
          {label}
        </>
      )}
    </NavLink>
  );

  return (
    <nav
      aria-label="Quick navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/90 px-2 pt-1 backdrop-blur-xl md:hidden"
    >
      <div className="flex items-stretch">
        {item('/', 'Home', Home, true)}
        {item('/catalog', 'Catalog', LayoutGrid)}
        {item('/trending', 'Trending', Flame)}
        {item('/finder', 'Finder', Wand2)}
        {item('/compare', 'Compare', GitCompareArrows)}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(TAB, 'text-ink-muted active:text-ink')}
        >
          <span className="flex h-7 w-11 items-center justify-center">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          Search
        </button>
      </div>
    </nav>
  );
}