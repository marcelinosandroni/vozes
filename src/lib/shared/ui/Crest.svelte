<script lang="ts">
  /** The mark on every screen: a diamond on a rule, the same three lines as the home. */
</script>

<svg class="crest" viewBox="0 0 160 28" aria-hidden="true">
  <path d="M4 14h44" />
  <path d="M156 14h-44" />
  <path d="M80 4c4 6 9 8 13 10-4 2-9 4-13 10-4-6-9-8-13-10 4-2 9-4 13-10z" />
  <circle cx="58" cy="14" r="1.6" />
  <circle cx="102" cy="14" r="1.6" />
</svg>

<style>
  .crest {
    width: 160px;
    height: 28px;
    margin: 0 0 14px;
    fill: none;
    stroke: color-mix(in oklab, var(--color-gold) 75%, transparent);
    stroke-width: 1.2;
    stroke-linecap: round;
  }
  .crest circle {
    fill: color-mix(in oklab, var(--color-gold) 75%, transparent);
    stroke: none;
  }
</style>
