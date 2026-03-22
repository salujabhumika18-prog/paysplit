<script>
  import QRCode from "qrcode";
  import { buildUpiUrl } from "./upi.js";
  import { getColorForName } from "./colors.js";

  let { name, amount, upiId, upiName, friends = [] } = $props();

  let showQr = $state(false);
  let qrDataUrl = $state("");

  let color = $derived(getColorForName(name, friends));
  let upiUrl = $derived(buildUpiUrl(upiId, upiName, amount, `PaySplit - ${name}'s share`));

  $effect(() => {
    if (showQr && upiUrl) {
      QRCode.toDataURL(upiUrl, {
        width: 200, margin: 2,
        color: { dark: "#000000", light: "#ffffff" },
      }).then((url) => { qrDataUrl = url; });
    }
  });
</script>

<div class="px-5 py-4 space-y-3 animate-slideUp">
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-full {color.bg} flex items-center justify-center text-white font-bold text-sm shadow-sm">
        {name[0].toUpperCase()}
      </div>
      <div>
        <span class="font-medium text-[var(--text-primary)] text-sm">{name}</span>
        {#if amount > 0 && upiId}
          <p class="text-[11px] text-[var(--text-muted)]">Tap to pay via UPI</p>
        {/if}
      </div>
    </div>
    <span class="text-xl font-bold tabular-nums {amount > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}">
      ₹{amount.toFixed(2)}
    </span>
  </div>

  {#if amount > 0 && upiId}
    <div class="flex flex-wrap gap-2">
      <a href={upiUrl}
        class="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2 rounded-xl
               active:scale-[0.97] transition-all shadow-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
        </svg>
        Pay via UPI
      </a>
      <button onclick={() => showQr = !showQr}
        class="inline-flex items-center gap-1.5 border border-[var(--border-default)] text-[var(--text-secondary)] text-sm font-medium
               px-3 py-2 rounded-xl hover:bg-[var(--bg-subtle)] transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M4 4h4v4H4V4zm12 0h4v4h-4V4zM4 16h4v4H4v-4zm12 4h4v-4h-4v4z"/>
        </svg>
        {showQr ? "Hide" : "QR"}
      </button>
    </div>

    {#if showQr}
      <div class="flex flex-col items-center py-2 animate-scaleIn">
        {#if qrDataUrl}
          <img src={qrDataUrl} alt="UPI QR for {name}" class="w-44 h-44 rounded-2xl shadow-sm" />
          <p class="text-[11px] text-[var(--text-muted)] mt-2">Scan with any UPI app</p>
        {:else}
          <div class="w-44 h-44 rounded-2xl skeleton"></div>
        {/if}
      </div>
    {/if}
  {/if}
</div>
