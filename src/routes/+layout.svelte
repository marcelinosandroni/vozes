<script lang="ts">
  import '../app.css';
  import { createThemeState, readTheme } from '$shared/theme.svelte';
  import { browser } from '$app/environment';
  import { page } from '$app/state';
  import { onNavigate } from '$app/navigation';
  import { nav } from '$shared/nav';
  import { createSound } from '$shared/audio/sound.svelte';
  import { provideSound } from '$shared/audio/context';
  import SoundToggle from '$shared/ui/SoundToggle.svelte';
  import SoundInvite from '$shared/ui/SoundInvite.svelte';
  import LocalViewport from '$shared/ui/LocalViewport.svelte';
  import Spirit from '$shared/ui/Spirit.svelte';
  import VersionBadge from '$shared/ui/VersionBadge.svelte';
  import AutoUpdate from '$shared/ui/AutoUpdate.svelte';

  let { children } = $props();

  const storage = browser ? safeStorage() : null;
  const initial = browser
    ? readTheme(
        storage?.getItem('vozes.theme') ?? null,
        window.matchMedia('(prefers-color-scheme: dark)').matches
      )
    : 'light';

  const theme = createThemeState(initial, storage);

  // Narrow windows get a disclosure instead of a strip of links you have to drag sideways.
  let menuOpen = $state(false);

  const sound = provideSound(
    createSound(browser ? storage?.getItem('vozes.sound') === 'on' : false)
  );

  $effect(() => {
    theme.apply();
  });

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

  const current = $derived(page.url.pathname);

  /**
   * Page change as a cross-fade, using the browser's own View Transitions API. No library, no
   * layout thrash: the old paint stays until the new one is ready. Browsers without support —
   * and readers who asked for reduced motion — simply navigate.
   */
  onNavigate((navigation) => {
    if (!browser) return;
    if (!document.startViewTransition) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    return new Promise<void>((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<a class="skip" href="#main">Ir para o conteúdo</a>

<div class="shell">
  <aside class="rail" aria-label="Navegação principal">
    <a class="brand" href="/">
      <span class="brand-mark" aria-hidden="true">✦</span>
      <span class="brand-name">VOZES</span>
    </a>
    <VersionBadge />
    <LocalViewport />

    <button
      class="menu-btn"
      type="button"
      aria-expanded={menuOpen}
      aria-controls="mobile-menu"
      onclick={() => (menuOpen = !menuOpen)}
    >
      <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
      <span class="menu-label">Menu</span>
    </button>

    {#if menuOpen}
      <div class="mobile-menu" id="mobile-menu">
        {#each nav as group, index (group.title)}
          <div class="mobile-group">
            <p class="group-title" id="mobile-group-{index}">{group.title}</p>
            <ul aria-labelledby="mobile-group-{index}">
              {#each group.items as item (item.href)}
                <li>
                  <a
                    href={item.href}
                    class:crisis={item.tone === 'crisis'}
                    aria-current={current === item.href ? 'page' : undefined}
                    onclick={() => (menuOpen = false)}>{item.label}</a
                  >
                </li>
              {/each}
            </ul>
          </div>
        {/each}
      </div>
    {/if}

    <nav class="rail-nav">
      {#each nav as group, index (group.title)}
        <div class="group">
          <p class="group-title" id="nav-group-{index}">{group.title}</p>
          <ul aria-labelledby="nav-group-{index}">
            {#each group.items as item (item.href)}
              <li>
                <a
                  href={item.href}
                  class:current={current === item.href}
                  class:crisis={item.tone === 'crisis'}
                  aria-current={current === item.href ? 'page' : undefined}>{item.label}</a
                >
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    </nav>

    <SoundToggle />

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

  <!-- tabindex lets the skip link move focus here, which is what a skip link is for. -->
  <main id="main" tabindex="-1">{@render children()}</main>

  {#if browser}
    <AutoUpdate />
    <Spirit />
    <SoundInvite />
  {/if}
</div>

<style>
  .skip {
    position: absolute;
    left: -9999px;
    top: 0;
    z-index: 20;
    padding: 12px 18px;
    background: var(--color-gold);
    color: #fffdf7;
    border-radius: 0 0 8px 0;
  }
  .skip:focus {
    left: 0;
  }

  .shell {
    display: grid;
    grid-template-columns: 252px minmax(0, 1fr);
    min-height: 100vh;
  }

  .rail {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 26px 18px;
    background: linear-gradient(180deg, var(--color-parchment-deep), var(--color-parchment));
    border-right: 1px solid var(--color-line);
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 10px;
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

  .group + .group {
    margin-top: 16px;
  }
  .group-title {
    margin: 0 0 5px;
    padding: 0 12px;
    font-size: 0.6rem;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  .group ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1px;
  }
  .group a {
    display: block;
    padding: 8px 12px;
    border-radius: 8px;
    color: var(--color-ink-soft);
    text-decoration: none;
    font-size: 0.89rem;
    transition:
      background-color 160ms ease-out,
      color 160ms ease-out,
      padding-left 160ms ease-out;
  }
  /* A gold bar grows on the current item; hover only tints. Shifting text would be noise. */
  .group a {
    position: relative;
  }
  .group a::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 2px;
    border-radius: 2px;
    background: var(--color-gold);
    transform: scaleY(0);
    transform-origin: center;
    transition: transform 180ms cubic-bezier(0.22, 0.61, 0.36, 1);
  }
  .group a.current::before {
    transform: scaleY(1);
  }
  .group a.current {
    padding-left: 14px;
  }
  .group a:hover {
    background: color-mix(in oklab, var(--color-gold) 8%, transparent);
  }
  .group a.current {
    background: color-mix(in oklab, var(--color-gold) 14%, transparent);
    color: var(--color-ink);
    font-weight: 600;
  }
  .group a.crisis {
    color: var(--color-ox);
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
    /* A grid item with 1fr has an automatic minimum of min-content: a page with a
       horizontally scrolling strip would then widen the whole document. */
    min-width: 0;
  }

  /* The disclosure only exists on narrow windows. */
  .menu-btn,
  .mobile-menu {
    display: none;
  }

  @media (max-width: 860px) {
    .shell {
      grid-template-columns: minmax(0, 1fr);
    }
    .rail {
      position: static;
      min-width: 0;
      height: auto;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border-right: 0;
      border-bottom: 1px solid var(--color-line);
      background: var(--color-parchment-deep);
      overflow: visible;
    }
    .mobile-menu {
      flex: 1 0 100%;
    }
    .theme {
      order: 2;
    }
    .rail > :global(.sound-toggle),
    .rail > :global(.local-size) {
      order: 1;
    }
    .brand {
      padding: 4px 2px;
    }
    /* No sideways strip: fourteen links never fit 626px, and dragging to find one is not a menu. */
    .rail-nav {
      display: none;
    }
    .menu-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-height: 44px;
      margin-left: auto;
      padding: 0 14px;
      border: 1px solid var(--color-line);
      border-radius: 999px;
      background: var(--color-card);
      color: var(--color-ink);
      font: inherit;
      font-size: 0.82rem;
      cursor: pointer;
    }
    .menu-btn[aria-expanded='true'] {
      border-color: color-mix(in oklab, var(--color-gold) 55%, transparent);
      color: var(--color-gold-deep, var(--color-gold));
    }
    .mobile-menu {
      display: grid;
      gap: 14px;
      width: 100%;
      padding: 14px 0 6px;
      border-top: 1px solid var(--color-line);
    }
    .mobile-group ul {
      display: grid;
      gap: 2px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .mobile-group a {
      display: flex;
      align-items: center;
      min-height: 44px;
      padding: 0 10px;
      border-radius: 9px;
      color: var(--color-ink);
      text-decoration: none;
      font-size: 0.92rem;
    }
    .mobile-group a[aria-current='page'] {
      background: color-mix(in oklab, var(--color-gold) 14%, transparent);
      color: var(--color-gold-deep, var(--color-gold));
      font-weight: 600;
    }
    .mobile-group a.crisis {
      color: var(--color-ox);
    }
    .mobile-group .group-title {
      display: block;
      margin: 0 0 4px;
      padding: 0 10px;
      font-size: 0.7rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--color-muted);
    }
    .rail nav::-webkit-scrollbar {
      display: none;
    }
    .group {
      display: contents;
    }
    .group-title {
      display: none;
    }
    .group + .group {
      margin-top: 0;
    }
    .group ul {
      display: flex;
      gap: 4px;
    }
    .group a {
      display: flex;
      align-items: center;
      min-height: 44px;
      padding: 0 12px;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .group a.current {
      border-color: color-mix(in oklab, var(--color-gold) 45%, transparent);
    }
    .theme {
      margin: 0 0 0 auto;
    }
    .theme-label {
      display: none;
    }
    main {
      padding: 24px 18px 40px;
    }
  }
</style>
