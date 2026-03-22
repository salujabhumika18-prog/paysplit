<script>
  import PaymentCard from "./PaymentCard.svelte";

  let { mode, friends, items, assignments, total, upiId = "", upiName = "" } = $props();

  let totals = $derived(
    friends.map((friend) => {
      let amount = 0;
      if (mode === "total") {
        amount = friends.length > 0 ? total / friends.length : 0;
      } else {
        for (const item of items) {
          const assigned = assignments[item.id] || [];
          if (assigned.includes(friend)) amount += item.price / assigned.length;
        }
      }
      return { name: friend, amount };
    })
  );

  let grandTotal = $derived(totals.reduce((sum, t) => sum + t.amount, 0));
</script>

{#if friends.length > 0 && (mode === "total" || totals.some((t) => t.amount > 0))}
  <div class="card overflow-hidden animate-slideUp">
    <div class="px-5 py-3 border-b border-[var(--border-default)]">
      <h2 class="text-sm font-semibold text-[var(--text-primary)]">Who owes what</h2>
    </div>

    <div class="divide-y divide-[var(--border-light)] animate-stagger">
      {#each totals as person (person.name)}
        <PaymentCard
          name={person.name}
          amount={person.amount}
          {upiId} {upiName} {friends}
        />
      {/each}
    </div>

    <div class="px-5 py-3.5 bg-[var(--bg-subtle)] border-t border-[var(--border-default)] flex justify-between items-center">
      <span class="text-sm font-medium text-[var(--text-secondary)]">Total accounted</span>
      <span class="text-lg font-bold text-[var(--text-primary)] tabular-nums">₹{grandTotal.toFixed(2)}</span>
    </div>
  </div>
{/if}
