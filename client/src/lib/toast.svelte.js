/**
 * toast.js — simple global toast notification system.
 *
 * HOW IT WORKS:
 * This uses Svelte 5's $state rune at the module level. Since ES modules
 * are singletons (imported once, shared everywhere), every component that
 * imports `toasts` sees the same reactive array.
 *
 * Usage from any component:
 *   import { addToast } from "./toast.svelte.js";
 *   addToast("Item added!", "success");
 */

// Reactive array shared across the whole app
export const toasts = $state([]);

let nextId = 0;

/**
 * Show a toast notification.
 * @param {string} message — text to show
 * @param {"success"|"error"|"info"} type — controls the color
 * @param {number} duration — milliseconds before auto-dismiss (default 3s)
 */
export function addToast(message, type = "success", duration = 3000) {
  const id = nextId++;
  toasts.push({ id, message, type });

  // Auto-remove after duration
  setTimeout(() => {
    const index = toasts.findIndex((t) => t.id === id);
    if (index !== -1) toasts.splice(index, 1);
  }, duration);
}
