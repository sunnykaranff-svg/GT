import { AuraTheme, ThemeConfig } from '../types';

export const AURA_THEMES: Record<AuraTheme, ThemeConfig> = {
  'cyberpunk-pink': {
    id: 'cyberpunk-pink',
    name: 'Cyber Pink',
    primary: '#ff007f',
    secondary: '#ff55a5',
    glow: 'rgba(255, 0, 127, 0.6)',
    bgGradient: 'from-pink-950/40 via-purple-950/20 to-zinc-950',
  },
  'neon-purple': {
    id: 'neon-purple',
    name: 'Neon Violet',
    primary: '#8b5cf6',
    secondary: '#c084fc',
    glow: 'rgba(139, 92, 246, 0.6)',
    bgGradient: 'from-purple-950/40 via-indigo-950/20 to-zinc-950',
  },
  'electric-cyan': {
    id: 'electric-cyan',
    name: 'Electric Cyan',
    primary: '#00f0ff',
    secondary: '#38bdf8',
    glow: 'rgba(0, 240, 255, 0.6)',
    bgGradient: 'from-cyan-950/40 via-slate-950/20 to-zinc-950',
  },
  'emerald-green': {
    id: 'emerald-green',
    name: 'Emerald Matrix',
    primary: '#10b981',
    secondary: '#34d399',
    glow: 'rgba(16, 185, 129, 0.6)',
    bgGradient: 'from-emerald-950/40 via-teal-950/20 to-zinc-950',
  },
  'sunset-amber': {
    id: 'sunset-amber',
    name: 'Sunset Amber',
    primary: '#f59e0b',
    secondary: '#fbbf24',
    glow: 'rgba(245, 158, 11, 0.6)',
    bgGradient: 'from-amber-950/40 via-orange-950/20 to-zinc-950',
  },
  'crimson-fire': {
    id: 'crimson-fire',
    name: 'Crimson Flare',
    primary: '#ef4444',
    secondary: '#f87171',
    glow: 'rgba(239, 68, 68, 0.6)',
    bgGradient: 'from-red-950/40 via-rose-950/20 to-zinc-950',
  },
};
