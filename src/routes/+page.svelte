<script lang="ts">
  import { todayVerse } from '$features/hoje/today';

  const verse = todayVerse(new Date());
  const actions = [
    { label: 'Ler', detail: '3 min', href: '/historia' },
    { label: 'Orar', detail: '5 min', href: '/orar' },
    { label: 'Memorizar', detail: '2 min', href: '/memorizar' }
  ];
</script>

<svelte:head>
  <title>VOZES — hoje</title>
  <meta
    name="description"
    content="Um versículo, um caminho. Leitura bíblica sem pressa e sem culpa."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">{verse.era}</p>
  <h1>Hoje</h1>
  <p class="lede">{verse.greeting}</p>
</header>

<article class="card" aria-labelledby="verso-title">
  <h2 id="verso-title" class="verse-ref">{verse.reference}</h2>
  <blockquote class="scripture">{verse.text}</blockquote>
  <p class="context">{verse.context}</p>
</article>

<section aria-labelledby="acoes">
  <h2 id="acoes" class="section-title">Começar</h2>
  <ul class="actions">
    {#each actions as action (action.label)}
      <li>
        <a href={action.href}>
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
    margin-bottom: 34px;
  }
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(2rem, 4vw, 2.9rem);
    font-weight: 500;
    margin: 6px 0 10px;
  }
  .lede {
    color: var(--color-ink-soft);
    font-size: 1.02rem;
    line-height: 1.6;
    max-width: 56ch;
    margin: 0;
  }

  .card {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(22px, 3vw, 38px);
    margin-bottom: 40px;
  }
  .card h2 {
    margin: 0 0 14px;
  }
  blockquote {
    margin: 0;
  }
  .context {
    margin: 18px 0 0;
    color: var(--color-ink-soft);
    font-size: 0.94rem;
    line-height: 1.6;
    max-width: 62ch;
  }

  .section-title {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
    margin: 0 0 14px;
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
    gap: 4px;
    min-height: 88px;
    justify-content: center;
    padding: 16px 18px;
    border: 1px solid var(--color-line);
    border-radius: 12px;
    background: var(--color-card);
    text-decoration: none;
    color: var(--color-ink);
  }
  .actions a:hover {
    border-color: var(--color-gold);
  }
  .action-label {
    font-family: var(--font-serif);
    font-size: 1.1rem;
  }
  .action-detail {
    font-size: 0.8rem;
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
  }
</style>
