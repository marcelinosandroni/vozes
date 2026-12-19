<script lang="ts">
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';
  import { useSound } from '$shared/audio/context';
  import { INVITED_KEY } from '$shared/audio/sound.svelte';

  const sound = useSound();
  let dialog: HTMLDialogElement | null = $state(null);
  let open = $state(false);

  const question =
    'Quer ouvir o som imersivo? É um louvor de fundo, bem baixo, com as vozes por cima. Precisa de internet. Você pode desligar quando quiser, no canto da tela.';

  onMount(() => {
    if (!browser || !sound) return;
    // Home only: a first visit lands there, and a modal on a deep link would interrupt a
    // reader who came for one specific verse.
    const isDesktop = window.matchMedia('(min-width: 861px)').matches;
    if (!isDesktop || window.location.pathname !== '/') return;

    let invited = false;
    try {
      invited = localStorage.getItem(INVITED_KEY) === 'yes';
    } catch {
      /* storage blocked: ask again next time, which is acceptable */
    }
    if (invited) return;

    open = true;
    dialog?.showModal();
    // A first visit has no gesture yet, so the browser may drop this. The dialog still asks in
    // writing, and the button repeats the question with a real gesture behind it.
    sound.speakInvite(question);
  });

  function remember() {
    try {
      localStorage.setItem(INVITED_KEY, 'yes');
    } catch {
      /* nothing to do */
    }
  }

  function accept() {
    remember();
    sound?.start();
    open = false;
    dialog?.close();
  }

  function decline() {
    remember();
    sound?.cancelSpeech();
    open = false;
    dialog?.close();
  }
</script>

{#if sound}
  <dialog bind:this={dialog} aria-labelledby="sound-title" aria-describedby="sound-body">
    <div class="panel">
      <p class="eyebrow">Primeira vez</p>
      <h2 id="sound-title">Quer ouvir o som imersivo?</h2>
      <p id="sound-body">
        Um fundo lento de cordas sintetizadas, sem arquivo e sem internet. As vozes entram por cima
        e o fundo abaixa sozinho enquanto alguém fala. Nada toca sem você pedir.
      </p>
      <div class="actions">
        <button type="button" class="primary" onclick={accept}>Ouvir agora</button>
        <button type="button" class="ghost" onclick={decline}>Prefiro silêncio</button>
      </div>
      <p class="hint">Você pode mudar isso a qualquer momento no botão <strong>Som</strong>.</p>
    </div>
  </dialog>
{/if}

<style>
  dialog[open] {
    animation: panel-in 220ms cubic-bezier(0.22, 0.61, 0.36, 1);
  }
  dialog[open]::backdrop {
    animation: backdrop-in 220ms ease-out;
  }
  @keyframes panel-in {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.985);
    }
  }
  @keyframes backdrop-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open],
    dialog[open]::backdrop {
      animation: none;
    }
  }

  dialog {
    border: 1px solid var(--color-line);
    border-radius: 16px;
    background: var(--color-card);
    color: var(--color-ink);
    max-width: 440px;
    padding: 0;
    box-shadow: 0 24px 60px -24px rgb(0 0 0 / 35%);
  }
  dialog::backdrop {
    background: color-mix(in oklab, var(--color-ink) 42%, transparent);
    backdrop-filter: blur(2px);
  }
  .panel {
    padding: 26px 26px 22px;
  }
  .eyebrow {
    margin: 0 0 8px;
    font-size: 0.62rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  h2 {
    font-family: var(--font-serif);
    font-size: 1.5rem;
    font-weight: 500;
    margin: 0 0 10px;
    line-height: 1.2;
  }
  p {
    margin: 0;
    color: var(--color-ink-soft);
    font-size: 0.92rem;
    line-height: 1.65;
  }
  .actions {
    display: flex;
    gap: 10px;
    margin: 20px 0 12px;
    flex-wrap: wrap;
  }
  button {
    min-height: 44px;
    padding: 0 18px;
    border-radius: 10px;
    font-size: 0.9rem;
    cursor: pointer;
    border: 1px solid var(--color-line);
    background: transparent;
    color: var(--color-ink);
  }
  button.primary {
    background: var(--color-gold);
    border-color: var(--color-gold);
    color: #fffdf7;
  }
  button.primary:hover {
    filter: brightness(1.06);
  }
  button.ghost:hover {
    border-color: var(--color-gold);
  }
  .hint {
    font-size: 0.78rem;
    color: var(--color-muted);
  }
</style>
