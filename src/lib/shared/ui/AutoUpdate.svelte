<script lang="ts">
  /**
   * Keeps the open tab on the current build.
   *
   * A local preview is rebuilt several times an hour while the app is being written, and asking the
   * person to press ⌘R each time is silly. Every twenty seconds (and whenever the tab comes back),
   * the page asks for `/version.json` — a static file written by the build — and reloads itself when
   * the sha changed.
   *
   * Two rules keep it from being annoying: it never reloads while a field has focus or a dialog is
   * open, and it waits for the next check in that case instead of interrupting.
   */
  import { VERSION } from '$shared/version.generated';
  import { isNewer, isSafeToReload, type Build } from '$shared/auto-update';

  const CHECK_MS = 20_000;

  let pending = $state(false);

  $effect(() => {
    if (typeof window === 'undefined') return;

    const running: Build = { commits: VERSION.commits, sha: VERSION.sha };
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function check() {
      if (stopped) return;
      try {
        const response = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (response.ok) {
          const published = (await response.json()) as Build;
          if (isNewer(running, published)) {
            if (isSafeToReload(document)) {
              pending = true;
              location.reload();
              return;
            }
            pending = true;
          }
        }
      } catch {
        /* offline or the server restarted: try again on the next tick, never reload on a failure */
      }
      if (!stopped) timer = setTimeout(check, CHECK_MS);
    }

    function onVisible() {
      if (!document.hidden) void check();
    }

    timer = setTimeout(check, CHECK_MS);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  });
</script>

{#if pending}
  <p class="notice" role="status" data-testid="update-notice">
    nova versão disponível — atualizo assim que você sair do campo
  </p>
{/if}

<style>
  .notice {
    position: fixed;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 40;
    margin: 0;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid color-mix(in oklab, var(--color-gold) 55%, transparent);
    background: var(--color-card);
    color: var(--color-ink-soft);
    font-size: 0.75rem;
    box-shadow: 0 12px 30px -18px color-mix(in oklab, var(--color-ink) 60%, transparent);
  }
</style>
