<script lang="ts">
  import { useSound } from '$shared/audio/context';

  const sound = useSound();
  const on = $derived(sound?.enabled ?? false);
</script>

{#if sound}
  <button
    class="sound"
    type="button"
    onclick={() => sound.toggle()}
    aria-pressed={on}
    aria-label={on ? 'Desligar o som ambiente' : 'Ligar o som ambiente'}
    title={on ? 'Som ligado' : 'Som desligado'}
  >
    <span class="bars" class:playing={on} aria-hidden="true">
      <i></i><i></i><i></i><i></i>
    </span>
    <span class="label">Som</span>
  </button>
{/if}

<style>
  .sound {
    display: flex;
    align-items: center;
    gap: 9px;
    min-height: 44px;
    padding: 10px 12px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink-soft);
    cursor: pointer;
    font-size: 0.85rem;
  }
  .sound:hover {
    border-color: var(--color-gold);
  }
  .sound[aria-pressed='true'] {
    border-color: color-mix(in oklab, var(--color-gold) 55%, transparent);
    color: var(--color-gold);
  }

  .bars {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 14px;
  }
  .bars i {
    display: block;
    width: 2px;
    height: 3px;
    border-radius: 1px;
    background: currentColor;
  }
  .bars.playing i {
    animation: pulse 1.6s ease-in-out infinite;
  }
  .bars.playing i:nth-child(2) {
    animation-delay: 0.22s;
  }
  .bars.playing i:nth-child(3) {
    animation-delay: 0.44s;
  }
  .bars.playing i:nth-child(4) {
    animation-delay: 0.66s;
  }

  @keyframes pulse {
    0%,
    100% {
      height: 3px;
    }
    50% {
      height: 13px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bars.playing i {
      animation: none;
      height: 9px;
    }
  }

  @media (max-width: 860px) {
    .label {
      display: none;
    }
    .sound {
      border: 0;
      padding: 10px;
    }
  }
</style>
