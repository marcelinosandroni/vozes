# Deploy — produção em domínio próprio

`vozes` roda na Vercel (projeto `vozes`) com o domínio próprio
**https://vozes.marcelinosandroni.com**. O alias de plataforma
`https://vozes-phi.vercel.app` continua respondendo, mas não é o endereço público.

## Superfície

| Item               | Valor                                                          |
| ------------------ | -------------------------------------------------------------- |
| Domínio            | `vozes.marcelinosandroni.com` (DNS gerenciado na Vercel)       |
| Projeto Vercel     | `vozes` (`prj_88URiQIvcr0T3wf3Q3w2jjccp30y`)                   |
| Branch de produção | `main`                                                         |
| Runtime            | `@sveltejs/adapter-vercel`, `nodejs22.x`                       |
| Região             | `iad1`                                                         |
| Banco              | Supabase `plataforma` (`sxepnbsjhcpapbjkfgao`), schema `vozes` |

O domínio está ligado ao projeto na Vercel e o registro `*` do
`marcelinosandroni.com` (ALIAS `cname.vercel-dns-017.com`) cobre o host; o
certificado TLS é emitido pela Vercel.

Para religar o domínio em um projeto recém-criado:

```bash
vercel link --project vozes
vercel domains add vozes.marcelinosandroni.com vozes
vercel domains verify vozes.marcelinosandroni.com
```

## Banco em produção

O schema `vozes` vive no projeto Supabase `plataforma`, seguindo a regra
"um schema por app" (nenhum projeto Supabase novo). Objetos:

- Tabelas: `profiles`, `user_settings`, `progress`, `sessions` e `schema_migrations`
- Role da aplicação: `vozes_app` (login, dono das tabelas, `search_path = vozes, public`)
- RLS habilitada em todas as tabelas; policies `own *` usam `auth.uid()`
- Nada do schema `vozes` é exposto no PostgREST (o app fala Postgres direto)

A única variável de ambiente do projeto Vercel é `DATABASE_URL`, marcada como
_encrypted_, nos alvos **Production**, **Preview** e **Development**:

```text
postgres://vozes_app.<ref>:<senha>@aws-0-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require
```

- Use o **pooler em modo sessão (porta 5432, IPv4)**; a conexão direta
  `db.<ref>.supabase.co` é IPv6-only e não funciona nas funções da Vercel.
- O usuário do pooler é `vozes_app.<ref>` (com o ref do projeto), não
  `vozes_app` puro.
- A senha nunca vai para o repositório; fica só na env criptografada da Vercel.
  Para rotacionar: `alter role vozes_app password '...'` via Management API e
  atualizar `DATABASE_URL` na Vercel (exige novo deploy para valer).

As migrations de `db/migrations/` são portáveis: em um banco gerenciado onde
`auth` já existe (Supabase), a criação de `auth`/`auth.uid()` é pulada; local
(Docker) continua criando o schema de apoio.

Para reaplicar no schema `vozes` gerenciado (ex.: nova migration), rode o SQL
com `set search_path = vozes, public;` como `postgres` pela Management API,
registre o arquivo em `vozes.schema_migrations`, e transfira a posse das
tabelas criadas para `vozes_app`:

```sql
alter table vozes.profiles owner to vozes_app;
-- ... demais tabelas/sequences criadas
```

## Verificação depois do deploy

```bash
# domínio próprio responde
curl -sS -o /dev/null -w '%{http_code}\n' https://vozes.marcelinosandroni.com/

# credencial do banco válida (sem imprimir a senha)
cd ~/vozes
vercel env pull .env.production.local --environment=production
```

Smoke de conta (cria, confirma sessão, apaga):

```bash
BASE=https://vozes.marcelinosandroni.com
JAR=$(mktemp)
curl -sS -c "$JAR" -o /dev/null -w '%{http_code}\n' -X POST "$BASE/entrar?/signUp" \
  -H 'origin: https://vozes.marcelinosandroni.com' \
  --data 'email=smoke@example.com&password=smoke-strong-pass-123&displayName=Smoke'
curl -sS -b "$JAR" -o /dev/null -w '%{http_code}\n' "$BASE/conta"   # 200
```

Uma resposta `200` em `/entrar?/signUp` (303 seguido) e `200` em `/conta`
prova que a env `DATABASE_URL` chegou ao runtime e o schema está acessível.
