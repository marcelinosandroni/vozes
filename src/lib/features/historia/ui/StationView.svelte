<script lang="ts">
  import type { Station } from '$features/historia/domain';

  let {
    station,
    eraLabel,
    position,
    total
  }: { station: Station; eraLabel: string; position: number; total: number } = $props();
</script>

<article class="station" aria-labelledby="station-title">
  <p class="position">Estação {position} de {total}</p>

  <p class="era">{eraLabel}</p>
  <h2 id="station-title">{station.title}</h2>
  <p class="meta">{station.place} · {station.period}</p>

  <blockquote>
    <p class="scripture">{station.verse}</p>
    <cite class="verse-ref">{station.reference}</cite>
  </blockquote>

  <p class="summary">{station.summary}</p>

  <div class="tension">
    <p class="label">A pergunta</p>
    <p class="question">{station.tension}</p>
  </div>

  <p class="thread"><span class="label">Fio</span> {station.thread}</p>
</article>

<style>
  .station {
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
    margin: 6px 0 8px;
  }

  .meta {
    margin: 0;
    font-size: 0.85rem;
    color: var(--color-muted);
  }

  blockquote {
    margin: 24px 0;
    padding: 0 0 0 18px;
    border-left: 2px solid var(--color-gold);
  }

  .scripture {
    margin: 0 0 8px;
  }

  .summary {
    margin: 0 0 22px;
    line-height: 1.65;
    color: var(--color-ink-soft);
  }

  .tension {
    border-top: 1px solid var(--color-line);
    padding-top: 18px;
    margin-bottom: 18px;
  }

  .label {
    display: block;
    margin: 0 0 6px;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  .question {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.1rem;
    line-height: 1.5;
  }

  .thread {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--color-muted);
  }

  .thread .label {
    display: inline;
    margin-right: 6px;
  }
</style>
