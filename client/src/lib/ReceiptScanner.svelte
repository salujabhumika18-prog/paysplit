<script>
  import ImageUploader from "./ImageUploader.svelte";
  import OcrProcessor from "./OcrProcessor.svelte";
  import ItemList from "./ItemList.svelte";
  import FriendManager from "./FriendManager.svelte";
  import SplitSummary from "./SplitSummary.svelte";
  import UpiSetup from "./UpiSetup.svelte";
  import ShareBar from "./ShareBar.svelte";
  import LandingPage from "./LandingPage.svelte";
  import { addToast } from "./toast.svelte.js";

  let started = $state(false);
  let imageFile = $state(null);
  let items = $state([]);
  let receiptTotal = $state(null);
  let splitMode = $state(null);
  let friends = $state([]);
  let assignments = $state({});
  let upiId = $state("");
  let upiName = $state("");
  let sessionId = $state(null);

  let sessionData = $derived({
    items, people: friends, assignments,
    splitMode: splitMode || "items", receiptTotal, upiId, upiName,
  });

  function handleImageSelected(file) {
    imageFile = file;
    items = [];
    receiptTotal = null;
    splitMode = null;
    assignments = {};
    sessionId = null;
  }

  function handleParsed(result) {
    items = result.items;
    receiptTotal = result.total;
    if (result.items.length > 0)
      addToast(`Found ${result.items.length} item${result.items.length > 1 ? "s" : ""}`);
  }

  function handleManualEntry() {
    items = [{ id: crypto.randomUUID(), name: "New Item", price: 0 }];
    receiptTotal = null;
    splitMode = "items";
    addToast("Add your items manually", "info");
  }

  function handleItemsChanged(updated) {
    items = updated;
    const validIds = new Set(updated.map((i) => i.id));
    const cleaned = {};
    for (const [id, names] of Object.entries(assignments))
      if (validIds.has(id)) cleaned[id] = names;
    assignments = cleaned;
  }

  function handleFriendsChanged(updated) {
    friends = updated;
    const remaining = new Set(updated);
    const cleaned = {};
    for (const [id, names] of Object.entries(assignments))
      cleaned[id] = names.filter((n) => remaining.has(n));
    assignments = cleaned;
  }

  function handleAssignmentChanged(itemId, friendName, checked) {
    const current = assignments[itemId] || [];
    assignments = {
      ...assignments,
      [itemId]: checked ? [...current, friendName] : current.filter((f) => f !== friendName),
    };
  }

  function handleUpiChanged(details) {
    upiId = details.upiId;
    upiName = details.upiName;
    addToast("UPI details saved");
  }

  function handleSplitEqually() {
    const a = {};
    for (const item of items) a[item.id] = [...friends];
    assignments = a;
    addToast("All items split equally");
  }

  function handleSessionSaved(id) {
    sessionId = id;
    // Don't change the URL — the creator stays on "/" and can keep editing.
    // The /s/:id link is only for friends (shown in the share box).
  }

  // When user clicks the logo (navigates to /), reset to landing page
  $effect(() => {
    function onPopState() {
      if (window.location.pathname === "/") started = false;
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  });

  function startOver() {
    started = false;
    imageFile = null;
    items = [];
    receiptTotal = null;
    splitMode = null;
    friends = [];
    assignments = {};
    upiId = "";
    upiName = "";
    sessionId = null;
    if (window.location.pathname !== "/") window.history.replaceState({}, "", "/");
    addToast("Starting fresh!", "info");
  }
</script>

{#if !started}
  <LandingPage onGetStarted={() => started = true} />
{:else}
  <div class="space-y-4">
    <!-- Back to landing page (only before uploading an image) -->
    {#if !imageFile && items.length === 0}
      <button onclick={() => started = false}
        class="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium transition-colors -mb-1">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        Back
      </button>
    {/if}

    <ImageUploader onImageSelected={handleImageSelected} />

    {#if imageFile}
      <OcrProcessor {imageFile} onParsed={handleParsed} onManualEntry={handleManualEntry} />
    {/if}

    {#if items.length > 0 || receiptTotal !== null}
      <!-- Split mode selector -->
      {#if splitMode === null}
        <div class="card p-5 animate-slideUp">
          <p class="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">How to split?</p>
          <div class="grid grid-cols-2 gap-3">
            <button onclick={() => splitMode = "items"}
              class="card border-2 hover:border-emerald-500 p-4 text-left transition-all hover:shadow-md group">
              <div class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-2.5
                          group-hover:scale-105 transition-transform">
                <svg class="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
              </div>
              <p class="font-semibold text-sm text-[var(--text-primary)]">By Items</p>
              <p class="text-xs text-[var(--text-muted)] mt-0.5">Pick who ate what</p>
              {#if items.length > 0}
                <p class="text-[10px] text-emerald-600 dark:text-emerald-400 mt-2 font-medium">{items.length} items found</p>
              {/if}
            </button>

            <button onclick={() => splitMode = "total"}
              class="card border-2 hover:border-violet-500 p-4 text-left transition-all hover:shadow-md group
                     {receiptTotal === null ? 'opacity-40 pointer-events-none' : ''}"
              disabled={receiptTotal === null}>
              <div class="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center mb-2.5
                          group-hover:scale-105 transition-transform">
                <svg class="w-5 h-5 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 10v1"/>
                </svg>
              </div>
              <p class="font-semibold text-sm text-[var(--text-primary)]">By Total</p>
              <p class="text-xs text-[var(--text-muted)] mt-0.5">Split equally</p>
              {#if receiptTotal !== null}
                <p class="text-[10px] text-violet-600 dark:text-violet-400 mt-2 font-medium tabular-nums">₹{receiptTotal.toFixed(2)}</p>
              {:else}
                <p class="text-[10px] text-red-400 mt-2">No total found</p>
              {/if}
            </button>
          </div>
        </div>
      {:else}
        <div class="card flex items-center justify-between px-5 py-3 animate-slideUp">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 rounded-full {splitMode === 'items' ? 'bg-emerald-500' : 'bg-violet-500'}"></div>
            <span class="text-sm text-[var(--text-secondary)]">
              Splitting <span class="font-semibold text-[var(--text-primary)]">{splitMode === "items" ? "by items" : "by total"}</span>
              {#if splitMode === "total" && receiptTotal}
                <span class="text-[var(--text-muted)] tabular-nums"> · ₹{receiptTotal.toFixed(2)}</span>
              {/if}
            </span>
          </div>
          <button onclick={() => { splitMode = null; assignments = {}; }}
            class="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
            Change
          </button>
        </div>
      {/if}

      <!-- Items mode -->
      {#if splitMode === "items"}
        <ItemList {items} {friends} {assignments}
          onItemsChanged={handleItemsChanged} onAssignmentChanged={handleAssignmentChanged} />
        <FriendManager {friends} onFriendsChanged={handleFriendsChanged} onSplitEqually={handleSplitEqually} />
        <UpiSetup {upiId} {upiName} onUpiChanged={handleUpiChanged} />
        <SplitSummary mode="items" {friends} {items} {assignments} total={0} {upiId} {upiName} />
        {#if friends.length >= 2}
          <ShareBar {sessionId} onSaved={handleSessionSaved} {sessionData} />
        {/if}
      {/if}

      <!-- Total mode -->
      {#if splitMode === "total"}
        <div class="card p-6 text-center animate-slideUp">
          <p class="text-xs text-[var(--text-muted)] uppercase tracking-wider font-medium mb-1">Receipt Total</p>
          <p class="text-4xl font-bold text-[var(--text-primary)] tabular-nums">₹{receiptTotal.toFixed(2)}</p>
          {#if friends.length > 0}
            <p class="text-sm text-[var(--text-muted)] mt-2">
              ÷ {friends.length} = <span class="font-semibold text-emerald-600 dark:text-emerald-400">₹{(receiptTotal / friends.length).toFixed(2)}</span> each
            </p>
          {/if}
        </div>
        <FriendManager {friends} onFriendsChanged={handleFriendsChanged} />
        <UpiSetup {upiId} {upiName} onUpiChanged={handleUpiChanged} />
        <SplitSummary mode="total" {friends} items={[]} assignments={{}} total={receiptTotal} {upiId} {upiName} />
        {#if friends.length >= 2}
          <ShareBar {sessionId} onSaved={handleSessionSaved} {sessionData} />
        {/if}
      {/if}
    {/if}

    <!-- Start over -->
    {#if imageFile || items.length > 0}
      <div class="text-center pt-2 pb-4">
        <button onclick={startOver}
          class="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium transition-colors">
          Start over
        </button>
      </div>
    {/if}
  </div>
{/if}
