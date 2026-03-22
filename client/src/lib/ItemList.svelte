<script>
  import ItemRow from "./ItemRow.svelte";

  let { items, friends, assignments, onItemsChanged, onAssignmentChanged } = $props();

  let total = $derived(items.reduce((sum, item) => sum + item.price, 0));

  function handleUpdate(updated) {
    onItemsChanged(items.map((i) => (i.id === updated.id ? updated : i)));
  }
  function handleDelete(id) {
    onItemsChanged(items.filter((i) => i.id !== id));
  }
  function handleAdd() {
    onItemsChanged([...items, { id: crypto.randomUUID(), name: "New Item", price: 0 }]);
  }
</script>

<div class="card overflow-hidden animate-slideUp">
  <!-- Header -->
  <div class="px-5 py-3 border-b border-[var(--border-default)] flex items-center justify-between">
    <h2 class="text-sm font-semibold text-[var(--text-primary)]">
      Items
      <span class="text-[var(--text-muted)] font-normal ml-1">
        {items.length}
      </span>
    </h2>
    <button onclick={handleAdd}
      class="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 flex items-center gap-1 transition-colors">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
      Add
    </button>
  </div>

  <!-- Rows -->
  <div class="divide-y divide-[var(--border-light)] animate-stagger">
    {#each items as item (item.id)}
      <div class="px-5 py-3">
        <ItemRow
          {item} {friends}
          assignedFriends={assignments[item.id] || []}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          {onAssignmentChanged}
        />
      </div>
    {/each}
  </div>

  <!-- Total -->
  <div class="px-5 py-3.5 bg-[var(--bg-subtle)] border-t border-[var(--border-default)] flex justify-between items-center">
    <span class="text-sm font-medium text-[var(--text-secondary)]">Total</span>
    <span class="text-lg font-bold text-[var(--text-primary)] tabular-nums">₹{total.toFixed(2)}</span>
  </div>
</div>
