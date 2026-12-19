<script lang="ts">
  /**
   * Página de revisão do espírito: fundo liso, nada competindo, `?espirito=<ação>` para congelar
   * numa ação. Existe para olhar (e fotografar) cada gesto do anjinho sem a UI no caminho.
   */
</script>

<svelte:head>
  <title>espírito · revisão</title>
  <meta name="robots" content="noindex" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</svelte:head>

<main class="stage">
  <h1>revisão do espírito</h1>
  <p class="hint">
    revise as ações: <code>?espirito=shoot</code>, <code>?espirito=hearts</code>, …
  </p>
</main>

<style>
  /* página de revisão: sem rail nem nada, só o espírito sobre o papel */
  :global(body) {
    background: #f4ead7;
  }

  /* o rail tem estilo com escopo no layout, e escopo vence seletor simples: força aqui */
  :global(body) :global(.rail),
  :global(body) :global(.skip) {
    display: none !important;
  }

  .stage {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 40px;
  }

  h1 {
    margin: 0 0 6px;
    font-size: 1rem;
    font-weight: 600;
    color: #6b5a3c;
  }

  .hint {
    color: #8a7a5e;
    font-size: 0.8rem;
    letter-spacing: 0.02em;
  }

  code {
    font-family: ui-monospace, monospace;
    color: #a8791b;
  }
</style>
