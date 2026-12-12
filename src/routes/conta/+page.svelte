<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const created = $derived(
    new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(data.profile.createdAt))
  );

  const path = $derived(
    data.progress.find((item) => item.kind === 'path' && item.ref === 'caminho')
  );
  const day = $derived(typeof path?.payload.day === 'number' ? (path.payload.day as number) : 0);

  let confirmed = $state(false);
</script>

<svelte:head>
  <title>VOZES — sua conta</title>
  <meta
    name="description"
    content="Seus dados no VOZES: o que está guardado, como baixar em JSON e como apagar a conta inteira."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">Sua conta</p>
  <h1>{data.profile.displayName ?? data.profile.email}</h1>
  <p class="lede">Desde {created}. Nada aqui é vendido, compartilhado ou usado para anúncio.</p>
</header>

<section class="card" aria-labelledby="dados-title">
  <h2 id="dados-title">O que está guardado</h2>
  <dl class="facts">
    <div>
      <dt>E-mail</dt>
      <dd data-testid="conta-email">{data.profile.email}</dd>
    </div>
    <div>
      <dt>Dia do caminho</dt>
      <dd data-testid="conta-dia">{day}</dd>
    </div>
    <div>
      <dt>Registros</dt>
      <dd data-testid="conta-registros">{data.progress.length}</dd>
    </div>
  </dl>
  <p class="note">
    A senha não está nesta lista porque não está guardada: só existe o resultado de um hash scrypt,
    que não volta para texto.
  </p>
</section>

<section class="card" aria-labelledby="levar-title">
  <h2 id="levar-title">Levar meus dados</h2>
  <p class="note">
    Um arquivo JSON com a sua conta e cada registro de progresso. Sem pedido, sem espera.
  </p>
  <a class="download" href="/conta/dados" download data-testid="conta-exportar">Baixar JSON</a>
</section>

<section class="card" aria-labelledby="sair-title">
  <h2 id="sair-title">Sair</h2>
  <p class="note">Sair apaga a sessão deste navegador. O progresso continua guardado.</p>
  <form method="POST" action="?/signOut">
    <button type="submit" data-testid="conta-sair">Sair</button>
  </form>
</section>

<section class="card danger" aria-labelledby="apagar-title">
  <h2 id="apagar-title">Apagar a conta</h2>
  <p class="note">
    Apaga a conta, as sessões e todo o progresso. Não há cópia depois disso — se quiser guardar,
    baixe o JSON antes.
  </p>
  <form method="POST" action="?/delete" class="delete" data-testid="conta-apagar-form">
    <label class="confirm">
      <input type="checkbox" bind:checked={confirmed} data-testid="conta-apagar-confirmar" />
      Entendi que isso apaga tudo e não volta.
    </label>
    <button type="submit" class="destructive" disabled={!confirmed} data-testid="conta-apagar">
      Apagar minha conta
    </button>
  </form>
</section>

<style>
  .head {
    margin-bottom: 30px;
  }
  .verse-ref {
    font-size: 0.7rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
    margin: 0;
  }
  h1 {
    font-family: var(--font-serif);
    font-size: clamp(1.9rem, 3.6vw, 2.6rem);
    font-weight: 500;
    margin: 6px 0 10px;
    overflow-wrap: anywhere;
  }
  .lede {
    color: var(--color-ink-soft);
    font-size: 1rem;
    line-height: 1.6;
    max-width: 58ch;
    margin: 0;
  }

  .card {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(20px, 3vw, 30px);
    margin-bottom: 18px;
  }
  .card.danger {
    border-color: color-mix(in oklab, var(--color-ox) 40%, var(--color-line));
  }
  h2 {
    font-size: 1.02rem;
    font-weight: 600;
    margin: 0 0 12px;
  }

  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 0 0 14px;
  }
  .facts div {
    flex: 1 1 150px;
    min-width: 0;
    padding: 12px 14px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
  }
  dt {
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
  dd {
    margin: 4px 0 0;
    font-size: 1rem;
    overflow-wrap: anywhere;
  }
  .facts div:nth-child(2) dd {
    font-size: 1.5rem;
    font-variant-numeric: tabular-nums;
  }

  .note {
    margin: 0 0 16px;
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--color-ink-soft);
    max-width: 58ch;
  }

  button {
    min-height: 44px;
    padding: 10px 18px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink);
    font: inherit;
    font-size: 0.92rem;
    cursor: pointer;
  }

  .download {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 10px 18px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink);
    text-decoration: none;
    font-size: 0.92rem;
  }
  .download:hover {
    border-color: var(--color-gold);
  }
  button:hover:not(:disabled) {
    border-color: var(--color-gold);
  }
  button.destructive {
    border-color: color-mix(in oklab, var(--color-ox) 55%, var(--color-line));
    color: var(--color-ox);
  }
  button.destructive:hover:not(:disabled) {
    border-color: var(--color-ox);
  }
  button:disabled {
    color: var(--color-muted);
    cursor: default;
  }

  .delete {
    display: grid;
    gap: 12px;
    justify-items: start;
  }
  .confirm {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 0.88rem;
    line-height: 1.5;
    color: var(--color-ink-soft);
    max-width: 52ch;
  }
  .confirm input {
    margin: 3px 0 0;
    width: 18px;
    height: 18px;
    accent-color: var(--color-ox);
  }
</style>
