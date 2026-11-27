import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Maximum products that can be compared side by side. */
export const COMPARE_MAX = 4;

export interface CompareItem {
  slug: string;
  name: string;
  imageUrl: string;
}

interface CompareState {
  items: CompareItem[];
  /** Returns false when the tray is full and the item was not added. */
  add: (item: CompareItem) => boolean;
  remove: (slug: string) => void;
  toggle: (item: CompareItem) => 'added' | 'removed' | 'full';
  clear: () => void;
}

/** Compare tray — persisted in localStorage so it survives reloads. */
export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) => {
        const { items } = get();
        if (items.some((i) => i.slug === item.slug)) return true;
        if (items.length >= COMPARE_MAX) return false;
        set({ items: [...items, item] });
        return true;
      },
      remove: (slug) => set({ items: get().items.filter((i) => i.slug !== slug) }),
      toggle: (item) => {
        const { items } = get();
        if (items.some((i) => i.slug === item.slug)) {
          set({ items: items.filter((i) => i.slug !== item.slug) });
          return 'removed';
        }
        if (items.length >= COMPARE_MAX) return 'full';
        set({ items: [...items, item] });
        return 'added';
      },
      clear: () => set({ items: [] }),
    }),
    { name: 'novatech-compare' },
  ),
);
