<script lang="ts">
  import type { Voice } from '../domain/voices';
  import { useSound } from '$shared/audio/context';
  import { clipFor } from '$shared/audio/clips';
  import { describeVoice, profileOf } from '../domain/voice-profiles';

  let {
    voice,
    selected = false,
    onselect
  }: { voice: Voice; selected?: boolean; onselect: (id: Voice['id']) => void } = $props();

  const profile = $derived(profileOf(voice.id));

  const sound = useSound();
  const hasClip = $derived(clipFor(voice.id) !== null);
  let tocando = $state(false);
</script>

<li class="card" class:selected>
  <button type="button" aria-pressed={selected} onclick={() => onselect(voice.id)}>
    <span class="name">{voice.name}</span>
    <span class="era verse-ref">{voice.era}</span>
  </button>
  {#if profile}
    <p class="voz">{describeVoice(profile)}</p>
  {/if}
  {#if selected}
    <p class="tagline">{voice.tagline}</p>
    {#if profile}
      <p class="ancora">{profile.anchor} · {profile.pace}</p>
    {/if}
  {/if}
  {#if hasClip && sound}
    <button
      class="hear"
      type="button"
      aria-label="Ouvir a voz de {voice.name}"
      onclick={(event) => {
        event.stopPropagation();
        tocando = true;
        sound.speakAs(voice.id, undefined, () => {
          tocando = false;
        });
        // se o navegador bloquear e o clipe nunca começar, o rótulo não pode ficar preso
        setTimeout(() => (tocando = false), 12000);
      }}
    >
      <span aria-hidden="true">{tocando ? '▮▮' : '▷'}</span>
      <span class="hear-label">{tocando ? 'tocando…' : 'ouvir'}</span>
    </button>
  {/if}
</li>

<style>
  .voz {
    margin: 2px 0 0;
    padding: 0 4px;
    font-size: 0.68rem;
    letter-spacing: 0.02em;
    color: var(--color-muted);
  }

  .ancora {
    margin: 4px 0 0;
    padding: 0 4px 6px;
    font-size: 0.7rem;
    color: var(--color-ink-soft);
  }

  .card {
    list-style: none;
    border: 1px solid var(--color-line);
    border-radius: 12px;
    background: var(--color-card);
    padding: 4px;
    min-width: 0;
  }
  .card.selected {
    border-color: var(--color-gold);
    background: color-mix(in oklab, var(--color-gold) 6%, var(--color-card));
  }

  button {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    min-height: 64px;
    justify-content: center;
    padding: 12px 14px;
    background: transparent;
    border: 0;
    border-radius: 9px;
    color: var(--color-ink);
    text-align: left;
    cursor: pointer;
  }
  button:hover {
    background: color-mix(in oklab, var(--color-gold) 8%, transparent);
  }

  .name {
    font-family: var(--font-serif);
    font-size: 1.02rem;
  }

  .tagline {
    margin: 0;
    padding: 0 14px 12px;
    color: var(--color-ink-soft);
    font-size: 0.85rem;
    line-height: 1.5;
  }
</style>
