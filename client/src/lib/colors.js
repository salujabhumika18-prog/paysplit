/**
 * colors.js — consistent color assignments for friends.
 *
 * Each friend gets a unique color based on their index.
 * Colors are chosen to be visually distinct and work in both light/dark mode.
 */

const PALETTE = [
  { bg: "bg-violet-500",   light: "bg-violet-100  dark:bg-violet-900/30",  text: "text-violet-700  dark:text-violet-300",  ring: "ring-violet-200 dark:ring-violet-800"  },
  { bg: "bg-sky-500",      light: "bg-sky-100     dark:bg-sky-900/30",     text: "text-sky-700     dark:text-sky-300",     ring: "ring-sky-200    dark:ring-sky-800"     },
  { bg: "bg-rose-500",     light: "bg-rose-100    dark:bg-rose-900/30",    text: "text-rose-700    dark:text-rose-300",    ring: "ring-rose-200   dark:ring-rose-800"    },
  { bg: "bg-amber-500",    light: "bg-amber-100   dark:bg-amber-900/30",   text: "text-amber-700   dark:text-amber-300",   ring: "ring-amber-200  dark:ring-amber-800"  },
  { bg: "bg-emerald-500",  light: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-300", ring: "ring-emerald-200 dark:ring-emerald-800"},
  { bg: "bg-pink-500",     light: "bg-pink-100    dark:bg-pink-900/30",    text: "text-pink-700    dark:text-pink-300",    ring: "ring-pink-200   dark:ring-pink-800"    },
  { bg: "bg-cyan-500",     light: "bg-cyan-100    dark:bg-cyan-900/30",    text: "text-cyan-700    dark:text-cyan-300",    ring: "ring-cyan-200   dark:ring-cyan-800"    },
  { bg: "bg-orange-500",   light: "bg-orange-100  dark:bg-orange-900/30",  text: "text-orange-700  dark:text-orange-300",  ring: "ring-orange-200 dark:ring-orange-800" },
];

export function getColor(index) {
  return PALETTE[index % PALETTE.length];
}

export function getColorForName(name, friends) {
  const idx = friends.indexOf(name);
  return getColor(idx >= 0 ? idx : 0);
}
