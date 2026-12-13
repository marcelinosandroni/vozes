<script lang="ts">
  /**
   * Viewport size, shown only when the app is served from this machine.
   *
   * It exists so a local build can be checked against a real window while designing; on a real
   * deployment it must never appear. The test is the hostname, not the build mode: `vite preview`
   * is a production build served locally, and that is exactly when the number is useful.
   */
  import { browser } from '$app/environment';

  let size = $state('');

  const isLocal = $derived(
    browser && /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|::1)$/.test(location.hostname)
  );

  $effect(() => {
    if (!isLocal) return;

    const read = () => {
      size = `${window.innerWidth}×${window.innerHeight}`;
    };

    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  });
</script>

{#if isLocal && size}
  <span
    class="local-size"
    data-testid="local-viewport"
    title="Resolução da janela — só aparece em localhost"
  >
    <span aria-hidden="true">▭</span>
    <span class="value">{size}</span>
  </span>
{/if}

<style>
  .local-size {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px dashed color-mix(in oklab, var(--color-gold) 55%, transparent);
    color: var(--color-muted);
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 0.68rem;
    letter-spacing: 0.02em;
    user-select: none;
  }

  .value {
    font-variant-numeric: tabular-nums;
  }
</style>
