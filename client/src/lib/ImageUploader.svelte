<script>
  let { onImageSelected } = $props();

  let preview = $state(null);
  let dragging = $state(false);
  let fileInput;

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    if (preview) URL.revokeObjectURL(preview);
    preview = URL.createObjectURL(file);
    onImageSelected(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    dragging = false;
    handleFile(e.dataTransfer.files[0]);
  }

  function handleDragOver(e) {
    e.preventDefault();
    dragging = true;
  }

  function handleDragLeave() {
    dragging = false;
  }

  function handleInputChange(e) {
    handleFile(e.target.files[0]);
  }
</script>

<div
  role="button"
  tabindex="0"
  class="card relative overflow-hidden group cursor-pointer transition-all duration-200
         {dragging
           ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-[var(--bg-primary)] border-emerald-500/50'
           : 'hover:border-emerald-400/50 hover:shadow-lg'}"
  ondrop={handleDrop}
  ondragover={handleDragOver}
  ondragleave={handleDragLeave}
  onclick={() => fileInput.click()}
  onkeydown={(e) => e.key === 'Enter' && fileInput.click()}
>
  {#if preview}
    <div class="p-4 animate-scaleIn">
      <img src={preview} alt="Receipt preview"
           class="max-h-56 mx-auto rounded-xl object-contain" />
      <p class="text-center text-sm text-[var(--text-muted)] mt-3">
        Tap to replace image
      </p>
    </div>
  {:else}
    <div class="p-10 sm:p-14 text-center">
      <!-- Animated upload icon -->
      <div class="relative w-16 h-16 mx-auto mb-4">
        {#if dragging}
          <div class="absolute inset-0 rounded-2xl bg-emerald-500/20 animate-[pulse-ring_1s_ease-out_infinite]"></div>
        {/if}
        <div class="relative w-16 h-16 rounded-2xl bg-[var(--bg-subtle)] flex items-center justify-center
                    group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
          <svg class="w-7 h-7 text-[var(--text-muted)] group-hover:text-emerald-500 transition-colors
                      {dragging ? 'text-emerald-500 -translate-y-1' : ''} transition-transform"
               fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                  d="M12 16V4m0 0L8 8m4-4l4 4" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                  d="M2 17l.621 2.485A2 2 0 004.561 21h14.878a2 2 0 001.94-1.515L22 17" />
          </svg>
        </div>
      </div>

      <p class="font-semibold text-[var(--text-primary)] mb-1">
        {dragging ? "Drop it here!" : "Upload receipt"}
      </p>
      <p class="text-sm text-[var(--text-muted)]">
        Drag & drop or tap to browse
      </p>
      <div class="flex items-center justify-center gap-2 mt-4">
        <span class="text-[10px] text-[var(--text-muted)] px-2 py-0.5 rounded-full bg-[var(--bg-subtle)]">JPG</span>
        <span class="text-[10px] text-[var(--text-muted)] px-2 py-0.5 rounded-full bg-[var(--bg-subtle)]">PNG</span>
        <span class="text-[10px] text-[var(--text-muted)] px-2 py-0.5 rounded-full bg-[var(--bg-subtle)]">HEIC</span>
      </div>
    </div>
  {/if}
</div>

<input
  type="file"
  accept="image/*"
  class="hidden"
  bind:this={fileInput}
  onchange={handleInputChange}
/>
