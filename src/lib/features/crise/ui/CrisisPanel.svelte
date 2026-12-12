<script lang="ts">
  import {
    CRISIS_SERVICES,
    pickByRisk,
    telHref,
    type CrisisService,
    type RiskKind
  } from '$features/crise/domain/services';

  let {
    /** Risks the current screen detected. Empty means: show every service. */
    risks = [],
    title = 'Ajuda agora',
    /** 1 on a screen the crisis owns; 2 where the page already has an `h1`. */
    level = 1
  }: { risks?: RiskKind[]; title?: string; level?: 1 | 2 } = $props();

  const uid = $props.id();
  const tag = $derived(level === 1 ? 'h1' : 'h2');

  const services = $derived<CrisisService[]>(
    risks.length === 0 ? [...CRISIS_SERVICES] : unique(risks.flatMap(pickByRisk))
  );

  /** Two risks can map to the same service; a duplicate key would break the list. */
  function unique(list: CrisisService[]): CrisisService[] {
    return list.filter(
      (service, index) => list.findIndex((other) => other.id === service.id) === index
    );
  }
</script>

<div class="crisis" role="region" aria-labelledby={uid}>
  <svelte:element this={tag} id={uid} class="title">{title}</svelte:element>

  <p class="prompt">Se você pensa em se matar, fale com alguém agora.</p>

  <ul class="numbers">
    {#each services as service (service.id)}
      <li>
        <a class="call" href={telHref(service)}>
          <span class="name">{service.name}</span>
          <span class="number">{service.number}</span>
          <span class="when">{service.when}</span>
        </a>
      </li>
    {/each}
  </ul>

  <p class="reading">
    Depois, se você quiser, <a href="/orar">leia um salmo</a>. Só depois.
  </p>
</div>

<style>
  .crisis {
    border: 1px solid var(--color-ox);
    border-radius: var(--radius-card);
    background: var(--color-card);
    padding: clamp(18px, 3vw, 30px);
    max-width: 720px;
    min-width: 0;
  }

  .title {
    margin: 0 0 10px;
    font-family: var(--font-sans);
    font-size: clamp(1.55rem, 4vw, 2rem);
    font-weight: 650;
    letter-spacing: -0.01em;
    color: var(--color-ink);
  }

  .prompt {
    margin: 0 0 22px;
    font-size: 1.02rem;
    line-height: 1.5;
    font-weight: 500;
    color: var(--color-ink);
    max-width: 46ch;
  }

  .numbers {
    list-style: none;
    margin: 0 0 18px;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
    gap: 10px;
  }

  .call {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-height: 44px;
    padding: 14px 16px;
    border: 1px solid var(--color-ox);
    border-radius: 12px;
    text-decoration: none;
    color: var(--color-ink);
    background: color-mix(in oklab, var(--color-ox) 7%, var(--color-card));
    min-width: 0;
  }
  .call:hover {
    background: color-mix(in oklab, var(--color-ox) 14%, var(--color-card));
  }

  .name {
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  .number {
    font-size: clamp(1.5rem, 5vw, 1.85rem);
    line-height: 1.15;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
  }

  .when {
    font-size: 0.8rem;
    line-height: 1.45;
    color: var(--color-ink-soft);
    overflow-wrap: anywhere;
  }

  .reading {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.6;
    color: var(--color-muted);
  }
  .reading a {
    color: var(--color-gold);
  }
</style>
