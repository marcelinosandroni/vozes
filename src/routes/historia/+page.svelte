<script lang="ts">
  import { page } from '$app/state';
  import { deliveredEras, eras, stations, stationsOf } from '$features/historia/domain';
  import StationView from '$features/historia/ui/StationView.svelte';

  const eraParam = $derived(page.url.searchParams.get('era'));
  const activeEra = $derived(deliveredEras.find((era) => era.id === eraParam) ?? null);

  const visible = $derived(activeEra ? stationsOf(activeEra.id) : stations);
  const requested = $derived(Number(page.url.searchParams.get('estacao') ?? 0));
  const positionIndex = $derived(
    Math.max(
      0,
      visible.findIndex((s) => s.n === requested)
    )
  );

  const current = $derived(visible[positionIndex]);
  const currentEraLabel = $derived(eras.find((era) => era.id === current.era)?.label ?? '');

  /** Only the delivered eras are offered: the page never links an era it cannot show. */
  const filterHref = (era: string | null) => (era ? `?era=${era}` : '/historia');
  const stationHref = (n: number) =>
    activeEra ? `?era=${activeEra.id}&estacao=${n}` : `?estacao=${n}`;
</script>

<svelte:head>
  <title>VOZES — A história</title>
</svelte:head>

<header>
  <h1>A história</h1>
  <p class="lede">
    A Bíblia inteira em 72 estações, agrupadas em 13 eras, na ordem em que o texto foi escrito.
  </p>
  <p class="delivery">
    {deliveredEras.length} de {eras.length} eras nesta entrega ·
    {stations.length} estações
  </p>
</header>

<nav class="filters" aria-label="Filtrar por era">
  <a href={filterHref(null)} aria-current={activeEra ? undefined : 'true'}>
    Todas <span class="count">{stations.length}</span>
  </a>
  {#each deliveredEras as era (era.id)}
    <a href={filterHref(era.id)} aria-current={activeEra?.id === era.id ? 'true' : undefined}>
      {era.label} <span class="count">{stationsOf(era.id).length}</span>
    </a>
  {/each}
</nav>

<div class="layout">
  <nav class="index" aria-label="Estações">
    <ol>
      {#each visible as station (station.n)}
        <li>
          <a
            href={stationHref(station.n)}
            class:selected={station.n === current.n}
            aria-current={station.n === current.n ? 'true' : undefined}
          >
            <span class="num">{station.n}</span>
            <span class="title">{station.title}</span>
          </a>
        </li>
      {/each}
    </ol>
  </nav>

  <section class="reader" aria-label="Estação">
    <StationView
      station={current}
      eraLabel={currentEraLabel}
      position={positionIndex + 1}
      total={visible.length}
    />

    <nav class="pager" aria-label="Navegação entre estações">
      {#if positionIndex > 0}
        <a href={stationHref(visible[positionIndex - 1].n)} rel="prev">
          ← Anterior: {visible[positionIndex - 1].title}
        </a>
      {/if}
      {#if positionIndex < visible.length - 1}
        <a href={stationHref(visible[positionIndex + 1].n)} rel="next">
          Próxima: {visible[positionIndex + 1].title} →
        </a>
      {/if}
    </nav>
  </section>
</div>

<style>
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(1.9rem, 3.6vw, 2.6rem);
    font-weight: 500;
    margin: 0 0 10px;
  }

  .lede {
    color: var(--color-ink-soft);
    font-size: 1rem;
    line-height: 1.6;
    max-width: 58ch;
    margin: 0;
  }

  .delivery {
    margin: 12px 0 0;
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 26px 0 22px;
  }

  .filters a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--color-line);
    border-radius: 999px;
    color: var(--color-ink-soft);
    text-decoration: none;
    font-size: 0.85rem;
  }

  .filters a:hover {
    border-color: var(--color-gold);
  }

  .filters a[aria-current='true'] {
    border-color: var(--color-gold);
    background: color-mix(in oklab, var(--color-gold) 12%, transparent);
    color: var(--color-ink);
  }

  .count {
    color: var(--color-muted);
    font-size: 0.75rem;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 260px) minmax(0, 1fr);
    gap: 28px;
    align-items: start;
  }

  .index ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }

  .index a {
    display: flex;
    gap: 10px;
    align-items: baseline;
    min-height: 44px;
    padding: 10px 12px;
    border-radius: 10px;
    color: var(--color-ink-soft);
    text-decoration: none;
    font-size: 0.85rem;
    line-height: 1.35;
  }

  .index a:hover {
    background: color-mix(in oklab, var(--color-gold) 8%, transparent);
  }

  .index a.selected {
    background: color-mix(in oklab, var(--color-gold) 14%, transparent);
    color: var(--color-ink);
    font-weight: 600;
  }

  .num {
    color: var(--color-muted);
    font-variant-numeric: tabular-nums;
    font-size: 0.75rem;
  }

  .title {
    min-width: 0;
    overflow-wrap: break-word;
  }

  .reader {
    min-width: 0;
  }

  .pager {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 10px;
    margin-top: 16px;
  }

  .pager a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 10px 14px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink-soft);
    text-decoration: none;
    font-size: 0.85rem;
    max-width: 100%;
  }

  .pager a:hover {
    border-color: var(--color-gold);
  }

  @media (max-width: 900px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
    }

    .index ol {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 6px;
    }

    .index a {
      white-space: nowrap;
    }
  }
</style>
