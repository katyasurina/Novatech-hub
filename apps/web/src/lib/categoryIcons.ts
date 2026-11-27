import { Camera, Cpu, Headphones, Home, Smartphone, Watch, type LucideIcon } from 'lucide-react';
import type { Category } from '@novatech/shared';

/** One icon per catalog category, shared by the home page, finder and marquee. */
export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  AUDIO: Headphones,
  WEARABLES: Watch,
  SMART_HOME: Home,
  MOBILE: Smartphone,
  COMPUTING: Cpu,
  PHOTOGRAPHY: Camera,
};

/** Tailwind gradient classes per category, used for tinted icon tiles. */
export const CATEGORY_TINTS: Record<Category, string> = {
  AUDIO: 'from-indigo-500 to-violet-500',
  WEARABLES: 'from-emerald-500 to-teal-500',
  SMART_HOME: 'from-amber-500 to-orange-500',
  MOBILE: 'from-sky-500 to-cyan-500',
  COMPUTING: 'from-fuchsia-500 to-pink-500',
  PHOTOGRAPHY: 'from-rose-500 to-red-500',
};
