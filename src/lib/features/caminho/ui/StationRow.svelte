<script lang="ts">
  import { LEVELS, type Level, type Station } from '$features/caminho/domain/path';

  let {
    station,
    position,
    total,
    state,
    level,
    daysToNext
  }: {
    station: Station;
    position: number;
    total: number;
    state: 'done' | 'current' | 'ahead';
    level: Level;
    daysToNext: number;
  } = $props();

  const current = $derived(state === 'current');
  const levelLabel = $derived(LEVELS[level].label);
  const levelAsk = $derived(LEVELS[level].ask);
</script>

<li
  class="station"
  class:done={state === 'done'}
  class:current
  aria-current={current ? 'step' : undefined}
>
  <p class="index">
    {position} de {total}
    {#if state === 'done'}<span class="tag">passada</span>{/if}
    {#if current}<span class="tag now">aqui</span>{/if}
  </p>

  <h3>{station.name}</h3>
  <p class="reference">{station.reference}</p>
  <p class="detail">{station.detail}</p>

  {#if current}
    <div class="ask">
      <p class="ask-level">Nível {levelLabel}</p>
      <p class="ask-text">{levelAsk}</p>
      {#if daysToNext > 0}
        <p class="ask-next">
          {daysToNext === 1 ? '1 dia nesta estação' : `${daysToNext} dias nesta estação`}
        </p>
      {:else}
        <p class="ask-next">A última estação não tem prazo.</p>
      {/if}
    </div>
  {/if}
</li>

<style>
  .station {
    padding: 18px 20px;
    border: 1px solid var(--color-line);
    border-radius: 12px;
    background: var(--color-card);
  }
  .done {
    opacity: 0.72;
  }
  .current {
    border-left: 3px solid var(--color-gold);
  }

  .index {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 6px;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .tag {
    letter-spacing: 0.08em;
  }
  .now {
    color: var(--color-gold);
  }

  h3 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 600;
  }
  .reference {
    margin: 2px 0 0;
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .detail {
    margin: 10px 0 0;
    font-size: 0.9rem;
    line-height: 1.55;
    color: var(--color-ink-soft);
  }

  .ask {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--color-line);
  }
  .ask-level {
    margin: 0;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-gold);
  }
  .ask-text {
    margin: 4px 0 0;
    font-size: 0.92rem;
    line-height: 1.5;
  }
  .ask-next {
    margin: 8px 0 0;
    font-size: 0.78rem;
    color: var(--color-muted);
  }
</style>
