<script>
  let { upiId, upiName, onUpiChanged } = $props();

  let editId = $state("");
  let editName = $state("");
  let editing = $state(false);
  let saved = $derived(upiId !== "" && !editing);
  let error = $state("");

  function isValidUpiId(id) { return /^[\w.\-]+@[\w.\-]+$/.test(id); }

  function save() {
    const trimmedId = editId.trim();
    const trimmedName = editName.trim();
    if (!trimmedId) return;
    if (!isValidUpiId(trimmedId)) {
      error = "Format: yourname@bankhandle";
      return;
    }
    error = "";
    onUpiChanged({ upiId: trimmedId, upiName: trimmedName || "PaySplit User" });
    editing = false;
  }

  function startEdit() {
    editId = upiId;
    editName = upiName;
    editing = true;
  }
</script>

<div class="card overflow-hidden animate-slideUp">
  <div class="px-5 py-3 border-b border-[var(--border-default)] flex items-center justify-between">
    <h2 class="text-sm font-semibold text-[var(--text-primary)]">UPI Payment</h2>
    {#if saved}
      <button onclick={startEdit}
        class="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700">Edit</button>
    {/if}
  </div>

  <div class="p-5">
    {#if saved}
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
          <svg class="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <div class="text-sm">
          <p class="font-medium text-[var(--text-primary)]">{upiId}</p>
          <p class="text-[var(--text-muted)] text-xs">{upiName}</p>
        </div>
      </div>
    {:else}
      <div class="space-y-3">
        <p class="text-sm text-[var(--text-secondary)]">
          Enter your UPI ID so friends can pay you directly.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="upi-id" class="text-xs font-medium text-[var(--text-muted)] mb-1.5 block">UPI ID</label>
            <input id="upi-id" type="text" bind:value={editId} placeholder="name@okaxis"
              class="w-full px-3.5 py-2.5 bg-[var(--bg-subtle)] border rounded-xl text-sm text-[var(--text-primary)]
                     focus:outline-none focus:ring-2 transition-colors
                     {error ? 'border-red-400 focus:ring-red-400' : 'border-[var(--border-default)] focus:ring-emerald-500'}"
              oninput={() => error = ""}
              onkeydown={(e) => e.key === "Enter" && save()} />
          </div>
          <div>
            <label for="upi-name" class="text-xs font-medium text-[var(--text-muted)] mb-1.5 block">Your Name</label>
            <input id="upi-name" type="text" bind:value={editName} placeholder="Rahul"
              class="w-full px-3.5 py-2.5 bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-xl text-sm
                     text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-500"
              onkeydown={(e) => e.key === "Enter" && save()} />
          </div>
        </div>
        {#if error}
          <p class="text-xs text-red-500">{error}</p>
        {/if}
        <button onclick={save} disabled={!editId.trim()}
          class="bg-[var(--text-primary)] text-[var(--bg-card)] text-sm font-medium px-4 py-2.5 rounded-xl
                 hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed">
          Save UPI Details
        </button>
      </div>
    {/if}
  </div>
</div>
