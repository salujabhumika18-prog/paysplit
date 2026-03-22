<script>
  import { createSession, updateSession, getShareUrl, getWhatsAppUrl } from "./api.js";
  import { addToast } from "./toast.svelte.js";

  let { sessionId, onSaved, sessionData } = $props();

  let saving = $state(false);
  let copied = $state(false);
  let error = $state("");

  let shareUrl = $derived(sessionId ? getShareUrl(sessionId) : "");

  async function saveAndShare() {
    saving = true;
    error = "";
    try {
      if (sessionId) {
        await updateSession(sessionId, sessionData);
        addToast("Link updated!");
      } else {
        const session = await createSession(sessionData);
        onSaved(session.id);
        addToast("Share link created!");
      }
    } catch {
      error = "Failed to save. Is the server running?";
      addToast("Save failed — check server", "error");
    } finally {
      saving = false;
    }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(shareUrl); }
    catch {
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    copied = true;
    addToast("Link copied!");
    setTimeout(() => { copied = false; }, 2000);
  }
</script>

<div class="card overflow-hidden animate-slideUp">
  <div class="px-5 py-3 border-b border-[var(--border-default)]">
    <h2 class="text-sm font-semibold text-[var(--text-primary)]">Share</h2>
  </div>

  <div class="p-5 space-y-3">
    {#if !sessionId}
      <p class="text-sm text-[var(--text-secondary)]">
        Save this split to get a shareable link.
      </p>
      <button onclick={saveAndShare} disabled={saving}
        class="w-full bg-[var(--text-primary)] text-[var(--bg-card)] font-medium py-3 rounded-xl
               hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50">
        {saving ? "Saving..." : "Save & Get Share Link"}
      </button>
    {:else}
      <div class="flex items-center gap-2">
        <input type="text" value={shareUrl} readonly
          class="flex-1 px-3.5 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-xl text-sm text-[var(--text-secondary)] font-mono" />
        <button onclick={copyLink}
          class="px-4 py-2.5 border border-[var(--border-default)] rounded-xl text-sm font-medium
                 hover:bg-[var(--bg-subtle)] transition-all active:scale-[0.97]
                 {copied ? 'text-emerald-600 border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-700' : 'text-[var(--text-secondary)]'}">
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        <a href={getWhatsAppUrl(`Hey! Here's our bill split: ${shareUrl}`)}
          target="_blank" rel="noopener noreferrer"
          class="inline-flex items-center gap-2 bg-[#25D366] text-white text-sm font-medium px-4 py-2.5 rounded-xl
                 hover:bg-[#22c55e] active:scale-[0.97] transition-all">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          WhatsApp
        </a>

        <button onclick={saveAndShare} disabled={saving}
          class="inline-flex items-center gap-1.5 border border-[var(--border-default)] text-[var(--text-secondary)]
                 text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-[var(--bg-subtle)] transition-colors disabled:opacity-50">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          {saving ? "Saving..." : "Update"}
        </button>
      </div>
    {/if}

    {#if error}
      <p class="text-xs text-red-500">{error}</p>
    {/if}
  </div>
</div>
