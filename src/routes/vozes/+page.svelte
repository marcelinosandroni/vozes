<script lang="ts">
  import Conversation from '$features/vozes/ui/Conversation.svelte';
  import VoiceCard from '$features/vozes/ui/VoiceCard.svelte';
  import { VOICES, type VoiceId } from '$features/vozes/domain/voices';

  let selectedId = $state<VoiceId | null>(null);
  const selected = $derived(VOICES.find((voice) => voice.id === selectedId) ?? null);
</script>

<svelte:head>
  <title>VOZES — O coro</title>
  <meta
    name="description"
    content="Nove vozes bíblicas. Cada uma fala do que viveu, com a citação à vista."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">o coro</p>
  <h1>O coro</h1>
  <p class="lede">
    Nove vozes bíblicas. Cada uma fala do que viveu, em primeira pessoa. Nenhuma resposta existe sem
    o versículo ao lado — e quando o texto não alcança, a resposta é não sei.
  </p>
</header>

<section class="choir" aria-labelledby="coro-title">
  <h2 id="coro-title" class="section-title">Escolha com quem conversar</h2>
  <ul class="voices" aria-label="Vozes">
    {#each VOICES as voice (voice.id)}
      <VoiceCard {voice} selected={selectedId === voice.id} onselect={(id) => (selectedId = id)} />
    {/each}
  </ul>
</section>

{#if selected}
  {#key selected.id}
    <Conversation voice={selected} />
  {/key}
{:else}
  <p class="prompt">
    Escolha uma voz. Ela responde só com o que viveu e com o texto que a sustenta.
  </p>
{/if}

<style>
  .head {
    margin-bottom: 30px;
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
    max-width: 60ch;
    margin: 0;
  }

  .section-title {
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
    margin: 0 0 14px;
  }

  .voices {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .prompt {
    margin-top: 34px;
    color: var(--color-muted);
    font-size: 0.9rem;
    line-height: 1.6;
    max-width: 56ch;
  }

  @media (max-width: 860px) {
    .voices {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 520px) {
    .voices {
      grid-template-columns: 1fr;
    }
  }
</style>
