<script lang="ts">
  /**
   * One tradition column. The page renders it three times, with the same
   * component and the same styles: identical visual weight is the point.
   */
  let { label, text }: { label: string; text: string } = $props();
</script>

<section class="tradition" aria-label={label}>
  <h3>{label}</h3>
  <p>{text}</p>
</section>

<style>
  .tradition {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(18px, 2.4vw, 26px);
  }

  h3 {
    margin: 0;
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  p {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.65;
    color: var(--color-ink-soft);
    overflow-wrap: anywhere;
  }
</style>
