<script lang="ts">
  import { BLANK, mask, STAGES, type ReviewResult, type Stage } from '../domain/stages';
  import type { Verse } from '../domain/verses';

  type Props = {
    verse: Verse;
    stage: Stage;
    revealed: boolean;
    /** `YYYY-MM-DD` of the next review. */
    due: string;
    dueToday: boolean;
    onStage: (stage: Stage) => void;
    onReveal: () => void;
    onReview: (result: ReviewResult) => void;
  };

  let { verse, stage, revealed, due, dueToday, onStage, onReveal, onReview }: Props = $props();

  const stageInfo = $derived(STAGES.find((option) => option.id === stage) ?? STAGES[0]);
  const hidden = $derived(stage === 4);
  const tokens = $derived(hidden ? [] : mask(verse.text, stage).split(' ').filter(Boolean));
  const dueLabel = $derived(formatDay(due));

  function formatDay(key: string): string {
    const date = new Date(`${key}T00:00:00`);
    if (Number.isNaN(date.getTime())) return key;
    return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  }
</script>

<article class="card" aria-labelledby={`memorizar-${verse.id}`}>
  <p class="verse-ref" id={`memorizar-${verse.id}`}>{verse.reference}</p>

  <h2 class="stage-name">{stageInfo.name}</h2>
  <p class="hint">{stageInfo.hint}</p>

  {#if hidden}
    {#if revealed}
      <blockquote class="scripture recite-text">{verse.text}</blockquote>
    {:else}
      <p class="recite">
        Nada na tela além da referência. Recite em voz alta; se travar, peça o texto.
      </p>
    {/if}

    <button type="button" class="action show" aria-expanded={revealed} onclick={onReveal}>
      {revealed ? 'Ocultar versículo' : 'Mostrar versículo'}
    </button>
  {:else}
    <blockquote class="scripture masked">
      {#each tokens as token, index (index)}
        <span class="word" class:blank={token === BLANK}>{token}</span
        >{#if index < tokens.length - 1}{' '}{/if}
      {/each}
    </blockquote>
  {/if}

  <div class="stages" role="group" aria-label="Estágio de prática">
    {#each STAGES as option (option.id)}
      <button
        type="button"
        class="chip"
        aria-pressed={stage === option.id}
        onclick={() => onStage(option.id)}
      >
        {option.id}. {option.name}
      </button>
    {/each}
  </div>

  <div class="review">
    <button type="button" class="action" onclick={() => onReview('correct')}>Lembrei</button>
    <button type="button" class="action ghost" onclick={() => onReview('miss')}>Esqueci</button>
  </div>

  <p class="due">
    {dueToday ? 'Revisão para hoje.' : `Próxima revisão em ${dueLabel}.`}
  </p>
</article>

<style>
  .card {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(18px, 3vw, 32px);
  }

  .verse-ref {
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
    margin: 0;
  }

  .stage-name {
    font-family: var(--font-serif);
    font-size: 1.15rem;
    font-weight: 500;
    margin: 6px 0 4px;
  }

  .hint {
    margin: 0 0 18px;
    color: var(--color-muted);
    font-size: 0.85rem;
  }

  blockquote {
    margin: 0 0 20px;
    padding-left: 16px;
    border-left: 2px solid var(--color-gold);
    overflow-wrap: break-word;
  }

  .masked .word {
    display: inline;
  }

  .masked .blank {
    color: var(--color-muted);
    letter-spacing: 0.08em;
  }

  .recite,
  .recite-text {
    color: var(--color-ink-soft);
    margin: 0 0 18px;
    max-width: 58ch;
    line-height: 1.6;
  }

  .stages {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;
  }

  .chip {
    min-height: 44px;
    padding: 8px 12px;
    border: 1px solid var(--color-line);
    border-radius: 999px;
    background: transparent;
    color: var(--color-ink-soft);
    font-family: var(--font-sans);
    font-size: 0.8rem;
    cursor: pointer;
    transition: border-color 160ms ease-out;
  }

  .chip:hover {
    border-color: var(--color-gold);
  }

  .chip[aria-pressed='true'] {
    border-color: var(--color-gold);
    background: color-mix(in oklab, var(--color-gold) 12%, transparent);
    color: var(--color-ink);
    font-weight: 600;
  }

  .review {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .action {
    min-height: 44px;
    padding: 10px 18px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    background: var(--color-card);
    color: var(--color-ink);
    font-family: var(--font-sans);
    font-size: 0.9rem;
    cursor: pointer;
    transition: border-color 160ms ease-out;
  }

  .action:hover {
    border-color: var(--color-gold);
  }

  .ghost {
    color: var(--color-ink-soft);
  }

  .show {
    display: block;
    margin: 0 0 18px;
  }

  .due {
    margin: 14px 0 0;
    color: var(--color-muted);
    font-size: 0.8rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .chip,
    .action {
      transition: none;
    }
  }
</style>
