<script>
  import { toasts } from "./toast.svelte.js";
</script>

{#if toasts.length > 0}
  <div class="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:w-80 z-50 space-y-2 pointer-events-none">
    {#each toasts as toast (toast.id)}
      <div
        class="pointer-events-auto rounded-2xl px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-sm
               animate-[slideIn_0.25s_ease-out]
               {toast.type === 'success' ? 'bg-emerald-600/95 text-white' : ''}
               {toast.type === 'error'   ? 'bg-red-600/95 text-white' : ''}
               {toast.type === 'info'    ? 'bg-[var(--bg-card)]/95 text-[var(--text-primary)] border border-[var(--border-default)]' : ''}"
      >
        <div class="flex items-center gap-2">
          {#if toast.type === 'success'}
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          {:else if toast.type === 'error'}
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          {/if}
          {toast.message}
        </div>
      </div>
    {/each}
  </div>
{/if}
