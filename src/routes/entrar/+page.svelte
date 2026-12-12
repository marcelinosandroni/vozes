<script lang="ts">
  import type { ActionData, PageData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();

  type Tab = 'entrar' | 'criar';

  // A failed submission chooses the tab it belongs to; otherwise the person chooses.
  let chosen = $state<Tab | null>(null);
  const tab = $derived<Tab>(chosen ?? (form && 'tab' in form ? form.tab : data.tab));
  const message = $derived(form && 'message' in form ? form.message : null);
  const email = $derived(form && 'email' in form ? form.email : '');
</script>

<svelte:head>
  <title>VOZES — entrar</title>
  <meta
    name="description"
    content="Criar conta no VOZES guarda o seu progresso e mais nada. Você pode levar seus dados embora ou apagar tudo quando quiser."
  />
</svelte:head>

<header class="head">
  <p class="verse-ref">Sem propaganda, sem cobrança</p>
  <h1>{tab === 'entrar' ? 'Entrar' : 'Criar conta'}</h1>
  <p class="lede">
    A conta existe por um motivo só: o seu caminho continua de onde parou, em qualquer aparelho.
    Você pode baixar tudo em JSON ou apagar a conta inteira a qualquer momento.
  </p>
</header>

<div class="tabs" role="tablist" aria-label="Entrar ou criar conta">
  <button
    type="button"
    role="tab"
    id="tab-entrar"
    aria-controls="panel-entrar"
    aria-selected={tab === 'entrar'}
    class:on={tab === 'entrar'}
    onclick={() => (chosen = 'entrar')}
  >
    Entrar
  </button>
  <button
    type="button"
    role="tab"
    id="tab-criar"
    aria-controls="panel-criar"
    aria-selected={tab === 'criar'}
    class:on={tab === 'criar'}
    onclick={() => (chosen = 'criar')}
  >
    Criar conta
  </button>
</div>

{#if tab === 'entrar'}
  <div id="panel-entrar" role="tabpanel" aria-labelledby="tab-entrar" class="card">
    <form method="POST" action="?/signIn" class="form">
      <label for="entrar-email">E-mail</label>
      <input
        id="entrar-email"
        name="email"
        type="email"
        autocomplete="email"
        required
        value={email}
        data-testid="entrar-email"
      />

      <label for="entrar-senha">Senha</label>
      <input
        id="entrar-senha"
        name="password"
        type="password"
        autocomplete="current-password"
        required
        data-testid="entrar-senha"
      />

      {#if message}
        <p class="error" role="alert" data-testid="entrar-erro">{message}</p>
      {/if}

      <button type="submit" class="primary" data-testid="entrar-enviar">Entrar</button>
    </form>
  </div>
{:else}
  <div id="panel-criar" role="tabpanel" aria-labelledby="tab-criar" class="card">
    <form method="POST" action="?/signUp" class="form">
      <label for="criar-nome">Como quer ser chamado <span class="hint">(opcional)</span></label>
      <input
        id="criar-nome"
        name="displayName"
        type="text"
        autocomplete="nickname"
        maxlength="60"
        value={form && 'displayName' in form ? (form.displayName ?? '') : ''}
      />

      <label for="criar-email">E-mail</label>
      <input
        id="criar-email"
        name="email"
        type="email"
        autocomplete="email"
        required
        value={email}
        data-testid="criar-email"
      />

      <label for="criar-senha">Senha</label>
      <input
        id="criar-senha"
        name="password"
        type="password"
        autocomplete="new-password"
        minlength="10"
        required
        aria-describedby="criar-senha-dica"
        data-testid="criar-senha"
      />
      <p class="hint" id="criar-senha-dica">
        Pelo menos 10 caracteres. Uma frase que você lembra vale mais que um símbolo perdido.
      </p>

      {#if message}
        <p class="error" role="alert" data-testid="criar-erro">{message}</p>
      {/if}

      <button type="submit" class="primary" data-testid="criar-enviar">Criar conta</button>
    </form>
  </div>
{/if}

<p class="footnote">
  Não pedimos telefone, não verificamos redes sociais, não vendemos nada. O e-mail serve para entrar
  e nada mais.
</p>

<style>
  .head {
    margin-bottom: 24px;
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
  }
  .lede {
    color: var(--color-ink-soft);
    font-size: 1rem;
    line-height: 1.6;
    max-width: 58ch;
    margin: 0;
  }

  .tabs {
    display: flex;
    gap: 8px;
    margin: 24px 0 18px;
  }
  .tabs button {
    min-height: 44px;
    padding: 10px 18px;
    background: transparent;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    color: var(--color-ink-soft);
    font: inherit;
    font-size: 0.92rem;
    cursor: pointer;
  }
  .tabs button:hover {
    border-color: var(--color-gold);
  }
  .tabs button.on {
    border-color: var(--color-gold);
    color: var(--color-ink);
    font-weight: 600;
    background: color-mix(in oklab, var(--color-gold) 12%, transparent);
  }

  .card {
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-card);
    padding: clamp(20px, 3vw, 32px);
    max-width: 460px;
  }

  .form {
    display: grid;
    gap: 8px;
  }
  label {
    font-size: 0.86rem;
    font-weight: 600;
    margin-top: 6px;
  }
  input {
    min-height: 44px;
    padding: 10px 12px;
    border: 1px solid var(--color-line);
    border-radius: 10px;
    background: var(--color-parchment);
    color: var(--color-ink);
    font: inherit;
    font-size: 0.95rem;
    width: 100%;
  }
  input:focus-visible {
    outline: 2px solid var(--color-gold);
    outline-offset: 2px;
  }

  .hint {
    margin: 0;
    font-size: 0.8rem;
    font-weight: 400;
    color: var(--color-muted);
    line-height: 1.5;
  }

  .error {
    margin: 4px 0 0;
    padding: 10px 12px;
    border: 1px solid var(--color-ox);
    border-radius: 10px;
    color: var(--color-ox);
    font-size: 0.86rem;
    line-height: 1.5;
  }

  button.primary {
    margin-top: 10px;
    min-height: 44px;
    padding: 10px 18px;
    border: 1px solid var(--color-gold);
    border-radius: 10px;
    background: var(--color-gold);
    color: #fffdf7;
    font: inherit;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
  }
  button.primary:hover {
    filter: brightness(1.05);
  }

  .footnote {
    margin-top: 22px;
    color: var(--color-muted);
    font-size: 0.8rem;
    line-height: 1.6;
    max-width: 58ch;
  }
</style>
