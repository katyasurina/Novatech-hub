import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const RECENT_MAX = 8;

export interface RecentItem {
  slug: string;
  name: string;
  imageUrl: string;
  brand: string;
  priceMinor: number;
  currency: string;
}

interface RecentState {
  items: RecentItem[];
  push: (item: RecentItem) => void;
  clear: () => void;
}

/** Recently viewed products — newest first, de-duplicated, capped. */
export const useRecentStore = create<RecentState>()(
  persist(
    (set, get) => ({
      items: [],
      push: (item) =>
        set({ items: [item, ...get().items.filter((i) => i.slug !== item.slug)].slice(0, RECENT_MAX) }),
      clear: () => set({ items: [] }),
    }),
    { name: 'novatech-recent' },
  ),
);
