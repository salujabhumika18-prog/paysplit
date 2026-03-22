<script>
  import { getColorForName } from "./colors.js";

  let { item, friends, assignedFriends, onUpdate, onDelete, onAssignmentChanged } = $props();

  let editing = $state(false);
  let editName = $state("");
  let editPrice = $state(0);
  let nameError = $state("");
  let priceError = $state("");

  let perPerson = $derived(
    assignedFriends.length > 0 ? item.price / assignedFriends.length : 0
  );

  function validate() {
    nameError = "";
    priceError = "";
    if (!editName.trim()) { nameError = "Name is required"; return false; }
    const price = parseFloat(editPrice);
    if (isNaN(price) || price < 0) { priceError = "Must be 0 or more"; return false; }
    return true;
  }

  function save() {
    if (!validate()) return;
    onUpdate({ ...item, name: editName.trim(), price: parseFloat(editPrice) || 0 });
    editing = false;
  }

  function cancel() {
    editName = item.name;
    editPrice = item.price;
    nameError = "";
    priceError = "";
    editing = false;
  }

  function startEdit() {
    editName = item.name;
    editPrice = item.price;
    editing = true;
  }
</script>

<div class="animate-slideUp">
  {#if editing}
    <div>
      <div class="flex items-center gap-2">
        <input type="text" bind:value={editName} placeholder="Item name"
          class="flex-1 px-3 py-2 bg-[var(--bg-subtle)] border rounded-xl text-sm text-[var(--text-primary)]
                 focus:outline-none focus:ring-2 transition-colors
                 {nameError ? 'border-red-400 focus:ring-red-400' : 'border-[var(--border-default)] focus:ring-emerald-500'}"
          oninput={() => nameError = ""}
          onkeydown={(e) => e.key === 'Enter' && save()} />
        <input type="number" bind:value={editPrice} step="0.01" min="0"
          class="w-24 px-3 py-2 bg-[var(--bg-subtle)] border rounded-xl text-sm text-[var(--text-primary)]
                 focus:outline-none focus:ring-2 transition-colors
                 {priceError ? 'border-red-400 focus:ring-red-400' : 'border-[var(--border-default)] focus:ring-emerald-500'}"
          oninput={() => priceError = ""}
          onkeydown={(e) => e.key === 'Enter' && save()} />
        <button onclick={save}
          class="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 text-sm font-semibold">Save</button>
        <button onclick={cancel}
          class="text-[var(--text-muted)] hover:text-[var(--text-secondary)] text-sm">Cancel</button>
      </div>
      {#if nameError || priceError}
        <p class="text-xs text-red-500 mt-1.5 ml-1">{nameError || priceError}</p>
      {/if}
    </div>
  {:else}
    <div class="flex items-center justify-between group">
      <span class="text-[var(--text-primary)] text-sm">{item.name}</span>
      <div class="flex items-center gap-2">
        <span class="font-semibold text-[var(--text-primary)] tabular-nums">₹{item.price.toFixed(2)}</span>
        <div class="flex gap-0.5 opacity-0 group-hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button onclick={startEdit} class="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors" title="Edit">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
          </button>
          <button onclick={() => onDelete(item.id)} class="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-[var(--text-muted)] hover:text-red-500 transition-colors" title="Delete">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>
      </div>
    </div>

    {#if friends.length > 0}
      <div class="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        {#each friends as friend}
          {@const color = getColorForName(friend, friends)}
          {@const checked = assignedFriends.includes(friend)}
          <label class="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input type="checkbox" {checked}
              onchange={(e) => onAssignmentChanged(item.id, friend, e.target.checked)}
              class="sr-only peer" />
            <span class="text-xs px-2 py-0.5 rounded-full border transition-all
                         peer-checked:{color.light} peer-checked:{color.text} peer-checked:border-transparent
                         border-[var(--border-default)] text-[var(--text-muted)]
                         hover:border-[var(--text-muted)]">
              {friend}
            </span>
          </label>
        {/each}

        {#if assignedFriends.length > 0}
          <span class="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium ml-auto tabular-nums">
            ₹{perPerson.toFixed(2)}/person
          </span>
        {/if}
      </div>
    {/if}
  {/if}
</div>
