<script lang="ts">
  import { LECTIO_PASSAGE, type LectioStep } from '$features/lectio/domain/session';

  type Props = {
    step: LectioStep;
    stepIndex: number;
    stepCount: number;
    stepDuration: number;
    elapsed: number;
    remaining: number;
    running: boolean;
    started: boolean;
    completed: boolean;
    onStart: () => void;
    onToggle: () => void;
    onNext: () => void;
  };

  let {
    step,
    stepIndex,
    stepCount,
    stepDuration,
    elapsed,
    remaining,
    running,
    started,
    completed,
    onStart,
    onToggle,
    onNext
  }: Props = $props();

  /**
   * The text dims as the reading deepens: bright on reading, faint on contemplation.
   * 0.6 is the floor — below it the dimmed ink drops under WCAG AA (4.5:1) in both themes.
   */
  const DIMMING = [1, 0.86, 0.72, 0.6];

  const opacity = $derived(DIMMING[stepIndex] ?? DIMMING[DIMMING.length - 1]);
  const progress = $derived(stepDuration > 0 ? Math.min(100, (elapsed / stepDuration) * 100) : 0);
  const clock = $derived(formatClock(remaining));

  function formatClock(seconds: number): string {
    const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    const minutes = Math.floor(safe / 60);
    const rest = safe % 60;
    return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
  }
</script>

<section class="card" aria-labelledby="step-title">
  <div class="top">
    <!-- Changes only when the step changes: the current step is announced once, politely. -->
    <p class="verse-ref" aria-live="polite" aria-atomic="true">
      Passo {stepIndex + 1} de {stepCount} · {step.title}
    </p>
    <p class="clock" role="timer" aria-live="off" aria-atomic="true" aria-label="Tempo restante">
      {clock}
    </p>
  </div>

  <h2 id="step-title">{step.title}</h2>

  <div class="bar" aria-hidden="true"><span style="width: {progress}%"></span></div>

  <figure class="passage" style="opacity: {opacity}">
    <blockquote class="scripture">
      {#each LECTIO_PASSAGE.verses as verse (verse)}
        <p>{verse}</p>
      {/each}
    </blockquote>
    <figcaption class="verse-ref">{LECTIO_PASSAGE.reference}</figcaption>
  </figure>

  <p class="prompt">{step.prompt}</p>

  <div class="controls">
    {#if completed}
      <p class="done">Sessão concluída. Escolha outra duração para recomeçar.</p>
    {:else if !started}
      <button class="btn primary" type="button" onclick={onStart}>Começar</button>
    {:else}
      <button class="btn" type="button" onclick={onToggle}>
        {running ? 'Pausar' : 'Continuar'}
      </button>
      <button class="btn" type="button" onclick={onNext}>Próximo passo</button>
    {/if}
  </div>
</section>

<style>
  .card {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(20px, 3vw, 34px);
    max-width: 100%;
  }

  .top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .top .verse-ref {
    margin: 0;
  }

  .clock {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.5rem;
    font-variant-numeric: tabular-nums;
    color: var(--color-ink);
  }

  h2 {
    font-family: var(--font-serif);
    font-size: clamp(1.4rem, 3vw, 1.85rem);
    font-weight: 500;
    margin: 6px 0 14px;
  }

  .bar {
    height: 3px;
    border-radius: 3px;
    background: var(--color-line);
    overflow: hidden;
    margin-bottom: 22px;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--color-gold);
    transition: width 240ms ease-out;
  }

  .passage {
    margin: 0 0 20px;
    max-width: 64ch;
    transition: opacity 240ms ease-out;
  }
  blockquote {
    margin: 0;
  }
  blockquote p {
    margin: 0 0 10px;
    overflow-wrap: break-word;
  }
  .passage figcaption {
    margin-top: 10px;
  }

  .prompt {
    margin: 0 0 26px;
    color: var(--color-ink-soft);
    font-size: 0.95rem;
    line-height: 1.6;
    max-width: 62ch;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .btn {
    min-height: 44px;
    min-width: 44px;
    padding: 10px 20px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    background: transparent;
    color: var(--color-ink);
    font-family: var(--font-sans);
    font-size: 0.92rem;
    cursor: pointer;
    transition: border-color 160ms ease-out;
  }
  .btn:hover {
    border-color: var(--color-gold);
  }
  .btn.primary {
    border-color: var(--color-gold);
    color: var(--color-ink);
    background: color-mix(in oklab, var(--color-gold) 12%, transparent);
    font-weight: 600;
  }

  .done {
    margin: 0;
    color: var(--color-muted);
    font-size: 0.9rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .bar span,
    .passage,
    .btn {
      transition: none;
    }
  }
</style>
