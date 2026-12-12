<script lang="ts">
  import '../app.css';
  import { createThemeState, readTheme } from '$shared/theme.svelte';
  import { browser } from '$app/environment';
  import { page } from '$app/state';

  let { children } = $props();

  const storage = browser ? safeStorage() : null;
  const initial = browser
    ? readTheme(
        storage?.getItem('vozes.theme') ?? null,
        window.matchMedia('(prefers-color-scheme: dark)').matches
      )
    : 'light';

  const theme = createThemeState(initial, storage);

  /** Storage can be blocked (private mode, quota, policy). A blocked store is not an error. */
  function safeStorage() {
    try {
      const probe = '__vozes__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return localStorage;
    } catch {
      return null;
    }
  }

  $effect(() => {
    theme.apply();
  });

  const nav = [
    { href: '/', label: 'Hoje' },
    { href: '/historia', label: 'A história' },
    { href: '/vozes', label: 'O coro' },
    { href: '/biblioteca', label: 'Biblioteca' },
    { href: '/perguntas', label: 'Perguntas' },
    { href: '/ajustes', label: 'Ajustes' }
  ];
</script>

<div class="shell">
  <aside class="rail" aria-label="Navegação principal">
    <a class="brand" href="/">
      <span class="brand-mark" aria-hidden="true">✦</span>
      <span class="brand-name">VOZES</span>
    </a>

    <nav>
      <ul>
        {#each nav as item (item.href)}
          <li>
            <a
              href={item.href}
              class:current={page.url.pathname === item.href}
              aria-current={page.url.pathname === item.href ? 'page' : undefined}>{item.label}</a
            >
          </li>
        {/each}
      </ul>
    </nav>

    <button
      class="theme"
      type="button"
      onclick={() => theme.toggle()}
      aria-pressed={theme.value === 'dark'}
      aria-label={theme.value === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
    >
      <span aria-hidden="true">{theme.value === 'dark' ? '☀' : '☾'}</span>
      <span class="theme-label">{theme.value === 'dark' ? 'Claro' : 'Escuro'}</span>
    </button>
  </aside>

  <main id="main">{@render children()}</main>
</div>

<style>
  .shell {
    display: grid;
    grid-template-columns: 248px 1fr;
    min-height: 100vh;
  }

  .rail {
    display: flex;
    flex-direction: column;
    gap: 28px;
    padding: 26px 20px;
    background: linear-gradient(180deg, var(--color-parchment-deep), var(--color-parchment));
    border-right: 1px solid var(--color-line);
    position: sticky;
    top: 0;
    height: 100vh;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: var(--color-ink);
  }
  .brand-mark {
    color: var(--color-gold);
    font-size: 1.1rem;
  }
  .brand-name {
    font-family: var(--font-serif);
    font-size: 1.05rem;
    letter-spacing: 0.28em;
  }

  nav ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }
  nav a {
    display: block;
    padding: 9px 12px;
    border-radius: 8px;
    color: var(--color-ink-soft);
    text-decoration: none;
    font-size: 0.9rem;
  }
  nav a:hover {
    background: color-mix(in oklab, var(--color-gold) 8%, transparent);
  }
  nav a.current {
    background: color-mix(in oklab, var(--color-gold) 14%, transparent);
    color: var(--color-ink);
    font-weight: 600;
  }

  .theme {
    margin-top: auto;
    display: flex;
    align-items: center;
    gap: 9px;
    min-height: 44px;
    padding: 10px 12px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink-soft);
    cursor: pointer;
    font-size: 0.85rem;
  }
  .theme:hover {
    border-color: var(--color-gold);
  }

  main {
    padding: 44px clamp(20px, 5vw, 72px) 72px;
    max-width: 1080px;
  }

  @media (max-width: 860px) {
    .shell {
      grid-template-columns: 1fr;
    }
    .rail {
      position: static;
      height: auto;
      flex-direction: row;
      align-items: center;
      gap: 16px;
      padding: 12px 16px;
      overflow-x: auto;
      border-right: 0;
      border-bottom: 1px solid var(--color-line);
    }
    nav ul {
      display: flex;
      gap: 2px;
    }
    nav a {
      white-space: nowrap;
    }
    .theme {
      margin-top: 0;
      margin-left: auto;
    }
    .theme-label {
      display: none;
    }
    main {
      padding: 26px 18px 56px;
    }
  }
</style>
