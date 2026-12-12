<script lang="ts">
  import { onDestroy } from 'svelte';
  import {
    createSession,
    LECTIO_DURATIONS,
    LECTIO_STEPS,
    type Session
  } from '$features/lectio/domain/session';
  import StepPanel from '$features/lectio/ui/StepPanel.svelte';

  const DEFAULT_MINUTES = 5;
  let minutes = $state<number>(DEFAULT_MINUTES);

  /* The machine is plain TypeScript; the page keeps a snapshot for rendering. */
  let session: Session = createSession({ minutes: DEFAULT_MINUTES, steps: LECTIO_STEPS });
  let view = $state(session.snapshot());

  /* The clock lives here, never in the domain. */
  let clock: ReturnType<typeof setInterval> | null = null;

  function sync() {
    view = session.snapshot();
  }

  function startClock() {
    if (clock !== null) return;
    clock = setInterval(() => {
      session.tick(1);
      sync();
      if (!session.running) stopClock();
    }, 1000);
  }

  function stopClock() {
    if (clock === null) return;
    clearInterval(clock);
    clock = null;
  }

  function choose(nextMinutes: number) {
    stopClock();
    minutes = nextMinutes;
    session = createSession({ minutes: nextMinutes, steps: LECTIO_STEPS });
    sync();
  }

  function start() {
    session.start();
    if (session.running) startClock();
    sync();
  }

  function toggle() {
    if (session.running) {
      session.pause();
      stopClock();
    } else {
      session.resume();
      if (session.running) startClock();
    }
    sync();
  }

  function nextStep() {
    session.next();
    if (!session.running) stopClock();
    sync();
  }

  onDestroy(stopClock);
</script>

<svelte:head>
  <title>VOZES — Lectio divina</title>
  <meta
    name="description"
    content="Quatro passos de leitura orante com tempo marcado. Leia no escuro, sem pressa."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">Salmo 23 · leitura orante</p>
  <h1>Lectio divina</h1>
  <p class="lede">
    Quatro passos, um texto. Escolha quanto tempo você tem e o app marca o ritmo — você não precisa
    olhar o relógio.
  </p>
</header>

<div class="duration" role="group" aria-label="Duração da leitura">
  {#each LECTIO_DURATIONS as option (option)}
    <button
      type="button"
      class="choice"
      aria-pressed={minutes === option}
      onclick={() => choose(option)}
    >
      {option} minutos
    </button>
  {/each}
</div>

<StepPanel
  step={LECTIO_STEPS[view.stepIndex]}
  stepIndex={view.stepIndex}
  stepCount={LECTIO_STEPS.length}
  stepDuration={view.stepDuration}
  elapsed={view.elapsed}
  remaining={view.remaining}
  running={view.running}
  started={view.started}
  completed={view.completed}
  onStart={start}
  onToggle={toggle}
  onNext={nextStep}
/>

<p class="footnote">
  O texto escurece a cada passo: feito para ler no escuro, sem acender a tela na cara. Se você sair
  e voltar, a duração escolhida começa do zero — sem punição, sem sequência perdida.
</p>

<style>
  .head {
    margin-bottom: 26px;
  }
  .head .verse-ref {
    margin: 0;
  }
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(1.9rem, 3.6vw, 2.6rem);
    font-weight: 500;
    margin: 6px 0 10px;
  }
  .lede {
    color: var(--color-ink-soft);
    font-size: 1rem;
    line-height: 1.6;
    max-width: 58ch;
    margin: 0;
  }

  .duration {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 22px;
  }
  .choice {
    min-height: 44px;
    min-width: 44px;
    padding: 10px 18px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    background: var(--color-card);
    color: var(--color-ink-soft);
    font-family: var(--font-sans);
    font-size: 0.9rem;
    cursor: pointer;
    transition: border-color 160ms ease-out;
  }
  .choice:hover {
    border-color: var(--color-gold);
  }
  .choice[aria-pressed='true'] {
    border-color: var(--color-gold);
    color: var(--color-ink);
    font-weight: 600;
    background: color-mix(in oklab, var(--color-gold) 12%, transparent);
  }

  .footnote {
    margin-top: 30px;
    color: var(--color-muted);
    font-size: 0.8rem;
    line-height: 1.6;
    max-width: 62ch;
  }

  @media (prefers-reduced-motion: reduce) {
    .choice {
      transition: none;
    }
  }
</style>
