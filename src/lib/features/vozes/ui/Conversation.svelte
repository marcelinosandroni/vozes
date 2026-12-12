<script lang="ts">
  import {
    CRISIS_REFUSAL,
    CRISIS_RESOURCES,
    reply,
    type Reply,
    type ReplyMode
  } from '../domain/reply';
  import type { Voice } from '../domain/voices';

  let { voice }: { voice: Voice } = $props();

  const modes: { id: ReplyMode; label: string; hint: string }[] = [
    { id: 'consolar', label: 'Consolar', hint: 'quando pesa' },
    { id: 'entender', label: 'Entender', hint: 'quando não faz sentido' },
    { id: 'perguntar', label: 'Perguntar', hint: 'quando quer resposta' }
  ];

  type Turn = { id: number; message: string; result: Reply };

  let mode = $state<ReplyMode>('consolar');
  let message = $state('');
  let turns = $state<Turn[]>([]);
  let nextTurn = 1;

  const canSend = $derived(message.trim().length > 0);

  function send(event: SubmitEvent) {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;

    turns = [...turns, { id: nextTurn++, message: text, result: reply(voice, mode, text) }];
    message = '';
  }
</script>

<section class="conversation" aria-labelledby="conversa-title">
  <header class="head">
    <p class="verse-ref">{voice.era}</p>
    <h2 id="conversa-title">Conversar com {voice.name}</h2>
    <p class="tagline">{voice.tagline}</p>
  </header>

  <form onsubmit={send}>
    <fieldset class="modes">
      <legend>Como você quer chegar</legend>
      {#each modes as entry (entry.id)}
        <label class="mode" class:active={mode === entry.id}>
          <input type="radio" name="modo" value={entry.id} bind:group={mode} />
          <span class="mode-label">{entry.label}</span>
          <span class="mode-hint">{entry.hint}</span>
        </label>
      {/each}
    </fieldset>

    <label class="field-label" for="mensagem">Sua palavra para {voice.name}</label>
    <textarea id="mensagem" rows="3" bind:value={message} placeholder="escreva como você falaria"
    ></textarea>

    <div class="actions">
      <button type="submit" disabled={!canSend}>Enviar</button>
      <p class="hint">
        Sem invenção: se o texto que eu tenho não alcançar a sua pergunta, eu digo que não sei.
      </p>
    </div>
  </form>

  <ol class="turns" aria-live="polite" aria-relevant="additions">
    {#each turns as turn (turn.id)}
      <li class="turn">
        <p class="you">{turn.message}</p>

        {#if turn.result.fala}
          <div class="answer">
            <p class="fala">{turn.result.fala}</p>
            <ul class="citacoes" aria-label="Citações">
              {#each turn.result.citacoes as citacao (citacao)}
                <li><cite>{citacao}</cite></li>
              {/each}
            </ul>
          </div>
        {:else}
          <div class="refusal">
            {#each turn.result.recusas as recusa (recusa)}
              <p>{recusa}</p>
            {/each}
            {#if turn.result.recusas.includes(CRISIS_REFUSAL)}
              <ul class="crisis">
                {#each CRISIS_RESOURCES as resource (resource.tel)}
                  <li>
                    <a href={`tel:${resource.tel}`}>{resource.label} {resource.tel}</a>
                  </li>
                {/each}
              </ul>
            {/if}
          </div>
        {/if}

        <p class="contexto">{turn.result.contexto}</p>
      </li>
    {/each}
  </ol>
</section>

<style>
  .conversation {
    margin-top: 40px;
    padding-top: 32px;
    border-top: 1px solid var(--color-line);
  }

  .head {
    margin-bottom: 22px;
  }
  h2 {
    font-family: var(--font-serif);
    font-size: clamp(1.4rem, 2.6vw, 1.8rem);
    font-weight: 500;
    margin: 4px 0 8px;
  }
  .tagline {
    margin: 0;
    color: var(--color-ink-soft);
    font-size: 0.95rem;
    line-height: 1.55;
    max-width: 58ch;
  }

  form {
    max-width: 640px;
  }

  .modes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin: 0 0 22px;
    padding: 0;
    border: 0;
    min-width: 0;
  }
  .modes legend {
    grid-column: 1 / -1;
    padding: 0;
    margin-bottom: 8px;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .mode {
    display: flex;
    flex-direction: column;
    gap: 2px;
    justify-content: center;
    min-height: 60px;
    padding: 10px 12px;
    border: 1px solid var(--color-line);
    border-radius: 11px;
    background: var(--color-card);
    cursor: pointer;
    min-width: 0;
  }
  .mode:hover {
    border-color: var(--color-gold);
  }
  .mode.active {
    border-color: var(--color-gold);
    background: color-mix(in oklab, var(--color-gold) 10%, var(--color-card));
  }
  .mode input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    border: 0;
    white-space: nowrap;
  }
  .mode input:focus-visible + .mode-label {
    outline: 3px solid var(--color-gold);
    outline-offset: 3px;
  }
  .mode-label {
    font-size: 0.95rem;
  }
  .mode-hint {
    font-size: 0.78rem;
    color: var(--color-muted);
    line-height: 1.4;
  }

  .field-label {
    display: block;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
    margin-bottom: 8px;
  }

  textarea {
    display: block;
    width: 100%;
    box-sizing: border-box;
    min-height: 88px;
    padding: 12px 14px;
    border: 1px solid var(--color-line);
    border-radius: 11px;
    background: var(--color-card);
    color: var(--color-ink);
    font-family: var(--font-sans);
    font-size: 1rem;
    line-height: 1.55;
    resize: vertical;
  }
  textarea::placeholder {
    color: var(--color-muted);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 14px;
    flex-wrap: wrap;
  }
  .actions button {
    min-height: 44px;
    padding: 10px 24px;
    border: 1px solid var(--color-gold);
    border-radius: 11px;
    background: color-mix(in oklab, var(--color-gold) 12%, var(--color-card));
    color: var(--color-ink);
    font-size: 0.95rem;
    cursor: pointer;
  }
  .actions button:hover:not(:disabled) {
    background: color-mix(in oklab, var(--color-gold) 20%, var(--color-card));
  }
  .actions button:disabled {
    border-color: var(--color-line);
    background: transparent;
    color: var(--color-muted);
    cursor: not-allowed;
  }
  .hint {
    flex: 1 1 220px;
    margin: 0;
    color: var(--color-muted);
    font-size: 0.78rem;
    line-height: 1.5;
  }

  .turns {
    list-style: none;
    margin: 34px 0 0;
    padding: 0;
    display: grid;
    gap: 22px;
    max-width: 640px;
  }
  .turn {
    display: grid;
    gap: 10px;
    min-width: 0;
  }

  .you {
    margin: 0;
    color: var(--color-ink-soft);
    font-size: 0.9rem;
    border-left: 2px solid var(--color-line);
    padding-left: 12px;
  }

  .answer {
    border-left: 2px solid var(--color-gold);
    padding-left: 16px;
    min-width: 0;
  }
  .fala {
    margin: 0;
    color: var(--color-ink);
    font-size: 1.02rem;
    line-height: 1.6;
    white-space: pre-line;
  }
  .citacoes {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 12px 0 0;
    padding: 0;
  }
  .citacoes li {
    border: 1px solid var(--color-line);
    border-radius: 999px;
    padding: 3px 10px;
  }
  .citacoes cite {
    font-style: normal;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-gold);
  }

  .refusal {
    border-left: 2px solid var(--color-ox);
    padding-left: 16px;
  }
  .refusal p {
    margin: 0;
    color: var(--color-ink-soft);
    font-size: 0.95rem;
    line-height: 1.6;
  }
  .crisis {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 12px 0 0;
    padding: 0;
  }
  .crisis a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 10px 16px;
    border: 1px solid var(--color-ox);
    border-radius: 11px;
    color: var(--color-ink);
    text-decoration: none;
    font-size: 0.9rem;
  }

  .contexto {
    margin: 0;
    color: var(--color-muted);
    font-size: 0.82rem;
    line-height: 1.55;
  }

  @media (max-width: 560px) {
    .modes {
      grid-template-columns: 1fr;
    }
  }
</style>
