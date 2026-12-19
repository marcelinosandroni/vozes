<script lang="ts">
  /**
   * `v0.1.34 · d5844e2` in the header.
   *
   * There is no release pipeline, so the number is honest about its source: patch = commit count,
   * build = short sha. Two builds of the same version still differ, which is the whole point of
   * showing the build next to it.
   */
  import { VERSION } from '$shared/version.generated';
  import { formatBuild, formatBuiltAt, formatVersion } from '$shared/version';

  const version = $derived(formatVersion(VERSION));
  const build = $derived(formatBuild(VERSION));
  const builtAt = $derived(formatBuiltAt(VERSION));
</script>

<a class="version" href="/ajuda" data-testid="app-version" title="build {build} · {builtAt}">
  <span class="tag">{version}</span>
  <span class="build">{build}</span>
</a>

<style>
  .version {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid var(--color-line);
    color: var(--color-muted);
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 0.68rem;
    text-decoration: none;
    white-space: nowrap;
  }

  .tag {
    color: var(--color-ink-soft);
  }

  .build {
    color: var(--color-gold-deep, var(--color-gold));
    letter-spacing: 0.03em;
  }

  .version:hover {
    border-color: color-mix(in oklab, var(--color-gold) 55%, transparent);
  }
</style>
