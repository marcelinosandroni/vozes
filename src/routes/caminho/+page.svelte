<script lang="ts">
  import { onMount } from 'svelte';
  import StationRow from '$features/caminho/ui/StationRow.svelte';
  import {
    EMPTY_STATE,
    LEVEL_ORDER,
    LEVELS,
    SILENCE_LENGTHS,
    STATIONS,
    checkIn,
    dayKey,
    daysBetween,
    parseSilence,
    parseState,
    readSilence,
    readState,
    startSilence,
    statusAfter,
    writeSilence,
    writeState,
    type PathState,
    type PathStorage,
    type Silence,
    type SilenceLength
  } from '$features/caminho/domain/path';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  /** Storage can be blocked (private mode, quota, policy). A blocked store is not an error. */
  function safeStorage(): PathStorage | null {
    try {
      const probe = '__vozes__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return localStorage;
    } catch {
      return null;
    }
  }

  /** The server row is the truth when signed in; the JSON round-trip reuses the parser. */
  function fromServer(payload: Record<string, unknown> | null): {
    path: PathState;
    silence: Silence | null;
  } {
    if (!payload) return { path: EMPTY_STATE, silence: null };
    return {
      path: parseState(JSON.stringify(payload)),
      silence: parseSilence(JSON.stringify(payload.silence ?? null))
    };
  }

  let storage: PathStorage | null = null;
  let path = $state<PathState>(EMPTY_STATE);
  let silence = $state<Silence | null>(null);
  let today = $state(new Date());
  let returnedOn = $state<string | null>(null);
  let gapDays = $state(0);
  let saving = $state(false);
  let saveState = $state<string | null>(null);

  // One read on mount: the server has no storage, so the panel starts at zero.
  onMount(() => {
    storage = safeStorage();
    const loaded = data.signedIn
      ? fromServer(data.progress)
      : { path: readState(storage), silence: readSilence(storage) };
    path = loaded.path;
    silence = loaded.silence;
    today = new Date();
  });

  const status = $derived(
    statusAfter(path, today, {
      silence,
      returned: returnedOn === dayKey(today),
      gap: gapDays
    })
  );

  function doCheckIn() {
    const before = path;
    const gap = before.lastDate === null ? 0 : daysBetween(before.lastDate, dayKey(today));
    const next = checkIn(before, today);
    if (next === before) return;

    path = next;
    gapDays = gap;
    returnedOn = next.returns > before.returns ? dayKey(today) : null;
    keep(next, silence);
  }

  function keepSilence(days: SilenceLength) {
    silence = startSilence(days, today);
    keep(path, silence);
  }

  function endSilence() {
    silence = null;
    keep(path, silence);
  }

  /**
   * Two stores, one truth: signed in, the row is the account; signed out, it is this
   * browser. Writing both would leave a deleted account still walking on the old device.
   */
  function keep(next: PathState, nextSilence: Silence | null) {
    if (!data.signedIn) {
      writeState(storage, next);
      writeSilence(storage, nextSilence);
      return;
    }

    void persist(next, nextSilence);
  }

  async function persist(next: PathState, nextSilence: Silence | null) {
    saving = true;
    saveState = null;

    const body = new FormData();
    body.set('day', String(next.day));
    body.set('returns', String(next.returns));
    body.set('lastDate', next.lastDate ?? '');
    body.set('silenceUntil', nextSilence?.until ?? '');
    body.set('silenceDays', nextSilence ? String(nextSilence.days) : '');

    try {
      const response = await fetch('?/save', {
        method: 'POST',
        body,
        // Ask for the action's JSON instead of a full page render.
        headers: { 'x-sveltekit-action': 'true' }
      });
      saveState = response.ok ? 'Guardado na sua conta.' : 'Não foi possível guardar agora.';
    } catch {
      saveState = 'Não foi possível guardar agora.';
    } finally {
      saving = false;
    }
  }
</script>

<svelte:head>
  <title>VOZES — o caminho</title>
  <meta
    name="description"
    content="Sete estações, três níveis, um check-in por dia. Faltar um dia não reinicia nada."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">Sete estações</p>
  <h1>O caminho</h1>
  <p class="lede">
    Semente, raiz, ramo, folha, flor, fruto, casa. Um check-in por dia. Faltar não zera nada —
    voltar conta.
  </p>
</header>

<section class="card" aria-labelledby="hoje-title">
  <h2 id="hoje-title">Hoje</h2>

  {#if status.showCount}
    <dl class="counts">
      <div>
        <dt>Dia</dt>
        <dd data-testid="day">{status.day}</dd>
      </div>
      <div>
        <dt>Retornos</dt>
        <dd data-testid="returns">{status.returns}</dd>
      </div>
    </dl>
  {:else}
    <p class="silence-badge" data-testid="silence">
      Em silêncio até {status.silenceUntil}. A contagem está guardada, não zerada.
    </p>
  {/if}

  <p class="message-title">{status.message.title}</p>
  <p class="message-detail">{status.message.detail}</p>

  <button
    type="button"
    class="check-in"
    onclick={doCheckIn}
    disabled={status.checkedInToday || saving}
  >
    {status.checkedInToday ? 'Check-in de hoje já está feito' : 'Fazer o check-in de hoje'}
  </button>

  {#if data.signedIn}
    <p class="save-state" data-testid="save-state" aria-live="polite">
      {saving ? 'Guardando…' : (saveState ?? 'Seu progresso está guardado na sua conta.')}
    </p>
  {:else}
    <p class="save-state">
      Guardado neste navegador. <a href="/entrar">Entrar</a> leva o caminho para qualquer aparelho.
    </p>
  {/if}
</section>

<section aria-labelledby="niveis-title">
  <h2 id="niveis-title" class="section-title">Níveis</h2>
  <ul class="levels">
    {#each LEVEL_ORDER as level (level)}
      <li class:on={status.levels.includes(level)}>
        <span class="level-name">{LEVELS[level].label}</span>
        <span class="level-detail">
          {status.levels.includes(level)
            ? LEVELS[level].detail
            : `abre no dia ${LEVELS[level].threshold}`}
        </span>
      </li>
    {/each}
  </ul>
</section>

<section aria-labelledby="estacoes-title">
  <h2 id="estacoes-title" class="section-title">As sete estações</h2>
  <ol class="stations">
    {#each STATIONS as station, index (station.id)}
      <StationRow
        {station}
        position={index + 1}
        total={STATIONS.length}
        state={index < status.stationIndex
          ? 'done'
          : index === status.stationIndex
            ? 'current'
            : 'ahead'}
        level={status.level}
        daysToNext={status.daysToNextStation}
      />
    {/each}
  </ol>
</section>

<section class="card" aria-labelledby="silencio-title">
  <h2 id="silencio-title">Silêncio</h2>
  <p class="silence-note">
    Silêncio não apaga nada. O check-in continua sendo aceito e a contagem volta inteira quando você
    voltar.
  </p>
  <div class="silence-actions">
    {#each SILENCE_LENGTHS as days (days)}
      <button
        type="button"
        onclick={() => keepSilence(days)}
        aria-pressed={silence?.days === days && status.silent}
      >
        {days === 1 ? '1 dia' : `${days} dias`}
      </button>
    {/each}
    {#if status.silent}
      <button type="button" class="leave" onclick={endSilence}>Sair do silêncio</button>
    {/if}
  </div>
</section>

<p class="footnote">Faltar não é dívida. O caminho espera onde você parou.</p>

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
    max-width: 58ch;
    margin: 0;
  }

  .card {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(20px, 3vw, 32px);
    margin-bottom: 38px;
  }
  h2 {
    font-size: 1.02rem;
    font-weight: 600;
    margin: 0 0 14px;
  }

  .counts {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 0 0 18px;
  }
  .counts div {
    flex: 1 1 110px;
    min-width: 0;
    padding: 12px 14px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
  }
  dt {
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  dd {
    margin: 4px 0 0;
    font-size: 1.6rem;
    font-variant-numeric: tabular-nums;
  }

  .silence-badge {
    margin: 0 0 18px;
    padding: 12px 14px;
    border: 1px dashed var(--color-line);
    border-radius: 10px;
    font-size: 0.86rem;
    color: var(--color-ink-soft);
  }

  .message-title {
    margin: 0;
    font-size: 1.02rem;
    font-weight: 600;
    line-height: 1.45;
  }
  .message-detail {
    margin: 6px 0 20px;
    font-size: 0.92rem;
    line-height: 1.6;
    color: var(--color-ink-soft);
    max-width: 58ch;
  }

  button {
    min-height: 44px;
    padding: 10px 18px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink);
    font: inherit;
    font-size: 0.92rem;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    border-color: var(--color-gold);
  }
  button:disabled {
    cursor: default;
    color: var(--color-muted);
  }
  .check-in {
    width: 100%;
  }

  .save-state {
    margin: 10px 0 0;
    font-size: 0.8rem;
    line-height: 1.5;
    color: var(--color-muted);
  }
  .save-state a {
    color: inherit;
  }

  .section-title {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
    margin: 0 0 14px;
  }

  .levels {
    list-style: none;
    margin: 0 0 38px;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px;
  }
  .levels li {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 14px 16px;
    border: 1px solid var(--color-line);
    border-radius: 12px;
    color: var(--color-muted);
  }
  .levels li.on {
    color: var(--color-ink);
    border-color: color-mix(in oklab, var(--color-gold) 45%, var(--color-line));
  }
  .level-name {
    font-size: 0.95rem;
    font-weight: 600;
  }
  .level-detail {
    font-size: 0.8rem;
    line-height: 1.5;
  }

  .stations {
    list-style: none;
    margin: 0 0 38px;
    padding: 0;
    display: grid;
    gap: 10px;
  }

  .silence-note {
    margin: 0 0 16px;
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--color-ink-soft);
    max-width: 58ch;
  }
  .silence-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .silence-actions button[aria-pressed='true'] {
    border-color: var(--color-gold);
    color: var(--color-gold);
  }
  .leave {
    margin-left: auto;
  }

  .footnote {
    color: var(--color-muted);
    font-size: 0.8rem;
    line-height: 1.6;
    max-width: 58ch;
  }

  @media (max-width: 480px) {
    .leave {
      margin-left: 0;
    }
  }
</style>
