<script lang="ts">
  import {
    CRISIS_REFUSAL,
    CRISIS_RESOURCES,
    reply,
    type Reply,
    type ReplyMode
  } from '../domain/reply';
  import {
    CHAT_MAX_MESSAGES,
    sanitiseCitations,
    type ChatMessage,
    type ChatReply,
    type ChatSource
  } from '../domain/chat';
  import type { Voice } from '../domain/voices';
  import { loadTurns, saveTurns, type StoredTurn } from './turns-store';
  import { useSound } from '$shared/audio/context';

  let { voice }: { voice: Voice } = $props();

  const sound = useSound();
  let greetedFor: string | null = null;

  const modes: { id: ReplyMode; label: string; hint: string }[] = [
    { id: 'consolar', label: 'Consolar', hint: 'quando pesa' },
    { id: 'entender', label: 'Entender', hint: 'quando não faz sentido' },
    { id: 'perguntar', label: 'Perguntar', hint: 'quando quer resposta' }
  ];

  type Turn = { id: number; message: string; result: Reply | null; fonte?: ChatSource };

  let mode = $state<ReplyMode>('consolar');
  let message = $state('');
  let turns = $state<Turn[]>([]);
  let pending = $state(false);
  let nextTurn = 1;

  // The parent keys this component by voice id, so the conversation of that voice is
  // restored once on mount and saved after every answer.
  $effect(() => {
    const stored = loadTurns(voice.id);
    turns = stored;
    nextTurn = stored.reduce((max, turn) => Math.max(max, turn.id), 0) + 1;

    // Ao abrir a conversa, a voz inicial daquele personagem é tocada uma vez — o mesmo
    // clipe gravado do cartão, no gesto do clique que abriu a conversa.
    if (sound && greetedFor !== voice.id) {
      greetedFor = voice.id;
      sound.speakAs(voice.id);
    }
  });

  const canSend = $derived(message.trim().length > 0 && !pending);

  function completed(list: Turn[]): StoredTurn[] {
    return list.flatMap((turn) =>
      turn.result
        ? [{ id: turn.id, message: turn.message, result: turn.result, fonte: turn.fonte }]
        : []
    );
  }

  /**
   * Asks the server for an answer. Anything untrustworthy — non-2xx, bad shape, a citation
   * that is not this voice's — is thrown, and `send` falls back to the local engine.
   */
  async function requestChat(
    target: Voice,
    mensagens: ChatMessage[],
    chosenMode: ReplyMode
  ): Promise<ChatReply> {
    const response = await fetch('/api/vozes/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ voiceId: target.id, mensagens, modo: chosenMode })
    });
    if (!response.ok) throw new Error('chat failed');

    const body = (await response.json()) as Partial<ChatReply>;
    const contexto = typeof body.contexto === 'string' ? body.contexto : '';
    const fonte: ChatSource = body.fonte === 'modelo' ? 'modelo' : 'texto';
    const recusas = Array.isArray(body.recusas)
      ? body.recusas.filter((entry): entry is string => typeof entry === 'string')
      : [];

    if (body.fala === null) {
      if (recusas.length === 0) throw new Error('empty refusal');
      return { fala: null, citacoes: [], contexto, recusas, fonte };
    }

    if (typeof body.fala !== 'string' || body.fala.trim().length === 0) {
      throw new Error('empty answer');
    }

    const citacoes = sanitiseCitations(body.citacoes, target);
    if (citacoes.length === 0) throw new Error('no valid citation');

    return { fala: body.fala.trim(), citacoes, contexto, recusas, fonte };
  }

  async function send(event: SubmitEvent) {
    event.preventDefault();
    const text = message.trim();
    if (!text || pending) return;

    const history: ChatMessage[] = [];
    for (const turn of turns) {
      history.push({ role: 'user', content: turn.message });
      if (turn.result?.fala) history.push({ role: 'assistant', content: turn.result.fala });
    }
    const mensagens: ChatMessage[] = [...history, { role: 'user' as const, content: text }].slice(
      -CHAT_MAX_MESSAGES
    );

    const id = nextTurn++;
    turns = [...turns, { id, message: text, result: null }];
    message = '';
    pending = true;

    let chat: ChatReply | null = null;
    try {
      chat = await requestChat(voice, mensagens, mode);
    } catch {
      chat = null;
    }

    const result: Reply = chat ?? reply(voice, mode, text);
    const fonte: ChatSource = chat?.fonte ?? 'texto';
    turns = turns.map((turn) => (turn.id === id ? { id, message: text, result, fonte } : turn));
    saveTurns(voice.id, completed(turns));
    pending = false;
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

        {#if turn.result}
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
        {:else}
          <p class="loading" role="status">{voice.name} está respondendo…</p>
        {/if}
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

  .loading {
    margin: 0;
    border-left: 2px solid var(--color-line);
    padding-left: 16px;
    color: var(--color-muted);
    font-size: 0.95rem;
    line-height: 1.6;
  }

  @media (max-width: 560px) {
    .modes {
      grid-template-columns: 1fr;
    }
  }
</style>
