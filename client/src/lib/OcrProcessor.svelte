<script>
  import { createWorker } from "tesseract.js";
  import { parseReceipt } from "./parseReceipt.js";

  let { imageFile, onParsed, onManualEntry } = $props();

  let status = $state("idle");
  let progress = $state(0);
  let rawText = $state("");
  let statusMessage = $state("Initializing...");

  $effect(() => {
    if (!imageFile) return;
    status = "processing";
    progress = 0;
    rawText = "";
    statusMessage = "Downloading OCR engine...";
    runOcr(imageFile);
  });

  async function runOcr(file) {
    try {
      const worker = await createWorker("eng", 1, {
        logger: (info) => {
          if (info.status === "loading tesseract core") statusMessage = "Loading OCR engine...";
          else if (info.status === "initializing tesseract") statusMessage = "Preparing scanner...";
          else if (info.status === "recognizing text") {
            statusMessage = "Reading receipt...";
            progress = Math.round(info.progress * 100);
          }
        },
      });

      const { data } = await worker.recognize(file);
      rawText = data.text;
      await worker.terminate();

      const result = parseReceipt(data.text);
      if (result.items.length === 0 && !result.total) {
        status = "no-items";
        onParsed(result);
      } else {
        status = "done";
        onParsed(result);
      }
    } catch (err) {
      console.error("OCR failed:", err);
      status = "error";
    }
  }
</script>

{#if status === "processing"}
  <div class="card p-6 animate-fadeIn">
    <div class="flex items-center gap-3 mb-4">
      <div class="relative">
        <div class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
          <div class="w-4 h-4 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin"></div>
        </div>
      </div>
      <div>
        <p class="text-sm font-medium text-[var(--text-primary)]">{statusMessage}</p>
        {#if progress > 0}
          <p class="text-xs text-[var(--text-muted)]">{progress}% complete</p>
        {:else}
          <p class="text-xs text-[var(--text-muted)]">First scan downloads ~2MB (cached after)</p>
        {/if}
      </div>
    </div>

    <!-- Progress bar -->
    <div class="w-full h-1.5 bg-[var(--bg-subtle)] rounded-full overflow-hidden">
      <div
        class="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500 ease-out"
        style="width: {Math.max(progress, 5)}%"
      ></div>
    </div>

    <!-- Skeleton items -->
    <div class="mt-5 space-y-3">
      {#each [1, 2, 3] as _, i}
        <div class="flex justify-between" style="animation-delay: {i * 100}ms">
          <div class="h-4 rounded-lg skeleton w-2/5"></div>
          <div class="h-4 rounded-lg skeleton w-14"></div>
        </div>
      {/each}
    </div>
  </div>

{:else if status === "error"}
  <div class="card p-5 border-red-200 dark:border-red-800/50 animate-scaleIn">
    <div class="flex items-start gap-3">
      <div class="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
        <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </div>
      <div>
        <p class="font-medium text-[var(--text-primary)] mb-1">Couldn't read this receipt</p>
        <p class="text-sm text-[var(--text-secondary)] mb-3">Image may be too blurry or dark. You can enter items by hand instead.</p>
        <button onclick={onManualEntry}
          class="bg-[var(--text-primary)] text-[var(--bg-card)] text-sm font-medium px-4 py-2 rounded-xl hover:opacity-90 transition-opacity">
          Enter items manually
        </button>
      </div>
    </div>
  </div>

{:else if status === "no-items"}
  <div class="card p-5 border-amber-200 dark:border-amber-800/50 animate-scaleIn">
    <div class="flex items-start gap-3">
      <div class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
        <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M12 3l9.66 16.5H2.34L12 3z"/>
        </svg>
      </div>
      <div>
        <p class="font-medium text-[var(--text-primary)] mb-1">No items found</p>
        <p class="text-sm text-[var(--text-secondary)] mb-3">OCR couldn't identify prices on this receipt.</p>
        <button onclick={onManualEntry}
          class="bg-[var(--text-primary)] text-[var(--bg-card)] text-sm font-medium px-4 py-2 rounded-xl hover:opacity-90 transition-opacity">
          Add items manually
        </button>
      </div>
    </div>
    {#if rawText}
      <details class="mt-3 text-sm text-[var(--text-muted)]">
        <summary class="cursor-pointer hover:text-[var(--text-secondary)]">Show raw OCR text</summary>
        <pre class="mt-2 p-3 bg-[var(--bg-subtle)] rounded-xl text-xs whitespace-pre-wrap max-h-40 overflow-y-auto">{rawText}</pre>
      </details>
    {/if}
  </div>

{:else if status === "done" && rawText}
  <details class="text-sm text-[var(--text-muted)]">
    <summary class="cursor-pointer hover:text-[var(--text-secondary)]">Show raw OCR text</summary>
    <pre class="mt-2 p-3 card text-xs whitespace-pre-wrap max-h-40 overflow-y-auto">{rawText}</pre>
  </details>
{/if}
