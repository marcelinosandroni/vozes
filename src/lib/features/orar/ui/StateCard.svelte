<script lang="ts">
  import type { EmotionalState } from '../domain/state';

  type Props = {
    state: EmotionalState;
    open: boolean;
    onToggle: (id: string) => void;
  };

  let { state, open, onToggle }: Props = $props();

  const panelId = $derived(`orar-${state.id}-prayer`);
</script>

<li class="item">
  <article class="card" class:open>
    <h2 class="heading">
      <button
        type="button"
        class="trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onclick={() => onToggle(state.id)}
      >
        <span class="label">{state.label}</span>
        <span class="sign" aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
    </h2>

    <div id={panelId} class="panel" hidden={!open}>
      <p class="verse-ref">{state.reference}</p>
      <blockquote class="scripture">{state.verse}</blockquote>

      <p class="prayer">{state.prayer}</p>
      <p class="voice">Com {state.voice}</p>

      <p class="note">
        <span class="note-label">Se você não sente nada</span>
        {state.whenNothing}
      </p>
      <p class="note note-help">
        <span class="note-label">Quando procurar uma pessoa</span>
        {state.whenRealHelp}
      </p>
    </div>
  </article>
</li>

<style>
  .item {
    margin: 0;
  }

  .card {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: 0 clamp(16px, 2.4vw, 26px);
    transition: border-color 160ms ease-out;
  }
  .card.open {
    border-color: var(--color-gold);
  }

  .heading {
    margin: 0;
    font-size: 1rem;
    font-weight: 500;
  }

  .trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    min-height: 56px;
    padding: 14px 0;
    background: none;
    border: 0;
    color: var(--color-ink);
    font-family: var(--font-sans);
    font-size: 1rem;
    text-align: left;
    cursor: pointer;
  }
  .trigger:hover .label {
    color: var(--color-gold);
  }

  .label {
    flex: 1;
    padding: 4px 0;
  }

  .sign {
    color: var(--color-muted);
    font-size: 1.1rem;
    line-height: 1;
  }

  .panel {
    padding: 0 0 22px;
  }

  blockquote {
    margin: 10px 0 22px;
    padding-left: 16px;
    border-left: 2px solid var(--color-gold);
    color: var(--color-ink);
  }

  .prayer {
    margin: 0;
    max-width: 62ch;
    color: var(--color-ink-soft);
    font-size: 0.98rem;
    line-height: 1.7;
  }

  .voice {
    margin: 12px 0 20px;
    color: var(--color-muted);
    font-size: 0.85rem;
  }

  .note {
    margin: 0 0 12px;
    max-width: 62ch;
    color: var(--color-ink-soft);
    font-size: 0.92rem;
    line-height: 1.6;
  }
  .note-help {
    margin-bottom: 0;
    color: var(--color-ink);
  }

  .note-label {
    display: block;
    margin-bottom: 4px;
    color: var(--color-muted);
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
</style>
