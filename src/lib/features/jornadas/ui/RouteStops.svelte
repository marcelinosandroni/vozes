<script lang="ts">
  import type { Route } from '$features/jornadas/domain/routes';
  import { certaintyLabels, certaintyNotes } from '$features/jornadas/domain/routes';

  let {
    route,
    eraLabel,
    position,
    total
  }: { route: Route; eraLabel: string; position: number; total: number } = $props();
</script>

<article class="route" aria-labelledby="route-title">
  <p class="position">Rota {position} de {total}</p>

  <p class="era">{eraLabel}</p>
  <h2 id="route-title">{route.name}</h2>

  <p class="certainty" data-certainty={route.certainty}>
    <span class="badge">{certaintyLabels[route.certainty]}</span>
    <span class="certainty-note">{certaintyNotes[route.certainty]}</span>
  </p>

  <p class="summary">{route.summary}</p>

  <ol class="stops" aria-label={`Paradas de ${route.name}`}>
    {#each route.stops as stop (stop.n)}
      <li>
        <span class="n" aria-hidden="true">{stop.n}</span>
        <div class="body">
          <p class="place">{stop.place}</p>
          <p class="reference">{stop.reference}</p>
          <p class="note">{stop.note}</p>
        </div>
      </li>
    {/each}
  </ol>
</article>

<style>
  .route {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(20px, 4vw, 38px);
    min-width: 0;
    overflow-wrap: break-word;
  }

  .position {
    margin: 0 0 18px;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  .era {
    margin: 0;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-gold);
  }

  h2 {
    font-family: var(--font-serif);
    font-size: clamp(1.5rem, 3vw, 2rem);
    font-weight: 500;
    line-height: 1.2;
    margin: 6px 0 12px;
  }

  .certainty {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 10px;
    margin: 0 0 20px;
    padding: 10px 12px;
    border: 1px solid var(--color-line);
    border-left: 2px solid var(--color-gold);
    border-radius: 8px;
    font-size: 0.8rem;
    line-height: 1.5;
    color: var(--color-muted);
  }

  .certainty[data-certainty='traditional'] {
    border-left-color: var(--color-ox);
  }

  .badge {
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-ink);
  }

  .certainty-note {
    min-width: 0;
  }

  .summary {
    margin: 0 0 26px;
    line-height: 1.65;
    color: var(--color-ink-soft);
  }

  .stops {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }

  .stops li {
    display: flex;
    gap: 14px;
    padding: 14px 0;
    border-top: 1px solid var(--color-line);
  }

  .n {
    flex: none;
    width: 24px;
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
    color: var(--color-muted);
    padding-top: 2px;
  }

  .body {
    min-width: 0;
  }

  .place {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.05rem;
    line-height: 1.4;
  }

  .reference {
    margin: 2px 0 6px;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-gold);
  }

  .note {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--color-ink-soft);
  }
</style>
