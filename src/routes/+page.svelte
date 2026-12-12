<script lang="ts">
  import { todayVerse } from '$features/hoje/today';
  import { VOICES } from '$features/vozes/domain/voices';
  import { EMPTY_STATE, LEVELS, STATE_KEY, type PathState } from '$features/caminho/domain/path';
  import { useSound } from '$shared/audio/context';
  import { profileFor } from '$shared/audio/voice-profile';

  const sound = useSound();

  const verse = todayVerse(new Date());

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  })();

  const dateLabel = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(new Date());

  /** Same day, same voice: the index follows the day of the year. */
  const dayOfYear = Math.floor(
    (Date.now() - Date.UTC(new Date().getFullYear(), 0, 0)) / 86_400_000
  );
  const voice = VOICES[dayOfYear % VOICES.length];
  const fragment = voice.fragments[0];

  function loadPath(): PathState {
    if (typeof localStorage === 'undefined') return EMPTY_STATE;
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return EMPTY_STATE;
      const parsed = JSON.parse(raw) as Partial<PathState>;
      return {
        day: Number(parsed.day ?? 0),
        returns: Number(parsed.returns ?? 0),
        lastDate: typeof parsed.lastDate === 'string' ? parsed.lastDate : null
      };
    } catch {
      return EMPTY_STATE;
    }
  }

  const path = $state<PathState>(loadPath());

  const level = $derived(
    path.day >= LEVELS.exigente.threshold
      ? LEVELS.exigente
      : path.day >= LEVELS.firme.threshold
        ? LEVELS.firme
        : LEVELS.gentil
  );

  const progress = $derived(Math.min(100, Math.round((path.day / 40) * 100)));

  const actions = [
    { label: 'Ler', detail: '3 min', href: '/historia', icon: 'book' },
    { label: 'Orar', detail: '5 min', href: '/orar', icon: 'spark' },
    { label: 'Memorizar', detail: '2 min', href: '/memorizar', icon: 'memory' }
  ] as const;
</script>

<svelte:head>
  <title>VOZES — hoje</title>
  <meta
    name="description"
    content="Um versículo, um caminho. Leitura bíblica sem pressa e sem culpa."
  />
</svelte:head>

<header class="head rise">
  <svg class="crest" viewBox="0 0 160 28" aria-hidden="true">
    <path d="M4 14h44" />
    <path d="M156 14h-44" />
    <path d="M80 4c4 6 9 8 13 10-4 2-9 4-13 10-4-6-9-8-13-10 4-2 9-4 13-10z" />
    <circle cx="58" cy="14" r="1.6" />
    <circle cx="102" cy="14" r="1.6" />
  </svg>
  <p class="welcome">{greeting}</p>
  <p class="date">{dateLabel}</p>
  <h1>Hoje</h1>
  <p class="lede">{verse.greeting}</p>
</header>

<section class="hero rise" aria-labelledby="verso-title">
  <p class="rule" aria-hidden="true"></p>
  <p class="verse-ref" id="verso-title">{verse.reference}</p>
  <blockquote class="scripture">
    <span class="mark" aria-hidden="true">“</span>{verse.text}<span class="mark" aria-hidden="true"
      >”</span
    >
  </blockquote>
  <p class="rule" aria-hidden="true"></p>
  <p class="context">{verse.context}</p>
</section>

<p class="ornament" aria-hidden="true">✦</p>

<section class="voice rise" aria-labelledby="voz-title">
  <h2 class="section-title" id="voz-title">Hoje quem fala</h2>
  <div class="voice-card">
    <div class="voice-who">
      <span class="voice-name">{voice.name}</span>
      <span class="voice-era">{voice.era}</span>
    </div>
    <p class="voice-line">“{fragment.text}”</p>
    <p class="voice-ref">{fragment.reference}</p>
  </div>
  <div class="voice-actions">
    <button
      type="button"
      class="listen"
      onclick={() =>
        sound?.speak({
          text: `${profileFor(voice.id).greet} ${fragment.text}`,
          voiceId: voice.id
        })}
    >
      <span aria-hidden="true">▶</span> Ouvir {voice.name}
    </button>
    <a class="more" href="/vozes">Conversar com {voice.name} →</a>
  </div>
</section>

<section class="path" aria-labelledby="caminho-title">
  <h2 class="section-title" id="caminho-title">Caminho</h2>
  <p class="path-lead">
    {#if path.day === 0}
      Ainda não começou. Um passo por dia, sem cobrança — e faltar não zera nada.
    {:else}
      Dia {path.day} de 40 · nível {level.label}{path.returns > 0
        ? ` · ${path.returns} ${path.returns === 1 ? 'retorno' : 'retornos'}`
        : ''}
    {/if}
  </p>
  <!-- The bar is drawn even at zero: a shape says "this is a journey", a sentence does not. -->
  <div
    class="bar"
    role="progressbar"
    aria-valuenow={progress}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-label="Progresso do caminho, {progress} por cento"
  >
    <span style:width="{progress}%"></span>
  </div>
  <a class="cta" href="/caminho">{path.day === 0 ? 'Começar o caminho' : 'Continuar'} →</a>
</section>

<section aria-labelledby="acoes">
  <h2 class="section-title" id="acoes">Começar</h2>
  <ul class="actions">
    {#each actions as action (action.label)}
      <li>
        <a href={action.href}>
          <svg viewBox="0 0 24 24" aria-hidden="true" class="icon">
            {#if action.icon === 'book'}
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
              <path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5z" />
            {:else if action.icon === 'spark'}
              <path
                d="M12 3v4M12 17v4M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M17 7l1.5-1.5M5.5 18.5 7 17"
              />
              <circle cx="12" cy="12" r="3.2" />
            {:else}
              <path
                d="M12 4c-2.2-1.4-4.6-2-7-2v15c2.4 0 4.8.6 7 2 2.2-1.4 4.6-2 7-2V2c-2.4 0-4.8.6-7 2z"
              />
              <path d="M12 4v15" />
            {/if}
          </svg>
          <span class="action-label">{action.label}</span>
          <span class="action-detail">{action.detail}</span>
        </a>
      </li>
    {/each}
  </ul>
</section>

<p class="footnote">
  Sem conta. Sem anúncio. Sem rastreamento. Seus dados ficam no seu aparelho até você decidir
  guardá-los.
</p>

<style>
  .head {
    margin-bottom: 40px;
  }
  .crest {
    width: 160px;
    height: 28px;
    margin: 0 0 14px;
    fill: none;
    stroke: color-mix(in oklab, var(--color-gold) 75%, transparent);
    stroke-width: 1.2;
    stroke-linecap: round;
  }
  .crest circle {
    fill: color-mix(in oklab, var(--color-gold) 75%, transparent);
    stroke: none;
  }
  .welcome {
    margin: 0 0 4px;
    font-family: var(--font-serif);
    font-style: italic;
    font-size: 1.15rem;
    color: color-mix(in oklab, var(--color-gold) 85%, var(--color-ink));
  }
  .date {
    margin: 0 0 10px;
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(2.1rem, 4.4vw, 3.1rem);
    font-weight: 500;
    letter-spacing: -0.01em;
    margin: 0 0 12px;
    line-height: 1.05;
  }
  .lede {
    color: var(--color-ink-soft);
    font-size: 1.06rem;
    line-height: 1.65;
    max-width: 56ch;
    margin: 0;
  }

  /* the verse is the hero, not a card among others */
  .hero {
    position: relative;
    text-align: center;
    padding: 8px 0 40px;
  }
  /* a parchment wash behind the verse: the page stops being a flat sheet */
  .hero::before {
    content: '';
    position: absolute;
    inset: -18px 0 -6px;
    background: radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in oklab, var(--color-gold) 9%, transparent),
      transparent 70%
    );
    border-radius: 24px;
    pointer-events: none;
    z-index: -1;
  }
  .rule {
    height: 1px;
    max-width: 220px;
    margin: 0 auto;
    background: linear-gradient(90deg, transparent, var(--color-line), transparent);
  }
  .hero .verse-ref {
    margin: 22px 0 18px;
  }
  .scripture {
    font-family: var(--font-serif);
    font-size: clamp(1.6rem, 3.2vw, 2.5rem);
    line-height: 1.4;
    letter-spacing: -0.005em;
    margin: 0 auto;
    max-width: 22ch;
    text-wrap: balance;
  }
  .mark {
    color: color-mix(in oklab, var(--color-gold) 55%, transparent);
    font-size: 1.2em;
    line-height: 0;
  }
  .context {
    margin: 22px auto 0;
    color: var(--color-ink-soft);
    font-size: 0.95rem;
    line-height: 1.7;
    max-width: 52ch;
    text-align: left;
  }

  .section-title {
    font-size: 0.66rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--color-muted);
    margin: 0 0 14px;
    font-weight: 700;
  }
  section + section {
    padding-top: 30px;
    margin-top: 30px;
  }

  .voice-card {
    background: linear-gradient(
      180deg,
      color-mix(in oklab, var(--color-gold) 5%, var(--color-card)),
      var(--color-card)
    );
    border: 1px solid color-mix(in oklab, var(--color-gold) 26%, var(--color-line));
    border-left: 3px solid var(--color-gold);
    border-radius: 0 14px 14px 0;
    padding: 22px 26px;
    box-shadow: 0 18px 40px -30px color-mix(in oklab, var(--color-ink) 60%, transparent);
  }
  .voice-who {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }
  .voice-name {
    font-family: var(--font-serif);
    font-size: 1.15rem;
  }
  .voice-era {
    font-size: 0.62rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .voice-line {
    font-family: var(--font-serif);
    font-size: 1.12rem;
    line-height: 1.6;
    margin: 10px 0 6px;
    max-width: 52ch;
  }
  .voice-ref {
    margin: 0;
    font-size: 0.7rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  .voice-actions {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
  }
  .listen {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    margin-top: 12px;
    padding: 0 16px;
    border: 1px solid var(--color-gold);
    border-radius: 10px;
    background: transparent;
    color: var(--color-gold);
    font-size: 0.86rem;
    cursor: pointer;
  }
  .listen:hover {
    background: color-mix(in oklab, var(--color-gold) 10%, transparent);
  }

  .more {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: 12px;
    color: var(--color-gold);
    text-decoration: none;
    font-size: 0.88rem;
  }
  .more:hover {
    text-decoration: underline;
  }

  .path-lead {
    margin: 0 0 12px;
    color: var(--color-ink-soft);
    font-size: 0.95rem;
    line-height: 1.6;
  }
  .cta {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: 16px;
    padding: 0 18px;
    border: 1px solid var(--color-gold);
    border-radius: 10px;
    color: var(--color-gold);
    text-decoration: none;
    font-size: 0.9rem;
  }
  .cta:hover {
    background: color-mix(in oklab, var(--color-gold) 10%, transparent);
  }
  .bar {
    height: 6px;
    max-width: 340px;
    border-radius: 999px;
    background: color-mix(in oklab, var(--color-gold) 16%, transparent);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--color-gold);
    border-radius: 999px;
    transition: width 320ms ease-out;
  }

  .actions {
    list-style: none;
    margin: 0 0 44px;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
  .actions a {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 104px;
    justify-content: center;
    padding: 18px 20px;
    border: 1px solid var(--color-line);
    border-radius: 12px;
    background: var(--color-card);
    box-shadow: 0 14px 30px -26px color-mix(in oklab, var(--color-ink) 55%, transparent);
    text-decoration: none;
    color: var(--color-ink);
    transition:
      border-color 160ms ease-out,
      transform 160ms ease-out;
  }
  .actions a:hover {
    border-color: var(--color-gold);
    transform: translateY(-1px);
  }
  .icon {
    width: 22px;
    height: 22px;
    margin-bottom: 4px;
    fill: none;
    stroke: var(--color-gold);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .action-label {
    font-family: var(--font-serif);
    font-size: 1.15rem;
  }
  .action-detail {
    font-size: 0.78rem;
    color: var(--color-muted);
  }

  .footnote {
    color: var(--color-muted);
    font-size: 0.8rem;
    line-height: 1.6;
    max-width: 62ch;
  }

  @media (max-width: 720px) {
    .actions {
      grid-template-columns: 1fr;
    }
    .actions a {
      min-height: 84px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .actions a,
    .bar span {
      transition: none;
    }
  }
</style>
