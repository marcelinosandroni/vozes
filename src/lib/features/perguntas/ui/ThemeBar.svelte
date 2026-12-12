<script lang="ts">
  import type { ThemeCount, ThemeKey } from '$features/perguntas/domain/questions';

  /**
   * The theme row. It stays under the page header while the list scrolls, because choosing a
   * shelf is the one control the reader needs a second time.
   *
   * While a search is active the row steps back: the search covers all sixty questions, and
   * the note says so instead of quietly ignoring the filter.
   *
   * Eleven buttons would be eleven tab stops between the search and the list, so the row uses
   * a roving tabindex: Tab lands on the active theme, arrows walk the row.
   */
  let {
    themes,
    value,
    total,
    searching = false,
    onselect
  }: {
    themes: readonly ThemeCount[];
    value: ThemeKey | null;
    total: number;
    searching?: boolean;
    onselect: (theme: ThemeKey | null) => void;
  } = $props();

  let row: HTMLElement | undefined = $state();

  /** Index 0 is "Todos"; the themes follow in order. */
  const activeIndex = $derived(
    !searching && value ? themes.findIndex((theme) => theme.key === value) + 1 : 0
  );

  function walk(event: KeyboardEvent, index: number) {
    const buttons = [...(row?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    const last = buttons.length - 1;
    const target =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;

    if (target === null) return;
    event.preventDefault();
    buttons[target]?.focus();
  }
</script>

<nav class="themes" aria-label="Filtrar por tema" data-testid="temas">
  <div class="row" bind:this={row}>
    <button
      type="button"
      class="pill"
      tabindex={activeIndex === 0 ? 0 : -1}
      aria-pressed={!searching && value === null}
      onclick={() => onselect(null)}
      onkeydown={(event) => walk(event, 0)}
    >
      Todos <span class="count">{total}</span>
    </button>
    {#each themes as theme, index (theme.key)}
      <button
        type="button"
        class="pill"
        data-theme={theme.key}
        tabindex={activeIndex === index + 1 ? 0 : -1}
        aria-pressed={!searching && value === theme.key}
        onclick={() => onselect(theme.key)}
        onkeydown={(event) => walk(event, index + 1)}
      >
        {theme.label} <span class="count">{theme.count}</span>
      </button>
    {/each}
  </div>

  <p class="note" class:on={searching}>
    {#if searching}
      Busca ativa: o filtro de tema fica de fora, e o resultado vem das sessenta perguntas.
    {:else if value}
      Mostrando só este tema. Escolha outro ou volte para todos.
    {:else}
      Dez temas. Escolha um para ver menos perguntas de uma vez.
    {/if}
  </p>
</nav>

<style>
  .themes {
    position: sticky;
    top: 0;
    z-index: 6;
    /* A solid parchment band: the list slides under it, so no text may show through. */
    background: var(--color-parchment);
    border-bottom: 1px solid var(--color-line);
    padding: 10px 0 8px;
    margin: 0 0 18px;
  }

  .row {
    display: flex;
    gap: 4px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .row::-webkit-scrollbar {
    display: none;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    flex: none;
    min-height: 44px;
    padding: 0 12px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: var(--color-muted);
    cursor: pointer;
    font-family: var(--font-sans);
    font-size: 0.82rem;
    white-space: nowrap;
  }
  .pill:hover {
    border-bottom-color: var(--color-gold);
  }
  .pill[aria-pressed='true'] {
    border-bottom-color: var(--color-gold);
    color: var(--color-ink);
    font-weight: 600;
  }

  .count {
    color: var(--color-muted);
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
  }

  .note {
    margin: 6px 0 0;
    color: var(--color-muted);
    font-size: 0.78rem;
    line-height: 1.5;
  }
  .note.on {
    color: var(--color-gold);
  }
</style>
