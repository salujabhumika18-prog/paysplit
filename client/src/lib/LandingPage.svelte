<script>
  let { onGetStarted } = $props();
</script>

<div class="space-y-6 animate-fadeIn">
  <!-- Hero -->
  <div class="card p-8 sm:p-14 text-center relative overflow-hidden">
    <!-- Decorative gradient blobs -->
    <div class="absolute -top-20 -right-20 w-60 h-60 bg-emerald-400/10 dark:bg-emerald-400/5 rounded-full blur-3xl"></div>
    <div class="absolute -bottom-20 -left-20 w-60 h-60 bg-violet-400/10 dark:bg-violet-400/5 rounded-full blur-3xl"></div>

    <div class="relative">
      <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center mx-auto mb-5 shadow-lg">
        <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
        </svg>
      </div>

      <h2 class="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-3 tracking-tight">
        Split bills in seconds
      </h2>
      <p class="text-[var(--text-secondary)] max-w-sm mx-auto mb-8 leading-relaxed">
        Snap a photo of any receipt. We read it, split it among friends, and
        let everyone pay via UPI.
      </p>

      <button
        onclick={onGetStarted}
        class="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-base px-8 py-3.5 rounded-2xl
               active:scale-[0.98] transition-all shadow-lg shadow-emerald-600/20 hover:shadow-emerald-500/30
               dark:shadow-emerald-600/10"
      >
        Upload a Receipt
      </button>
      <p class="text-xs text-[var(--text-muted)] mt-4">Free. No sign-up required.</p>
    </div>
  </div>

  <!-- How it works -->
  <div class="card p-6 sm:p-8">
    <p class="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider text-center mb-5">How it works</p>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
      {#each [
        { step: "1", title: "Scan", desc: "Upload a receipt photo. OCR reads it instantly.", color: "emerald",
          icon: "M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" },
        { step: "2", title: "Split", desc: "Add friends. Pick who ate what or split equally.", color: "violet",
          icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" },
        { step: "3", title: "Pay", desc: "Share a link. Friends pay via UPI or QR code.", color: "amber",
          icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
      ] as s, i}
        <div class="text-center animate-slideUp" style="animation-delay: {i * 80}ms">
          <div class="w-12 h-12 rounded-2xl bg-{s.color}-100 dark:bg-{s.color}-900/30 flex items-center justify-center mx-auto mb-3">
            <svg class="w-6 h-6 text-{s.color}-600 dark:text-{s.color}-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d={s.icon} />
            </svg>
          </div>
          <div class="text-[10px] font-bold text-{s.color}-600 dark:text-{s.color}-400 uppercase tracking-widest mb-1">Step {s.step}</div>
          <h4 class="font-semibold text-[var(--text-primary)] mb-1">{s.title}</h4>
          <p class="text-sm text-[var(--text-secondary)] leading-relaxed">{s.desc}</p>
        </div>
      {/each}
    </div>
  </div>
</div>
