<script lang="ts">
  import { onMount } from 'svelte';
  import {
    collections,
    verses,
    versesOf,
    type CollectionId,
    type Verse
  } from '$features/memorizar/domain/verses';
  import {
    dayKey,
    isDue,
    loadProgress,
    newCard,
    nextReview,
    saveProgress,
    type Card,
    type Progress,
    type ProgressStorage,
    type ReviewResult,
    type Stage
  } from '$features/memorizar/domain/stages';
  import StageCard from '$features/memorizar/ui/StageCard.svelte';

  const STORAGE_PROBE = '__vozes__';

  let storage: ProgressStorage | null = null;
  let progress = $state<Progress>({});
  let collectionId = $state<CollectionId>(collections[0].id);
  let verseId = $state<string | null>(null);
  let revealed = $state(false);

  const today = new Date();
  const list = $derived(versesOf(collectionId));
  const verse = $derived<Verse>(list.find((candidate) => candidate.id === verseId) ?? list[0]);
  const collection = $derived(
    collections.find((candidate) => candidate.id === collectionId) ?? collections[0]
  );
  const card = $derived<Card>(progress[verse.id] ?? newCard(verse.id, today));

  onMount(() => {
    storage = safeStorage();
    progress = loadProgress(storage);
  });

  /** A blocked store is not an error: the practice works, it just does not persist. */
  function safeStorage(): ProgressStorage | null {
    try {
      localStorage.setItem(STORAGE_PROBE, '1');
      localStorage.removeItem(STORAGE_PROBE);
      return localStorage;
    } catch {
      return null;
    }
  }

  function remember(next: Card) {
    progress = { ...progress, [next.verseId]: next };
    saveProgress(storage, progress);
  }

  function chooseCollection(id: CollectionId) {
    collectionId = id;
    verseId = null;
    revealed = false;
  }

  function chooseVerse(id: string) {
    verseId = id;
    revealed = false;
  }

  function setStage(stage: Stage) {
    if (stage === card.stage) return;
    remember({ ...card, stage });
    revealed = false;
  }

  function review(result: ReviewResult) {
    remember(nextReview(card, result, new Date()));
    revealed = false;
  }
</script>

<svelte:head>
  <title>VOZES — Memorizar</title>
  <meta
    name="description"
    content="Quarenta versículos em cinco coleções, quatro estágios de prática e revisão no seu ritmo. Sem ranking e sem pontos."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">Memorizar</p>
  <h1>Memorizar</h1>
  <p class="lede">
    Quarenta versículos em cinco coleções. Quatro estágios, do texto inteiro à recitação. A revisão
    acontece aqui no seu aparelho: nada é comparado com ninguém.
  </p>
</header>

<nav class="collections" aria-label="Coleções">
  {#each collections as item (item.id)}
    <button
      type="button"
      class="collection"
      aria-pressed={collection.id === item.id}
      aria-current={collection.id === item.id ? 'true' : undefined}
      onclick={() => chooseCollection(item.id)}
    >
      <span class="collection-label">{item.label}</span>
      <span class="collection-count">{versesOf(item.id).length} versículos</span>
    </button>
  {/each}
</nav>

<div class="layout">
  <nav class="index" aria-label="Versículos da coleção">
    <p class="index-head">
      {collection.label} <span class="index-total">{list.length} de {verses.length}</span>
    </p>
    <ul>
      {#each list as item (item.id)}
        <li>
          <button
            type="button"
            class="ref"
            class:selected={item.id === verse.id}
            aria-current={item.id === verse.id ? 'true' : undefined}
            onclick={() => chooseVerse(item.id)}
          >
            <span class="ref-label">{item.reference}</span>
            {#if isDue(progress[item.id] ?? newCard(item.id, today), today)}
              <span class="due-dot" aria-hidden="true">•</span>
            {/if}
          </button>
        </li>
      {/each}
    </ul>
  </nav>

  <section class="practice" aria-label="Prática">
    <StageCard
      {verse}
      stage={card.stage}
      {revealed}
      due={card.due}
      dueToday={isDue(card, today)}
      onStage={setStage}
      onReveal={() => (revealed = !revealed)}
      onReview={review}
    />

    <p class="footnote">
      Errar não tira nada de você: o versículo volta para hoje e você recomeça de onde estava. Não
      há sequência a manter, pontos a somar, nem lugar no ranking.
    </p>
  </section>
</div>

<style>
  .head {
    margin-bottom: 26px;
  }
  .head .verse-ref {
    margin: 0;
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

  .collections {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 24px 0 22px;
  }
  .collection {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 44px;
    padding: 9px 15px;
    border: 1px solid var(--color-line);
    border-radius: 999px;
    background: transparent;
    color: var(--color-ink-soft);
    font-family: var(--font-sans);
    text-align: left;
    cursor: pointer;
    transition: border-color 160ms ease-out;
  }
  .collection:hover {
    border-color: var(--color-gold);
  }
  .collection[aria-pressed='true'] {
    border-color: var(--color-gold);
    background: color-mix(in oklab, var(--color-gold) 12%, transparent);
    color: var(--color-ink);
  }
  .collection-label {
    font-size: 0.9rem;
    font-weight: 500;
  }
  .collection-count {
    color: var(--color-muted);
    font-size: 0.7rem;
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 240px) minmax(0, 1fr);
    gap: 26px;
    align-items: start;
  }

  .index-head {
    margin: 0 0 8px;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .index-total {
    letter-spacing: 0.04em;
    text-transform: none;
  }
  .index ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }
  .ref {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 10px 12px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--color-ink-soft);
    font-family: var(--font-sans);
    font-size: 0.85rem;
    text-align: left;
    cursor: pointer;
  }
  .ref:hover {
    background: color-mix(in oklab, var(--color-gold) 8%, transparent);
  }
  .ref.selected {
    background: color-mix(in oklab, var(--color-gold) 14%, transparent);
    color: var(--color-ink);
    font-weight: 600;
  }
  .ref-label {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .due-dot {
    color: var(--color-gold);
    font-size: 0.9rem;
    line-height: 1;
  }

  .practice {
    min-width: 0;
  }

  .footnote {
    margin-top: 22px;
    color: var(--color-muted);
    font-size: 0.8rem;
    line-height: 1.6;
    max-width: 62ch;
  }

  @media (max-width: 900px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
    }
    .index ul {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 6px;
    }
    .ref {
      width: auto;
      white-space: nowrap;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .collection {
      transition: none;
    }
  }
</style>
