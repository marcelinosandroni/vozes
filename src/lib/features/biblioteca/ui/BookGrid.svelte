<script lang="ts">
  import type { Section, SectionGroup } from '$features/biblioteca/domain/books';
  import { normalise } from '$features/biblioteca/domain/search';

  type Props = {
    groups: readonly SectionGroup[];
    selectedId: string | null;
    onselect: (bookId: string) => void;
  };

  let { groups, selectedId, onselect }: Props = $props();

  const anchor = (section: Section) => `section-${normalise(section).replace(/[^a-z0-9]+/g, '-')}`;
</script>

<div class="grid">
  {#each groups as group (group.section)}
    <section class="section" aria-labelledby={anchor(group.section)}>
      <header class="section-head">
        <h2 id={anchor(group.section)}>{group.section}</h2>
        <p class="section-meta">
          {group.books.length}
          {group.books.length === 1 ? 'livro' : 'livros'} · {group.chapters} cap.
        </p>
      </header>

      <ul class="books">
        {#each group.books as book (book.id)}
          <li>
            <button
              type="button"
              class="book"
              class:current={selectedId === book.id}
              data-book={book.id}
              aria-pressed={selectedId === book.id}
              onclick={() => onselect(book.id)}
            >
              <span class="book-name">{book.name}</span>
              <span class="book-meta">{book.chapters} cap.</span>
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>

<style>
  .grid {
    display: grid;
    gap: 34px;
  }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px 12px;
    margin-bottom: 12px;
  }
  h2 {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.05rem;
    font-weight: 600;
  }
  .section-meta {
    margin: 0;
    color: var(--color-muted);
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .books {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 156px), 1fr));
    gap: 8px;
  }

  .book {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    min-height: 44px;
    padding: 10px 12px;
    text-align: left;
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink);
    cursor: pointer;
    font-size: 0.9rem;
    box-shadow: 0 14px 30px -26px color-mix(in oklab, var(--color-ink) 55%, transparent);
  }
  .book:hover {
    border-color: var(--color-gold);
  }
  .book.current {
    border-color: var(--color-gold);
    background: color-mix(in oklab, var(--color-gold) 12%, var(--color-card));
  }

  .book-name {
    overflow-wrap: anywhere;
  }
  .book-meta {
    color: var(--color-muted);
    font-size: 0.6875rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
</style>
