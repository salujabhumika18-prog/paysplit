<script>
  import ReceiptScanner from "./lib/ReceiptScanner.svelte";
  import SharedView from "./lib/SharedView.svelte";
  import ToastContainer from "./lib/ToastContainer.svelte";

  let path = $state(window.location.pathname);

  let sharedSessionId = $derived(() => {
    const match = path.match(/^\/s\/([A-Za-z0-9_-]+)$/);
    return match ? match[1] : null;
  });

  $effect(() => {
    function onPopState() { path = window.location.pathname; }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  });

  function goHome(e) {
    e.preventDefault();
    path = "/";
    window.history.pushState({}, "", "/");
    // Trigger popstate so child components know we navigated
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
</script>

<div class="min-h-screen pb-20">
  <!-- Nav bar -->
  <header class="sticky top-0 z-40 backdrop-blur-xl bg-[var(--bg-primary)]/80 border-b border-[var(--border-default)]">
    <div class="max-w-2xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
      <a href="/" onclick={goHome} class="flex items-center gap-2.5 group">
        <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-sm">
          <span class="text-white font-bold text-sm">P</span>
        </div>
        <span class="font-bold text-lg text-[var(--text-primary)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
          PaySplit
        </span>
      </a>
      <span class="text-xs text-[var(--text-muted)] hidden sm:block">
        {#if sharedSessionId()}
          View &amp; pay your share
        {:else}
          Split bills, not friendships
        {/if}
      </span>
    </div>
  </header>

  <!-- Main content -->
  <main class="max-w-2xl mx-auto px-4 sm:px-6 pt-6">
    {#if sharedSessionId()}
      <SharedView sessionId={sharedSessionId()} />
    {:else}
      <ReceiptScanner />
    {/if}
  </main>
</div>

<ToastContainer />
