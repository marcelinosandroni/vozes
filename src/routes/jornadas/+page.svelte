<script lang="ts">
  import { page } from '$app/state';
  import { eraLabel, groupByEra, routes } from '$features/jornadas/domain/routes';
  import RouteList from '$features/jornadas/ui/RouteList.svelte';
  import RouteStops from '$features/jornadas/ui/RouteStops.svelte';

  const groups = groupByEra();

  const requested = $derived(page.url.searchParams.get('rota'));
  const index = $derived(
    Math.max(
      0,
      routes.findIndex((route) => route.id === requested)
    )
  );
  const current = $derived(routes[index]);
  const stopsTotal = $derived(routes.reduce((sum, route) => sum + route.stops.length, 0));

  const href = (id: string) => `/jornadas?rota=${id}`;
</script>

<svelte:head>
  <title>VOZES — Jornadas</title>
  <meta
    name="description"
    content="Vinte e seis rotas bíblicas com suas paradas, suas referências e o que é tradição e o que é escavação."
  />
</svelte:head>

<header>
  <h1>Jornadas</h1>
  <p class="lede">
    Vinte e seis rotas, na ordem do texto. Cada parada traz o lugar e o capítulo: versículo. Cada
    rota diz em palavras o quanto o terreno a sustenta — uma parada tradicional nunca é apresentada
    como fato escavado.
  </p>
  <p class="delivery">{routes.length} rotas · {stopsTotal} paradas · sem mapa: o mapa vem depois</p>
</header>

<div class="layout">
  <RouteList {groups} activeId={current.id} {href} />

  <section class="reader" aria-label="Rota">
    <RouteStops
      route={current}
      eraLabel={eraLabel(current.era)}
      position={index + 1}
      total={routes.length}
    />

    <nav class="pager" aria-label="Navegação entre rotas">
      {#if index > 0}
        <a href={href(routes[index - 1].id)} rel="prev">← Anterior: {routes[index - 1].name}</a>
      {/if}
      {#if index < routes.length - 1}
        <a href={href(routes[index + 1].id)} rel="next">Próxima: {routes[index + 1].name} →</a>
      {/if}
    </nav>
  </section>
</div>

<style>
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(1.9rem, 3.6vw, 2.6rem);
    font-weight: 500;
    margin: 0 0 10px;
  }

  .lede {
    color: var(--color-ink-soft);
    font-size: 1rem;
    line-height: 1.6;
    max-width: 62ch;
    margin: 0;
  }

  .delivery {
    margin: 12px 0 0;
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-muted);
  }

  .layout {
    display: grid;
    grid-template-columns: minmax(0, 280px) minmax(0, 1fr);
    gap: 28px;
    align-items: start;
    margin-top: 26px;
  }

  .reader {
    min-width: 0;
  }

  .pager {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 10px;
    margin-top: 16px;
  }

  .pager a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 10px 14px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink-soft);
    text-decoration: none;
    font-size: 0.85rem;
    max-width: 100%;
  }

  .pager a:hover {
    border-color: var(--color-gold);
  }

  @media (max-width: 900px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
