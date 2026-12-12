<script lang="ts">
  import { STATES } from '$features/orar/domain/state';
  import StateCard from '$features/orar/ui/StateCard.svelte';

  let selected = $state<string | null>(null);

  function toggle(id: string) {
    selected = selected === id ? null : id;
  }
</script>

<svelte:head>
  <title>VOZES — Orar</title>
  <meta
    name="description"
    content="Dezoito estados emocionais, cada um com um versículo e uma oração em primeira pessoa."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">Orar</p>
  <h1>Orar</h1>
  <p class="lede">
    Dezoito estados emocionais, cada um com uma referência e uma oração. Escolha o que é seu hoje. O
    texto bíblico aparece primeiro; a oração vem depois, na sua voz.
  </p>
</header>

<ul class="states">
  {#each STATES as state (state.id)}
    <StateCard {state} open={selected === state.id} onToggle={toggle} />
  {/each}
</ul>

<p class="footnote">
  A oração não promete desfecho. Se o que você sente pede uma pessoa, procure ajuda: CVV 188 (24h),
  SAMU 192 em risco de vida, Disque 100 para violência contra criança ou pessoa idosa.
</p>

<style>
  .head {
    margin-bottom: 30px;
  }
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(2rem, 4vw, 2.9rem);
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

  .states {
    list-style: none;
    margin: 0 0 40px;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .footnote {
    color: var(--color-muted);
    font-size: 0.8rem;
    line-height: 1.6;
    max-width: 62ch;
    margin: 0;
  }
</style>
