<script lang="ts">
  import { tick } from 'svelte';
  import {
    QUESTIONS,
    TRADITIONS,
    findQuestion,
    isCrisis,
    questionsOfTheme,
    searchQuestions,
    themeCounts,
    type ThemeKey
  } from '$features/perguntas/domain/questions';
  import QuestionCard from '$features/perguntas/ui/QuestionCard.svelte';
  import ThemeBar from '$features/perguntas/ui/ThemeBar.svelte';
  import TraditionColumn from '$features/perguntas/ui/TraditionColumn.svelte';
  import Crest from '$shared/ui/Crest.svelte';

  let query = $state('');
  let theme = $state<ThemeKey | null>(null);
  let selectedId = $state<string | null>(null);
  let heading: HTMLElement | undefined = $state();
  let list: HTMLElement | undefined = $state();

  const counting = themeCounts();
  const searching = $derived(query.trim() !== '');

  /**
   * Two ways in, never mixed: a search looks at all sixty questions and ignores the theme,
   * a theme narrows the list and ignores the search. The bar says which one is in charge.
   */
  const visible = $derived(
    searching ? searchQuestions(query) : theme ? questionsOfTheme(theme) : QUESTIONS
  );

  const selected = $derived(selectedId ? findQuestion(selectedId) : undefined);

  /** Choosing a theme ends a search, so what the reader sees is what the filter promised. */
  function pickTheme(next: ThemeKey | null) {
    theme = next;
    if (next) query = '';
  }

  async function open(id: string) {
    selectedId = id;
    await tick();
    heading?.focus();
  }

  async function close() {
    const last = selectedId;
    selectedId = null;
    await tick();
    list?.querySelector<HTMLElement>(`[data-question-id="${last}"]`)?.focus();
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && selectedId) {
      event.preventDefault();
      void close();
    }
  }
</script>

<svelte:head>
  <title>VOZES — perguntas</title>
  <meta
    name="description"
    content="Perguntas honestas respondidas por três tradições cristãs, lado a lado, com o mesmo peso."
  />
</svelte:head>

<svelte:window {onkeydown} />

<header class="head rise">
  <Crest />
  <p class="verse-ref">Perguntas honestas</p>
  <h1>Perguntas</h1>
  <p class="lede">
    Sessenta perguntas que as pessoas realmente fazem. Três tradições respondem lado a lado, com o
    mesmo peso. O VOZES não escolhe vencedor e não diz que uma está certa.
  </p>
</header>

{#if selected}
  <article class="detail" aria-labelledby="pergunta-titulo">
    <button class="back" type="button" onclick={close}>← Todas as perguntas</button>

    <h2 id="pergunta-titulo" tabindex="-1" bind:this={heading}>{selected.question}</h2>

    {#if isCrisis(selected)}
      <aside class="crisis" aria-labelledby="crise-titulo">
        <h3 id="crise-titulo">Se você está em perigo agora, fale com alguém antes de continuar</h3>
        <p>
          Nenhuma leitura teológica substitui socorro. Ligue agora — a ligação é gratuita e
          sigilosa.
        </p>
        <ul>
          <li><a href="tel:188">CVV — 188, 24 horas</a></li>
          <li><a href="tel:192">SAMU — 192</a></li>
          <li><a href="tel:100">Disque Direitos Humanos — 100</a></li>
        </ul>
        <p class="crisis-note">
          Se houver risco imediato, procure o pronto-socorro mais próximo ou peça a alguém para
          ficar com você.
        </p>
      </aside>
    {/if}

    <div class="columns" data-testid="tradicoes">
      {#each TRADITIONS as tradition (tradition.key)}
        <TraditionColumn label={tradition.label} text={selected[tradition.key]} />
      {/each}
    </div>

    <p class="divergence">
      Aqui as tradições divergem. As três leituras estão no mesmo nível: nenhuma é apresentada como
      correta, e o VOZES não declara vencedor.
    </p>

    <section class="unanswered" aria-labelledby="aberto-titulo">
      <h3 id="aberto-titulo">O que nenhuma das três responde</h3>
      <p>{selected.unanswered}</p>
    </section>

    <section class="refs" aria-labelledby="refs-titulo">
      <h3 id="refs-titulo">Referências usadas</h3>
      <ul>
        {#each selected.references as reference (reference)}
          <li>{reference}</li>
        {/each}
      </ul>
      <p class="refs-note">
        Citadas por pelo menos uma das três tradições. Confira na fonte; sem citação, a resposta
        seria "não sei".
      </p>
    </section>
  </article>
{:else}
  <form class="search" role="search" onsubmit={(event) => event.preventDefault()}>
    <label for="busca">Buscar pergunta</label>
    <input
      id="busca"
      type="search"
      bind:value={query}
      placeholder="sofrimento, dinheiro, dúvida…"
      autocomplete="off"
    />
  </form>

  <p class="ornament" aria-hidden="true">✦</p>

  <ThemeBar
    themes={counting}
    value={theme}
    total={QUESTIONS.length}
    {searching}
    onselect={pickTheme}
  />

  <p class="count" aria-live="polite">
    {visible.length}
    de
    {QUESTIONS.length}
    perguntas
  </p>

  {#if visible.length === 0}
    {#if searching}
      <p class="empty">Nada encontrado para “{query}”. Tente outra palavra.</p>
    {:else}
      <p class="empty">Nenhuma pergunta neste tema. Escolha outro.</p>
    {/if}
  {:else}
    <ul class="list" bind:this={list}>
      {#each visible as question (question.id)}
        <li>
          <QuestionCard {question} onopen={open} />
        </li>
      {/each}
    </ul>
  {/if}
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

  .search {
    display: grid;
    gap: 8px;
    margin-bottom: 14px;
  }
  .search label {
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .search input {
    width: 100%;
    min-height: 44px;
    padding: 10px 14px;
    font-family: var(--font-sans);
    font-size: 1rem;
    color: var(--color-ink);
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: 10px;
  }

  .count {
    margin: 0 0 18px;
    font-size: 0.8rem;
    color: var(--color-muted);
  }

  .ornament {
    margin: 2px 0 10px;
  }

  .empty {
    color: var(--color-ink-soft);
    font-size: 0.95rem;
  }

  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }

  .detail {
    display: grid;
    gap: 26px;
  }

  .back {
    justify-self: start;
    min-height: 44px;
    padding: 10px 16px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink-soft);
    font-family: var(--font-sans);
    font-size: 0.85rem;
    cursor: pointer;
  }
  .back:hover {
    border-color: var(--color-gold);
  }

  h2 {
    font-family: var(--font-serif);
    font-size: clamp(1.45rem, 2.8vw, 2rem);
    font-weight: 500;
    line-height: 1.3;
    margin: 0;
    max-width: 34ch;
  }

  .crisis {
    background: color-mix(in oklab, var(--color-ox) 6%, var(--color-card));
    border: 1px solid var(--color-ox);
    border-radius: var(--radius-card);
    padding: clamp(18px, 2.4vw, 26px);
  }
  .crisis h3 {
    margin: 0 0 10px;
    font-size: 1rem;
    font-weight: 600;
    color: var(--color-ox);
  }
  .crisis p {
    margin: 0 0 12px;
    color: var(--color-ink-soft);
    font-size: 0.95rem;
    line-height: 1.6;
    max-width: 60ch;
  }
  .crisis ul {
    list-style: none;
    margin: 0 0 12px;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .crisis a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 10px 16px;
    border: 1px solid var(--color-ox);
    border-radius: 10px;
    color: var(--color-ink);
    font-weight: 600;
    text-decoration: none;
  }
  .crisis a:hover {
    background: color-mix(in oklab, var(--color-ox) 12%, transparent);
  }
  .crisis .crisis-note {
    margin: 0;
    font-size: 0.85rem;
    color: var(--color-muted);
  }

  .columns {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
    align-items: stretch;
  }

  .divergence {
    margin: 0;
    padding: 14px 18px;
    border-left: 3px solid var(--color-gold);
    background: color-mix(in oklab, var(--color-gold) 6%, transparent);
    border-radius: 0 10px 10px 0;
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--color-ink-soft);
  }

  .unanswered,
  .refs {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(18px, 2.4vw, 26px);
  }
  .unanswered h3,
  .refs h3 {
    margin: 0 0 10px;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .unanswered p {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.65;
    color: var(--color-ink-soft);
    max-width: 68ch;
  }

  .refs ul {
    margin: 0 0 10px;
    padding-left: 18px;
    display: grid;
    gap: 6px;
    font-size: 0.9rem;
    color: var(--color-ink-soft);
  }
  .refs-note {
    margin: 0;
    font-size: 0.8rem;
    color: var(--color-muted);
    max-width: 62ch;
    line-height: 1.55;
  }

  @media (max-width: 900px) {
    .columns {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 860px) {
    h2 {
      max-width: 100%;
    }
  }
</style>
