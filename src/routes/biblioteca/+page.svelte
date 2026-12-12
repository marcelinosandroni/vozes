<script lang="ts">
  import {
    BOOKS,
    bookById,
    groupsBySection,
    totalChapters
  } from '$features/biblioteca/domain/books';
  import type { SeedVerse } from '$features/biblioteca/domain/verses';
  import { search, versesForBook } from '$features/biblioteca/domain/search';
  import BookGrid from '$features/biblioteca/ui/BookGrid.svelte';
  import Crest from '$shared/ui/Crest.svelte';

  let query = $state('');
  let selectedId = $state<string | null>(null);

  const groups = groupsBySection();
  const totals = $derived({
    books: BOOKS.length,
    chapters: formatCount(totalChapters())
  });

  const result = $derived(search(query));
  const searching = $derived(query.trim() !== '');
  const selected = $derived(selectedId === null ? null : (bookById(selectedId) ?? null));
  const selectedVerses = $derived(selected ? versesForBook(selected.id) : []);

  /** Thousand separator without trusting the runtime locale: SSR and browser agree. */
  function formatCount(value: number): string {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function open(bookId: string) {
    selectedId = bookId;
  }
</script>

<svelte:head>
  <title>VOZES — Biblioteca</title>
  <meta
    name="description"
    content="Os 66 livros da Bíblia, seus capítulos, e busca por referência, palavra ou tema."
  />
</svelte:head>

<header class="head rise">
  <Crest />
  <h1>Biblioteca</h1>
  <p class="lede">
    Os 66 livros, na ordem em que se leem. O app mostra o que tem e diz quando não tem — nunca
    inventa versículo.
  </p>
  <p class="totals">{totals.books} livros · {totals.chapters} capítulos</p>
</header>

<!-- The search row is the one control used twice: it stays while the shelf scrolls. -->
<div class="search-bar">
  <form class="search" role="search" onsubmit={(event) => event.preventDefault()}>
    <label for="biblioteca-busca">Referência, palavra ou tema</label>
    <input
      id="biblioteca-busca"
      type="search"
      bind:value={query}
      placeholder="jo 3:16 · pastor · ansiedade"
      autocomplete="off"
      spellcheck="false"
    />
    {#if searching}
      <p class="now">Buscando “{query}” nos {totals.books} livros.</p>
    {:else}
      <p class="hint">
        Três jeitos de achar: a referência (<span class="mono">jo 3:16</span>), uma palavra (<span
          class="mono">pastor</span
        >) ou um tema (<span class="mono">ansiedade</span>).
      </p>
    {/if}
  </form>
</div>

<div aria-live="polite">
  {#if query.trim() !== ''}
    <section class="results" aria-label="Resultados da busca">
      {#if result.mode === 'reference' && result.reference}
        <p class="eyebrow">Referência</p>
        <p class="ref-title">
          {result.reference.book.name}
          {result.reference.chapter}{result.reference.verse === null
            ? ''
            : `:${result.reference.verse}`}
        </p>
        <p class="ref-meta">
          {result.reference.book.section} · {result.reference.book.chapters} capítulos no livro
        </p>
        <button
          type="button"
          class="open"
          onclick={() => {
            if (result.reference) open(result.reference.book.id);
          }}
        >
          Abrir {result.reference.book.name}
        </button>
        {@render verseList(result.verses)}
      {:else if result.mode === 'word'}
        <p class="eyebrow">Palavra</p>
        {#if result.books.length > 0}
          <ul class="book-hits">
            {#each result.books as book (book.id)}
              <li>
                <button type="button" class="hit" onclick={() => open(book.id)}>
                  {book.name} · {book.chapters} cap.
                </button>
              </li>
            {/each}
          </ul>
        {/if}
        {@render verseList(result.verses)}
      {:else if result.mode === 'theme'}
        <p class="eyebrow">Tema</p>
        {@render verseList(result.verses)}
      {:else}
        <p class="eyebrow">Nada encontrado</p>
        <p class="ref-meta">
          Tente uma referência (<span class="mono">jo 3:16</span>), uma palavra (<span class="mono"
            >pastor</span
          >) ou um tema (<span class="mono">ansiedade</span>).
        </p>
        <p class="honest">
          Nada é inventado para preencher a tela. O app procura o que você digitou e, quando não
          acha, diz que não achou.
        </p>
      {/if}
    </section>
  {/if}
</div>

{#if selected}
  <section class="detail" aria-labelledby="livro-aberto">
    <p class="eyebrow">{selected.section}</p>
    <h2 id="livro-aberto">{selected.name}</h2>
    <p class="ref-meta">
      {selected.chapters} capítulos ·
      {selected.testament === 'old' ? 'Antigo Testamento' : 'Novo Testamento'}
    </p>

    {#if selectedVerses.length > 0}
      {@render verseList(selectedVerses)}
    {:else}
      <p class="ref-meta">Nenhum versículo deste livro está disponível neste app.</p>
    {/if}

    <p class="honest">
      Este app não traz o texto completo deste livro — mostra o que tem e diz quando não tem.
    </p>
    <button
      type="button"
      class="open"
      onclick={() => {
        selectedId = null;
      }}>Fechar</button
    >
  </section>
{/if}

<p class="ornament" aria-hidden="true">✦</p>

<BookGrid {groups} {selectedId} onselect={open} />

{#snippet verseList(verses: readonly SeedVerse[])}
  {#if verses.length > 0}
    <ul class="verses">
      {#each verses as verse (verse.reference)}
        <li>
          <p class="verse-ref">{verse.reference}</p>
          <blockquote class="scripture">{verse.text}</blockquote>
          <ul class="themes" aria-label="Temas">
            {#each verse.themes as theme (theme)}
              <li>{theme}</li>
            {/each}
          </ul>
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}

<style>
  .head {
    margin-bottom: 28px;
  }
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(1.9rem, 3.6vw, 2.6rem);
    font-weight: 500;
    margin: 0 0 10px;
  }
  .lede {
    color: var(--color-ink-soft);
    font-size: 1rem;
    line-height: 1.6;
    max-width: 58ch;
    margin: 0;
  }
  .totals {
    margin: 12px 0 0;
    color: var(--color-muted);
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  /* Sticky under the layout header: the field is used twice, and must not scroll away. */
  .search-bar {
    position: sticky;
    top: 0;
    z-index: 6;
    margin: 0 0 22px;
    padding: 12px 0 10px;
    background: var(--color-parchment);
    border-bottom: 1px solid var(--color-line);
  }
  .search {
    max-width: 560px;
  }
  label {
    display: block;
    margin-bottom: 7px;
    color: var(--color-muted);
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  input {
    box-sizing: border-box;
    width: 100%;
    min-height: 44px;
    padding: 10px 14px;
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink);
    font-family: inherit;
    font-size: 1rem;
  }
  input:hover {
    border-color: var(--color-gold);
  }
  .hint {
    margin: 8px 0 0;
    color: var(--color-muted);
    font-size: 0.8rem;
    line-height: 1.5;
  }
  .now {
    margin: 8px 0 0;
    color: var(--color-gold);
    font-size: 0.8rem;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  .mono {
    font-family: ui-monospace, 'SF Mono', Menlo, monospace;
    font-size: 0.9em;
  }

  .results,
  .detail {
    margin-bottom: 28px;
    padding: 20px clamp(16px, 3vw, 26px);
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
  }
  .detail {
    border-color: var(--color-gold);
  }

  .eyebrow {
    margin: 0 0 6px;
    color: var(--color-muted);
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  .ref-title {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.375rem;
  }
  .ref-meta {
    margin: 4px 0 0;
    color: var(--color-ink-soft);
    font-size: 0.875rem;
    line-height: 1.5;
  }

  h2 {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.6rem;
    font-weight: 500;
  }

  .open {
    margin-top: 14px;
    min-height: 44px;
    padding: 10px 16px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink);
    cursor: pointer;
    font-family: inherit;
    font-size: 0.9rem;
  }
  .open:hover {
    border-color: var(--color-gold);
  }

  .book-hits {
    list-style: none;
    margin: 10px 0 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .hit {
    min-height: 44px;
    padding: 8px 14px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink);
    cursor: pointer;
    font-family: inherit;
    font-size: 0.9rem;
  }
  .hit:hover {
    border-color: var(--color-gold);
  }

  .verses {
    list-style: none;
    margin: 16px 0 0;
    padding: 0;
    display: grid;
    gap: 18px;
  }
  blockquote {
    margin: 6px 0 0;
  }
  .themes {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 10px 0 0;
    padding: 0;
  }
  .themes li {
    padding: 2px 8px;
    border: 1px solid var(--color-line);
    border-radius: 999px;
    color: var(--color-muted);
    font-size: 0.6875rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .honest {
    margin: 18px 0 0;
    padding-top: 14px;
    border-top: 1px solid var(--color-line);
    color: var(--color-ink-soft);
    font-size: 0.85rem;
    line-height: 1.55;
  }

  .ornament {
    margin: 0 0 18px;
  }

  @media (max-width: 420px) {
    .ref-title {
      font-size: 1.2rem;
    }
  }
</style>
