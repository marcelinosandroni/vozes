<svelte:head>
  <title>VOZES — Biblioteca</title>
</svelte:head>

<header>
  <h1>Biblioteca</h1>
  <p class="lede">
    66 livros. O app mostra o que tem e diz quando não tem — nunca inventa versículo.
  </p>
</header>

<p class="soon">Esta tela entra na próxima entrega desta fase.</p>

<style>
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
  .soon {
    margin-top: 32px;
    color: var(--color-muted);
    font-size: 0.9rem;
  }
</style>
