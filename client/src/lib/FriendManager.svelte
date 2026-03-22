<script>
  import { addToast } from "./toast.svelte.js";
  import { getColor } from "./colors.js";

  let { friends, onFriendsChanged, onSplitEqually = null } = $props();

  let newName = $state("");
  let error = $state("");

  function addFriend() {
    const trimmed = newName.trim();
    if (!trimmed) { error = "Enter a name"; return; }
    if (friends.some((f) => f.toLowerCase() === trimmed.toLowerCase())) {
      error = `${trimmed} is already added`;
      return;
    }
    error = "";
    onFriendsChanged([...friends, trimmed]);
    addToast(`${trimmed} added`);
    newName = "";
  }

  function removeFriend(name) {
    onFriendsChanged(friends.filter((f) => f !== name));
  }
</script>

<div class="card overflow-hidden animate-slideUp">
  <div class="px-5 py-3 border-b border-[var(--border-default)] flex items-center justify-between">
    <h2 class="text-sm font-semibold text-[var(--text-primary)]">
      Friends
      {#if friends.length > 0}
        <span class="text-[var(--text-muted)] font-normal ml-1">{friends.length}</span>
      {/if}
    </h2>
    {#if onSplitEqually && friends.length >= 2}
      <button onclick={onSplitEqually}
        class="text-xs font-medium bg-[var(--text-primary)] text-[var(--bg-card)] px-3 py-1 rounded-full hover:opacity-90 transition-opacity">
        Split equally
      </button>
    {/if}
  </div>

  <div class="p-5 space-y-3">
    <!-- Input -->
    <div class="flex gap-2">
      <input type="text" bind:value={newName} placeholder="Add a friend..."
        class="flex-1 px-3.5 py-2.5 bg-[var(--bg-subtle)] border rounded-xl text-sm text-[var(--text-primary)]
               placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 transition-all
               {error ? 'border-red-400 focus:ring-red-400' : 'border-[var(--border-default)] focus:ring-emerald-500'}"
        oninput={() => error = ""}
        onkeydown={(e) => e.key === "Enter" && addFriend()} />
      <button onclick={addFriend}
        class="px-4 py-2.5 bg-[var(--text-primary)] text-[var(--bg-card)] text-sm font-medium rounded-xl
               hover:opacity-90 active:scale-[0.97] transition-all">
        Add
      </button>
    </div>

    {#if error}
      <p class="text-xs text-red-500 -mt-1">{error}</p>
    {/if}

    <!-- Chips -->
    {#if friends.length > 0}
      <div class="flex flex-wrap gap-2 animate-stagger">
        {#each friends as friend, i}
          {@const color = getColor(i)}
          <span class="inline-flex items-center gap-1.5 {color.light} {color.text} text-sm px-3 py-1.5 rounded-full font-medium animate-scaleIn">
            <span class="w-5 h-5 rounded-full {color.bg} text-white text-[10px] font-bold flex items-center justify-center">
              {friend[0].toUpperCase()}
            </span>
            {friend}
            <button onclick={() => removeFriend(friend)}
              class="hover:opacity-60 ml-0.5 -mr-0.5" title="Remove {friend}">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </span>
        {/each}
      </div>
    {:else}
      <p class="text-sm text-[var(--text-muted)]">Add at least 2 friends to start splitting</p>
    {/if}
  </div>
</div>
