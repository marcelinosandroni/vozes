<script lang="ts">
  import { page } from '$app/state';
</script>

<svelte:head>
  <title>VOZES — esta página não abriu</title>
</svelte:head>

<header>
  <p class="verse-ref">Erro {page.status}</p>
  <h1>Esta página não abriu</h1>
  <p class="lede">
    {page.error?.message ?? 'Não foi possível carregar esta tela.'} Nada do que você já leu foi perdido.
  </p>
</header>

<ul class="ways">
  <li><a href="/">Voltar para hoje</a></li>
  <li><a href="/biblioteca">Abrir a biblioteca</a></li>
  <li><a href="/ajuda">Preciso de ajuda agora</a></li>
</ul>

<style>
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
  .ways {
    list-style: none;
    margin: 32px 0 0;
    padding: 0;
    display: grid;
    gap: 10px;
    max-width: 320px;
  }
  .ways a {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 12px 16px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    background: var(--color-card);
    color: var(--color-ink);
    text-decoration: none;
  }
  .ways a:hover {
    border-color: var(--color-gold);
  }
</style>
