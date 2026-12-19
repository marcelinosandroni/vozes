<script lang="ts">
  import Conversation from '$features/vozes/ui/Conversation.svelte';
  import VoiceCard from '$features/vozes/ui/VoiceCard.svelte';
  import { fragmentClip } from '$shared/audio/clips';
  import { VOICES, type VoiceId } from '$features/vozes/domain/voices';
  import { useSound } from '$shared/audio/context';
  import { profileFor } from '$shared/audio/voice-profile';

  const sound = useSound();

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
  <div class="listen">
    <button type="button" onclick={() => sound?.speakAs(selected.id)}>
      <span aria-hidden="true">▶</span> Ouvir {selected.name}
    </button>
    <p class="listen-hint">
      Voz gravada, no timbre que a história dele sustenta. Cada fala abaixo tem a sua própria
      gravação, com a mesma voz.
    </p>
  </div>

  <section class="fragmentos" aria-labelledby="fragmentos-title">
    <h2 id="fragmentos-title" class="section-title">O que {selected.name} viveu</h2>
    <ol>
      {#each selected.fragments as fragmento, indice (fragmento.reference + indice)}
        <li>
          <p class="fala">{fragmento.text}</p>
          <div class="fala-rodape">
            <span class="verse-ref">{fragmento.reference}</span>
            <button
              type="button"
              aria-label="Ouvir a fala {indice + 1} de {selected.name}"
              onclick={() => sound?.playClip(fragmentClip(selected.id, indice + 1))}
            >
              <span aria-hidden="true">▷</span> ouvir
            </button>
          </div>
        </li>
      {/each}
    </ol>
  </section>

  {#key selected.id}
    <Conversation voice={selected} />
  {/key}
{:else}
  <p class="prompt">
    Escolha uma voz. Ela responde só com o que viveu e com o texto que a sustenta.
  </p>
{/if}

<style>
  .fragmentos {
    margin: 26px 0 30px;
  }

  .fragmentos ol {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fragmentos li {
    border: 1px solid var(--color-line);
    border-radius: 12px;
    background: var(--color-card);
    padding: 14px 16px;
  }

  .fala {
    margin: 0 0 8px;
    line-height: 1.6;
  }

  .fala-rodape {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }

  .fala-rodape button {
    min-height: 36px;
    padding: 0 12px;
    border-radius: 999px;
    border: 1px solid var(--color-line);
    background: var(--color-parchment);
    color: var(--color-ink-soft);
    font-size: 0.78rem;
    cursor: pointer;
  }

  .fala-rodape button:hover {
    border-color: color-mix(in oklab, var(--color-gold) 55%, transparent);
  }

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

  .listen {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    margin: 22px 0 8px;
  }
  .listen button {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-height: 44px;
    padding: 0 18px;
    border: 1px solid var(--color-gold);
    border-radius: 10px;
    background: transparent;
    color: var(--color-gold);
    font-size: 0.9rem;
    cursor: pointer;
  }
  .listen button:hover {
    background: color-mix(in oklab, var(--color-gold) 10%, transparent);
  }
  .listen-hint {
    margin: 0;
    font-size: 0.78rem;
    color: var(--color-muted);
    max-width: 46ch;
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
