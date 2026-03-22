<script>
  import { getSession, getWhatsAppUrl, getShareUrl } from "./api.js";
  import PaymentCard from "./PaymentCard.svelte";

  let { sessionId } = $props();

  let session = $state(null);
  let loading = $state(true);
  let error = $state("");

  $effect(() => { loadSession(); });

  async function loadSession() {
    loading = true;
    error = "";
    try {
      const data = await getSession(sessionId);
      if (!data) error = "expired";
      else session = data;
    } catch { error = "failed"; }
    finally { loading = false; }
  }

  let totals = $derived(() => {
    if (!session) return [];
    return session.people.map((person) => {
      let amount = 0;
      if (session.splitMode === "total") {
        amount = session.people.length > 0 ? (session.receiptTotal || 0) / session.people.length : 0;
      } else {
        for (const item of session.items) {
          const assigned = (session.assignments || {})[item.id] || [];
          if (assigned.includes(person)) amount += item.price / assigned.length;
        }
      }
      return { name: person, amount };
    });
  });

  let grandTotal = $derived(() => totals().reduce((sum, t) => sum + t.amount, 0));
</script>

{#if loading}
  <div class="space-y-4 animate-fadeIn">
    <div class="card p-8 text-center">
      <div class="w-8 h-8 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-3"></div>
      <p class="text-sm text-[var(--text-muted)]">Loading your split...</p>
    </div>
    <div class="card p-5 space-y-3">
      {#each [1, 2, 3] as _}
        <div class="flex justify-between"><div class="h-4 rounded-lg skeleton w-1/3"></div><div class="h-4 rounded-lg skeleton w-16"></div></div>
      {/each}
    </div>
  </div>

{:else if error === "expired"}
  <div class="card p-10 text-center animate-scaleIn">
    <div class="w-14 h-14 rounded-2xl bg-[var(--bg-subtle)] flex items-center justify-center mx-auto mb-4">
      <svg class="w-7 h-7 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
    </div>
    <h2 class="text-lg font-bold text-[var(--text-primary)] mb-2">Session Expired</h2>
    <p class="text-sm text-[var(--text-secondary)] mb-1">This split link has expired or doesn't exist.</p>
    <p class="text-xs text-[var(--text-muted)] mb-6">Sessions auto-delete after 24 hours for privacy.</p>
    <a href="/"
      class="inline-block bg-emerald-600 text-white font-medium px-6 py-2.5 rounded-xl hover:bg-emerald-500 transition-colors">
      Create a new split
    </a>
  </div>

{:else if error}
  <div class="card p-10 text-center animate-scaleIn">
    <div class="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
      <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
    </div>
    <h2 class="text-lg font-bold text-[var(--text-primary)] mb-2">Something went wrong</h2>
    <p class="text-sm text-[var(--text-secondary)] mb-6">Could not load this split.</p>
    <button onclick={loadSession}
      class="bg-[var(--text-primary)] text-[var(--bg-card)] font-medium px-6 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
      Try again
    </button>
  </div>

{:else if session}
  <div class="space-y-4 animate-fadeIn">
    <!-- Summary header -->
    <div class="card p-6 text-center">
      <p class="text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wider font-medium">
        {new Date(session.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
      </p>
      <p class="text-3xl font-bold text-[var(--text-primary)] tabular-nums">
        ₹{grandTotal().toFixed(2)}
      </p>
      <p class="text-sm text-[var(--text-secondary)] mt-1">
        {session.people.length} people
        {session.splitMode === "total" ? " · equal split" : " · by items"}
      </p>
    </div>

    <!-- Items (read-only) -->
    {#if session.splitMode === "items" && session.items.length > 0}
      <div class="card overflow-hidden">
        <div class="px-5 py-3 border-b border-[var(--border-default)]">
          <h2 class="text-sm font-semibold text-[var(--text-primary)]">Items</h2>
        </div>
        <div class="divide-y divide-[var(--border-light)]">
          {#each session.items as item}
            <div class="px-5 py-3 flex justify-between">
              <span class="text-sm text-[var(--text-primary)]">{item.name}</span>
              <span class="text-sm font-medium text-[var(--text-primary)] tabular-nums">₹{item.price.toFixed(2)}</span>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Who owes what -->
    <div class="card overflow-hidden">
      <div class="px-5 py-3 border-b border-[var(--border-default)]">
        <h2 class="text-sm font-semibold text-[var(--text-primary)]">Who owes what</h2>
      </div>
      <div class="divide-y divide-[var(--border-light)]">
        {#each totals() as person (person.name)}
          <PaymentCard
            name={person.name} amount={person.amount}
            upiId={session.upiId || ""} upiName={session.upiName || ""}
            friends={session.people}
          />
        {/each}
      </div>
    </div>

    <!-- WhatsApp reminders -->
    <div class="space-y-2">
      {#each totals() as person (person.name)}
        {#if person.amount > 0}
          <a href={getWhatsAppUrl(`Hey ${person.name}! You owe ₹${person.amount.toFixed(2)}. Pay here: ${getShareUrl(sessionId)}`)}
            target="_blank" rel="noopener noreferrer"
            class="flex items-center justify-center gap-2 bg-[#25D366] text-white text-sm font-medium px-4 py-3 rounded-xl
                   hover:bg-[#22c55e] active:scale-[0.99] transition-all">
            Remind {person.name} via WhatsApp · ₹{person.amount.toFixed(2)}
          </a>
        {/if}
      {/each}
    </div>

    <div class="text-center pt-2">
      <a href="/" class="text-sm text-[var(--text-muted)] hover:text-[var(--text-secondary)] font-medium transition-colors">
        Create your own split
      </a>
    </div>
  </div>
{/if}
