<script lang="ts">
  const services = [
    {
      name: 'CVV',
      number: '188',
      when: 'Crise emocional e pensamentos de suicídio. 24 horas, gratuito.'
    },
    { name: 'SAMU', number: '192', when: 'Risco imediato de vida.' },
    {
      name: 'Disque 100',
      number: '100',
      when: 'Violência contra crianças, adolescentes e idosos.'
    },
    { name: 'Polícia', number: '190', when: 'Violência acontecendo agora.' }
  ];
</script>

<svelte:head>
  <title>VOZES — preciso de ajuda</title>
</svelte:head>

<header>
  <h1>Se você está em perigo, fale com alguém agora</h1>
  <p class="lede">
    Esta é a parte do app que não tem versículo. Antes de qualquer texto, uma pessoa de verdade.
  </p>
</header>

<ul class="services">
  {#each services as service (service.number)}
    <li>
      <a href="tel:{service.number}">
        <span class="name">{service.name}</span>
        <span class="number">{service.number}</span>
      </a>
      <p>{service.when}</p>
    </li>
  {/each}
</ul>

<p class="after">Se não houver risco agora, você pode <a href="/">voltar para hoje</a>.</p>

<style>
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(1.8rem, 3.4vw, 2.5rem);
    font-weight: 500;
    line-height: 1.15;
    margin: 0 0 12px;
    max-width: 22ch;
  }
  .lede {
    color: var(--color-ink-soft);
    font-size: 1rem;
    line-height: 1.6;
    max-width: 54ch;
    margin: 0 0 28px;
  }
  .services {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 14px;
    max-width: 560px;
  }
  .services li {
    border: 1px solid var(--color-ox);
    border-radius: 12px;
    background: var(--color-card);
    padding: 14px 16px;
  }
  .services a {
    display: flex;
    align-items: baseline;
    gap: 12px;
    min-height: 44px;
    text-decoration: none;
    color: var(--color-ink);
  }
  .name {
    font-size: 0.95rem;
  }
  .number {
    margin-left: auto;
    font-family: var(--font-serif);
    font-size: 1.5rem;
    color: var(--color-ox);
  }
  .services p {
    margin: 6px 0 0;
    font-size: 0.85rem;
    line-height: 1.5;
    color: var(--color-ink-soft);
  }
  .after {
    margin-top: 26px;
    font-size: 0.88rem;
    color: var(--color-muted);
  }
</style>
