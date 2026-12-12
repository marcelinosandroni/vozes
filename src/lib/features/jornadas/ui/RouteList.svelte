<script lang="ts">
  import type { RouteGroup } from '$features/jornadas/domain/routes';
  import { certaintyLabels } from '$features/jornadas/domain/routes';

  let {
    groups,
    activeId,
    href
  }: { groups: RouteGroup[]; activeId: string; href: (id: string) => string } = $props();
</script>

<nav class="routes" aria-label="Rotas">
  {#each groups as group (group.id)}
    <section class="group" aria-labelledby={`era-${group.id}`}>
      <h2 id={`era-${group.id}`} class="era-label">{group.label}</h2>
      <ol>
        {#each group.routes as route (route.id)}
          <li>
            <a
              href={href(route.id)}
              aria-current={route.id === activeId ? 'true' : undefined}
              class:selected={route.id === activeId}
            >
              <span class="name">{route.name}</span>
              <span class="stops-count">{route.stops.length} paradas</span>
              <span class="certainty" data-certainty={route.certainty}>
                {certaintyLabels[route.certainty]}
              </span>
            </a>
          </li>
        {/each}
      </ol>
    </section>
  {/each}
</nav>

<style>
  .routes {
    display: grid;
    gap: 22px;
    min-width: 0;
  }

  .group {
    min-width: 0;
  }

  .era-label {
    margin: 0 0 8px;
    font-family: var(--font-sans);
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
  }

  a {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-height: 44px;
    padding: 10px 12px;
    border-radius: 10px;
    color: var(--color-ink-soft);
    text-decoration: none;
    font-size: 0.85rem;
    line-height: 1.35;
  }

  a:hover {
    background: color-mix(in oklab, var(--color-gold) 8%, transparent);
  }

  a.selected {
    background: color-mix(in oklab, var(--color-gold) 14%, transparent);
    color: var(--color-ink);
    font-weight: 600;
  }

  .name {
    overflow-wrap: break-word;
  }

  .stops-count,
  .certainty {
    font-size: 0.6875rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-muted);
    font-weight: 400;
  }

  .certainty[data-certainty='traditional'] {
    color: var(--color-gold);
  }

  @media (max-width: 900px) {
    ol {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 6px;
    }

    a {
      min-width: 168px;
      border: 1px solid var(--color-line);
    }
  }
</style>
