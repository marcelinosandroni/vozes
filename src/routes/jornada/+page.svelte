<script lang="ts">
  /**
   * A jornada, um passo por vez. A cena escuta o beat; o texto e o versículo aparecem junto com a
   * voz. Só a primeira etapa está pronta — as outras estão no plano, e aparecem como plano.
   */
  import { FIRST_STAGE, STAGE_PLAN } from '$features/jornada/domain/stages';
  import { createPlayer } from '$features/jornada/domain/player';
  import JornadaScene from '$features/jornada/ui/JornadaScene.svelte';
  import { useSound } from '$shared/audio/context';

  const stage = FIRST_STAGE;
  const sound = useSound();
  const player = createPlayer(stage);

  let estado = $state(player.state);
  let tempoRestante = $state(0);

  const beatAtual = $derived(stage.beats[Math.min(estado.index, stage.beats.length - 1)]);
  const acabou = $derived(estado.finished);
  const progresso = $derived(
    Math.round((Math.min(estado.index, stage.beats.length) / stage.beats.length) * 100)
  );

  /** Duração real de cada beat vem da gravação, não de uma estimativa. */
  const duracaoTotal = stage.beats.reduce((total, beat) => total + beat.seconds, 0);

  function ouvirBeat() {
    const beat = beatAtual;
    if (!beat) return;
    sound?.playClip(beat.clip, () => {
      if (estado.playing) avancar();
    });
  }

  function avancar() {
    estado = player.next();
    if (!estado.finished) ouvirBeat();
  }

  function voltar() {
    estado = player.back();
    ouvirBeat();
  }

  function comecar() {
    estado = player.play();
    ouvirBeat();
  }

  function parar() {
    estado = player.pause();
  }

  // quanto falta da cena, somando as gravações que ainda vêm
  $effect(() => {
    tempoRestante = Math.round(
      stage.beats.slice(estado.index).reduce((total, beat) => total + beat.seconds, 0)
    );
  });
</script>

<svelte:head>
  <title>Jornada de Moisés — {stage.title}</title>
</svelte:head>

<div class="jornada">
  <header class="head">
    <p class="era">{stage.era}</p>
    <h1>{stage.title}</h1>
    <p class="lede">
      A história contada em etapas curtas. A narração conduz; Moisés fala em primeira pessoa; o
      versículo fica ao lado de cada fala. Nada além do texto.
    </p>
  </header>

  <JornadaScene progress={progresso} scene={stage.scene} />

  <section class="painel" aria-live="polite" aria-atomic="true">
    {#if acabou}
      <p class="beat-texto">A cena termina onde o texto termina. O resto da jornada vem depois.</p>
      <p class="referencia">Fim da primeira etapa · {duracaoTotal.toFixed(0)} s</p>
    {:else}
      <p class="quem">{beatAtual.kind === 'fala' ? 'Moisés' : 'Narração'}</p>
      <p class="beat-texto">{beatAtual.text}</p>
      {#if beatAtual.reference}
        <p class="referencia">{beatAtual.reference}</p>
      {/if}
    {/if}
  </section>

  <div class="controles">
    {#if acabou}
      <button
        type="button"
        class="primario"
        onclick={() => {
          estado = player.restart();
        }}
      >
        Ver de novo
      </button>
    {:else if estado.playing}
      <button type="button" onclick={parar}>Pausar</button>
    {:else}
      <button type="button" class="primario" onclick={estado.index === 0 ? comecar : ouvirBeat}>
        {estado.index === 0 ? 'Começar' : 'Continuar'}
      </button>
    {/if}
    <button type="button" onclick={voltar} disabled={estado.index === 0}>Voltar</button>
    <button type="button" onclick={avancar} disabled={acabou}>Avançar</button>
    <span class="ritmo">
      {Math.min(estado.index + (acabou ? 0 : 1), stage.beats.length)} de {stage.beats.length} ·
      {tempoRestante}s restantes
    </span>
  </div>

  <section class="plano" aria-labelledby="plano-title">
    <h2 id="plano-title">O recorte inteiro, para não perder</h2>
    <p class="plano-lede">
      Catorze etapas. Só a primeira está pronta; o resto existe como roteiro.
    </p>
    <ol>
      {#each STAGE_PLAN as etapa, indice (etapa.id)}
        <li class:pronta={etapa.id === stage.id}>
          <span class="num">{String(indice + 1).padStart(2, '0')}</span>
          <span class="titulo">{etapa.title}</span>
          <span class="versos">{etapa.verses}</span>
          {#if etapa.id === stage.id}<span class="marca">pronta</span>{/if}
        </li>
      {/each}
    </ol>
  </section>
</div>

<style>
  .jornada {
    display: grid;
    gap: 22px;
    max-width: 900px;
  }

  .era {
    margin: 0 0 6px;
    font-size: 0.72rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--color-gold-deep, #9a7434);
  }

  h1 {
    margin: 0 0 10px;
    font-size: clamp(1.6rem, 4vw, 2.4rem);
    line-height: 1.15;
  }

  .lede {
    margin: 0;
    max-width: 62ch;
    color: var(--color-ink-soft);
    line-height: 1.6;
  }

  .painel {
    border: 1px solid var(--color-line);
    border-radius: 14px;
    background: var(--color-card);
    padding: 18px 20px;
    min-height: 120px;
  }

  .quem {
    margin: 0 0 8px;
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-gold-deep, #9a7434);
  }

  .beat-texto {
    margin: 0;
    font-size: 1.12rem;
    line-height: 1.65;
    color: var(--color-ink);
  }

  .referencia {
    margin: 10px 0 0;
    font-size: 0.82rem;
    color: var(--color-ink-soft);
    font-variant: small-caps;
    letter-spacing: 0.03em;
  }

  .controles {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  .controles button {
    min-height: 44px;
    padding: 0 18px;
    border-radius: 999px;
    border: 1px solid var(--color-line);
    background: var(--color-parchment);
    color: var(--color-ink);
    font: inherit;
    cursor: pointer;
  }

  .controles button.primario {
    background: var(--color-gold);
    border-color: var(--color-gold);
    color: #2b1e0d;
    font-weight: 600;
  }

  .controles button:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .ritmo {
    font-size: 0.8rem;
    color: var(--color-ink-soft);
  }

  .plano {
    margin-top: 10px;
    border-top: 1px solid var(--color-line);
    padding-top: 18px;
  }

  .plano h2 {
    margin: 0 0 4px;
    font-size: 1rem;
  }

  .plano-lede {
    margin: 0 0 12px;
    font-size: 0.85rem;
    color: var(--color-ink-soft);
  }

  .plano ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }

  .plano li {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    gap: 10px;
    align-items: baseline;
    padding: 8px 12px;
    border-radius: 10px;
    font-size: 0.9rem;
    color: var(--color-ink-soft);
    border: 1px solid transparent;
  }

  .plano li.pronta {
    border-color: color-mix(in oklab, var(--color-gold) 45%, transparent);
    background: color-mix(in oklab, var(--color-gold) 10%, transparent);
    color: var(--color-ink);
  }

  .num {
    font-variant-numeric: tabular-nums;
    font-size: 0.78rem;
    opacity: 0.7;
  }

  .versos {
    font-size: 0.76rem;
    opacity: 0.8;
    white-space: nowrap;
  }

  .marca {
    grid-column: 2 / -1;
    font-size: 0.68rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-gold-deep, #9a7434);
  }

  @media (max-width: 560px) {
    .plano li {
      grid-template-columns: 28px minmax(0, 1fr);
    }
    .versos {
      grid-column: 2;
      white-space: normal;
    }
  }
</style>
