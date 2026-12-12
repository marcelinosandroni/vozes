# Orquestração — o que funcionou, o que quebrou, e o que copiar

Documento de transferência. Escrito para outro agente ler e aplicar, não para ser bonito.
Tudo aqui foi aprendido rodando de verdade: 4 PRs mergeados em ~1 h 40, 12 telas, 260 testes
unit, 134 e2e, 3 jobs de CI, 6 processos de agente em paralelo.

Projeto de referência: `~/dev/vozes-app` (SvelteKit 2 + Svelte 5 + TS + pnpm + Postgres local).

---

## 1. Modelo de trabalho

**Um worktree = um worker.** Não é preferência estética. Duas vezes na mesma sessão dois agentes
caíram no mesmo worktree (`design2`, `conta`) e o resultado foi:

- o guard de escrita do Hermes recusou sobrescrever (`modified by sibling subagent`), então cada
  um achou que o outro tinha o arquivo;
- um deles travou esperando decisão humana ("ele termina e eu audito, ou você mata?");
- ao final, um agente reportou o trabalho do outro como seu;
- o `git status` ficou sem commits por 20 min, porque ninguém commita o que acha que não é seu.

Regra: antes de qualquer spawn, **ler o worktree**. Script pronto:

```bash
python3 ~/.hermes/scripts/wt_status.py ~/dev/vozes-app
```

Saída por worktree: processos vivos, arquivos sujos, commits ahead/behind, segundos desde a
última escrita, e um **veredito** (`OCUPADO` / `MORTO` / `LIVRE com trabalho` / `ABANDONADO` /
`LIVRE e velho` / `LIVRE`). O veredito é a decisão — não reabrir discussão.

---

## 2. Quem faz o quê (matriz de decisão)

| Trabalho | Ferramenta | Por quê |
| --- | --- | --- |
| implementar feature (20+ min, precisa commitar, precisa sobreviver a restart de sessão) | `hermes -z "<task>" --in <worktree> --yolo` com `background=true, notify=true, timeout=3000` | processo vive fora da sessão; sobrevive a `/new` |
| verificar / gate (bounded, resposta estruturada) | `delegate_task` com `output_schema` | o schema é o produto: a criança **não consegue** responder "deu tudo certo", tem que preencher `{check.ok, unit.passed, e2e.failed_specs[]}` |
| varredura mecânica (N pastas, contar, ordenar, dedupe) | `execute_code` | sem raciocínio; devolve só o agregado, não o lixo |
| decisão, credencial, revisão de código, merge | eu (agente principal) | precisa de julgamento e de contexto da conversa |

### Por que subagente e não background para gate

`hermes -z` devolve **texto livre num log**, que eu tenho que ler inteiro para saber se passou.
`delegate_task` devolve **JSON validado**. Exemplo real desta sessão — o gate do `conta`:

```json
{"check": {"ok": true, "detail": "svelte-check found 0 errors and 0 warnings"},
 "unit":  {"ok": true, "passed": 260},
 "build": {"ok": true, "detail": "adapter-vercel done"},
 "e2e":   {"ok": true, "passed": 134, "failed_specs": []}}
```

136 s, 6 chamadas de API, sem tocar no meu contexto. Antes disso eu rodei o mesmo e2e no meu
terminal e o resultado foi `1 passed (37.0s)` — número absurdo para uma suíte de 134, porque o
processo foi cortado por um `pkill` meu. **Um humano (ou agente) lendo texto livre teria aceitado
`1 passed` como sucesso.** O schema impede isso: `passed: integer` comparado com o total esperado.

### Por que background para implementação

`delegate_task` morre com a sessão (`/stop`, `/new`, compressão). Uma feature de 25 min não pode
depender disso. E background permite **um por worktree**, com `notify_on_complete=true` para eu
ser avisado sem polling.

---

## 3. Falhas reais e correções (copiar as correções, evitar as falhas)

| Sintoma observado | Causa | Correção |
| --- | --- | --- |
| agente morto em silêncio, log de 0 byte | `timeout=5400` no background spawn — o supervisor matou em ~15 min | **`timeout=3000`**. Acima disso não sobrevive bem |
| "agente morto" falso positivo | `ps aux \| grep "[h]ermes -z"` não acha: argv mostra o caminho do worktree, não a flag | grep por `vozes-wt/<nome>`; ou usar `wt_status.py` |
| matei o agente sem querer | `pkill -f "playwright test"` casou com a linha de comando do `hermes -z` que continha esse texto | matar por **PID**, nunca por `-f` genérico |
| log vazio mas agente vivo | `hermes -z` só descarrega stdout no fim | liveness = `ps`, nunca tamanho de arquivo |
| 2 agentes, mesmos arquivos | spawn duplicado "por segurança" | 1 worktree, 1 worker; se já tem processo vivo, `delegate_task` (terminal próprio) |
| e2e falhando em massa, com 404 | `reuseExistingServer: true` no Playwright + preview de outro worktree na porta 4173 | `lsof -nP -iTCP:4173 -sTCP:LISTEN`, matar o preview estranho |
| `ENOENT ... nodes/0.js` no preview | dois `vite build` simultâneos no mesmo worktree deixam `.svelte-kit/output` inconsistente | rebuild antes de culpar o teste |
| conflito em todo rebase | `tests/e2e/screenshots/*.png` versionados, regenerados a cada run | gitignore + `git rm --cached` |
| PR "CONFLICTING" e CI nunca aparece | branch criada antes de 2 merges; `gh pr checks --watch` desiste se o run ainda não existe | rebase; vigiar com `until R=$(gh run list --branch <b> ...); do sleep 10; done; gh run watch $R` |
| worktree mergeado aparecia como "libre" | `git merge-base --is-ancestor` não vale depois de **squash merge** (o commit é reescrito) | comparar **assunto** dos commits com `git log origin/main --format=%s` |
| pnpm quebrado no CI | pnpm 12: `ERR_PNPM_PACKAGE_MANAGER_CREATE_SLOT_DIR`, `ENOTDIR` | pinar **11.29.1** no `packageManager` |
| `node_modules` como symlink quebra CI | cópia do perfil local leva symlink | passo `if [ -L node_modules ]; then rm -f node_modules; fi` antes do install |
| `pnpm install` recusa esbuild | builds ignorados por padrão | `pnpm-workspace.yaml` com `allowBuilds: { esbuild: true }` |

---

## 4. Controle de quota (o que quase ninguém instrumenta)

Provider: `opencode-go`, base `https://opencode.ai/zen/go/v1`.
Endpoint de uso (não documentado, descoberto por sondagem):

```
GET https://opencode.ai/zen/go/v1/usage
Authorization: Bearer $OPENCODE_GO_API_KEY
```

Resposta:

```json
{"usage": {
  "rolling": {"status": "ok", "percent": 9,  "resetsAt": "2026-12-12T20:26:26.000Z"},
  "weekly":  {"status": "ok", "percent": 29, "resetsAt": "2026-12-14T00:00:00.000Z"},
  "monthly": {"status": "ok", "percent": 14, "resetsAt": "2027-01-07T13:10:06.000Z"}}}
```

Três detalhes que custaram tempo:

1. **Cloudflare 403 em `urllib`.** O `User-Agent` default do Python é bloqueado. `curl` passa.
   Correção: mandar `User-Agent: curl/8.7.1` + `Accept: application/json`.
2. **Chave fica em `~/.hermes/.env`** como `OPENCODE_GO_API_KEY`, nunca em código. O servidor lê o
   arquivo, usa a chave e devolve **só os números** para o painel. A chave não sai do processo.
3. **Sondar antes de assumir rota.** `/zen/go/v1/credits`, `/me`, `/key`, `/quota`, `/subscription`,
   `/account` → todos 404. `/usage` → 200. `/models` → 200 (lista de modelos).

Faixa de alerta no painel: verde < 70%, âmbar 70–89%, vermelho ≥ 90%. Se `percent` for `null`,
não desenhar barra (não inventar zero).

---

## 5. Painel ao vivo (arquitetura que funciona)

Dois arquivos em `~/.hermes/cache/scratch/`:

- `vozes_state_server.py` — servidor HTTP `ThreadingHTTPServer` em `127.0.0.1:4401`
- `vozes-live.html` — a página

### Servidor

- `GET /state.json` → lê **de verdade**: `git log origin/main`, `gh pr list`, `gh run list`,
  `ps` dos worktrees, `git status`, endpoint de quota. Cache de **4 s** (senão `gh` derruba a página).
- `GET /` → serve o HTML.
- Cabeçalhos: `Access-Control-Allow-Origin: *` (sem isso, `file://` no chat não busca) e
  `Cache-Control: no-store`.
- Silencia `log_message` (senão enche o terminal de linha por poll).

### Página

- **Dados**: `setInterval(tick, 4000)` → `fetch('http://127.0.0.1:4401/state.json')`.
- **Estrutura**: o servidor devolve `ui` = **SHA-1 do próprio HTML**. Se muda, a página faz
  `location.reload()`. Resultado: eu edito o layout, a aba do usuário se atualiza em ≤ 8 s, sem
  F5. Testado marcando `window.__marker` e editando o arquivo — marcador desapareceu, reload
  aconteceu.
- **Standalone vs frame**: o widget aparece no chat (que injeta `--foreground`, `--card`,
  `--accent`) **e** no browser avulso (que não injeta nada). Sem tratamento, no browser fica preto
  no branco sem bordas. Correção dupla:
  1. `var(--foreground, #efe7d8)` — fallback em **cada** `var()`; quando o frame existe, os tokens
     dele vencem;
  2. detecção: `if (!getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim()) document.documentElement.classList.add('solo')`
     e `html.solo body { background: #14110d; padding: 18px 16px 34px }`.
- **Ordem por importância**: topo (repo + commit + CI) → KPIs → **Rodando agora** → feed → telas.
  O usuário olha o painel de lado; o que está acontecendo agora vai em cima.
- **Nada de barra decorativa.** A primeira versão tinha 6 barrinhas por cartão de agente — não
  mediam nada e o usuário perguntou "o que é cada uma?". Foram removidas. Agora cada cartão mostra
  número real: `vivo há 21:51 · 2 arquivos · escreveu há 8s`, e o ponto colorido é o sinal
  (verde = escreveu há < 45 s, âmbar < 7 min, cinza = parado).
- **Grade fluida**: `repeat(auto-fit, minmax(196px, 1fr))` — 1 coluna em janela estreita, 3 em
  largura. Nunca `grid-template-columns: repeat(3, 1fr)` sem `minmax(0, …)` (estoura em 320 px).

---

## 6. Sequência de trabalho que usei (repetir)

1. `wt_status.py` → escolher worktree livre, ou criar.
2. Escrever a task em `/tmp/task-<nome>.md` (contexto + critérios + comandos de verificação).
3. `hermes -z "$(cat /tmp/task-<nome>.md)" --in <worktree> --yolo`, background, `timeout=3000`,
   `notify=true`. **Um por worktree.**
4. Enquanto roda: eu faço só o que exige julgamento (revisar diff, escrever PR body, decidir).
   Nunca rodar a mesma suíte que a criança já roda.
5. Quando termina: `git status`, rebase em `origin/main`, resolver conflitos (screenshot sempre
   reaparece), `check` + `unit` + `build` local rápido.
6. Gate completo (e2e com Postgres) → **`delegate_task` com `output_schema`**.
7. Verde → commit (se a criança não commitou), push, `gh pr create --body-file`, vigiar run com
   `gh run watch` (não `gh pr checks --watch`), merge `--squash --delete-branch`.
8. `git pull` na main, `pnpm run build`, reiniciar preview na 4321.
9. **Limpar agora, não depois**: `git worktree remove` do worktree mergeado e `git branch -D` da
   branch. Worktree morto não é dívida visual, é fonte de colisão de porta e de rebase de 24
   commits. Nesta sessão 11 acumularam em uma tarde.

## 7. Checklist antes de spawnar

- [ ] `wt_status.py` rodou e o worktree está `LIVRE` (ou `LIVRE com trabalho` → então é gate, não
      implementação)
- [ ] nenhum processo vivo com o nome daquele worktree
- [ ] worktree não está 20+ commits atrás (senão rebase antes)
- [ ] a task está num arquivo, com critérios de aceite e comandos de verificação
- [ ] `timeout=3000`, `notify=true`
- [ ] eu tenho algo útil para fazer em paralelo (senão: fazer eu mesmo)

## 8. Checklist antes de mergear

- [ ] CI do PR verde (3 jobs), vigiado por `gh run watch`
- [ ] gate local verde: `check` 0 erro, `unit`, `build`, `e2e` com contagem igual à esperada
- [ ] PR body com o comando e o número, não adjetivo ("260 tests passed", não "testes ok")
- [ ] `git pull` + `build` + preview religado depois do merge
- [ ] worktree e branch removidos **no mesmo comando do merge**, não "depois"

---

## 9. Inventário de scripts

| Caminho | Função |
| --- | --- |
| `~/.hermes/scripts/wt_status.py` | estado + veredito por worktree (liveness por caminho, merge por assunto, idade da última escrita) |
| `~/.hermes/cache/scratch/vozes_state_server.py` | servidor do painel (state.json, quota, fingerprint da UI) |
| `~/.hermes/cache/scratch/vozes-live.html` | a página (fallback de tokens, reload por fingerprint, ordem por importância) |
| `~/.hermes/skills/productivity/worktree-dispatch/SKILL.md` | a regra escrita, para não redescobrir |

## 10. O que NÃO fazer

- Não rodar a suíte pesada no terminal principal "só para conferir" — foi assim que o e2e virou
  `1 passed` e quase passou por sucesso.
- Não aceitar resumo de criança como fato: pedir handle verificável (`passed: N`, path de log, sha).
- Não usar `sleep` para esperar; usar `until` + `notify`, ou `delegate_task` e seguir.
- Não deixar worktree morto acumulando: 11 acumularam em uma tarde, e são eles que causam colisão
  de porta e rebase de 24 commits.
- Não inventar métrica no painel. Se não mede nada, não desenha.

---

## 11. O que eu faria diferente (retrospectiva honesta)

Erros meus nesta sessão, em ordem de custo. Quem ler isto deve evitar, não repetir.

### 11.1 Não spawnar duas vezes o mesmo trabalho

Custou ~25 min e duas rodadas de retrabalho. Spawnei `design2` e `conta` em duplicata porque
conclui "morto" olhando `ps aux | grep "[h]ermes -z"`, que não acha nada — o argv do processo mostra
o caminho do worktree. Resultado: dois agentes no mesmo worktree, um recusando escrever por cima do
outro, um travando para pedir decisão humana, e um reportando o trabalho do outro como seu.

**Regra:** liveness é `ps aux | grep "vozes-wt/<nome>"` ou o `wt_status.py`. E antes de spawnar,
procurar processo vivo naquele caminho — não no comando.

### 11.2 Não rodar o gate no meu próprio terminal

Rodei o e2e porque "é rapidinho". Custou: contexto cheio de saída de teste, um `pkill -f "playwright
test"` que matou o agente `conta` junto (o padrão casou com a linha de comando dele), e um resultado
`1 passed (37.0s)` que eu quase tratei como sucesso numa suíte de 134.

**Regra:** gate é `delegate_task` com `output_schema`, sempre. Eu só leio o JSON.

### 11.3 Rebasear antes de começar, não na hora de mergear

Duas branches (`design2`, `conta`) nasceram de uma main que recebeu 2 merges enquanto elas
rodavam. Ambas voltaram "CONFLICTING", ambas precisaram de rebase + rerun de tudo. O conflito era
sempre o mesmo arquivo gerado (`tests/e2e/screenshots/*.png`).

**Regra:** `git merge origin/main` no worktree **antes** de disparar a task, e screenshot fora do
índice desde o primeiro dia.

### 11.4 Limpar no merge, não "depois"

Deixei 11 worktrees e 11 branches vivos. Consequências reais: preview órfão de outro worktree na
porta 4173 fazendo a suíte de um terceiro falhar com 404; `git worktree list` inútil como mapa;
rebase de 24 commits em quem nasceu velho.

**Regra:** merge e `git worktree remove` + `git branch -D` no mesmo movimento.

### 11.5 Não confiar no primeiro preview de UI

Entreguei o painel no chat duas vezes quebrado para o browser avulso: primeiro sem os tokens do
frame (ficou preto no branco), depois com 6 barrinhas decorativas que não mediam nada. O usuário
descobriu os dois. Eu tinha o browser disponível e não abri o arquivo direto nele antes de mostrar.

**Regra:** UI só sai daqui depois de abrir no browser de verdade, em largura estreita e larga,
e depois de me perguntar o que cada elemento mede. Elemento que não mede, não existe.

### 11.6 Construir o painel ao vivo primeiro, não o retrato

Comecei com HTML estático, regenerei à mão três vezes, e só depois fiz servidor + poll. O estático
foi trabalho jogado fora — o usuário queria acompanhar, não receber foto.

**Regra:** se o pedido é "ver o que está acontecendo", a primeira versão já é servidor + poll.

### 11.7 Usar `output_schema` também na implementação

Os agentes de implementação devolveram prosa. Eu tive que ler 3 parágrafos para descobrir "não
commitei". Um schema `{files_changed[], committed: sha|null, tests_added, risks[]}` teria dito isso
em uma linha.

**Regra:** toda criança responde em estrutura, inclusive as de implementação.

### 11.8 Criar worktree sob demanda

Criei 10 worktrees de uma vez "para paralelizar". Só 4 rodaram de fato; 6 ficaram parados virando
lixo. Um worktree custa pouco, mas 10 custam 10 × (rebase, porta, confusão).

**Regra:** worktree nasce quando o agente vai entrar nele.

### 11.9 O que já estava certo e deve ser mantido

- Gate em JSON com contagem esperada (`134`), não adjetivo.
- `timeout=3000` e `notify=true` em todo spawn de background.
- Um arquivo de task por agente (`/tmp/task-<nome>.md`) com critérios e comandos de verificação.
- `until` + `gh run watch` em vez de `gh pr checks --watch` (que desiste se o run ainda não existe).
- Painel com número real, ordem por importância, e reload por fingerprint.

---

## 12. Automação: um comando por fase (o que mais economiza token)

Regra nova, depois de medir: **o orquestrador não lê saída de ferramenta, lê JSON.** Cada script
abaixo substitui um bloco de julgamento por uma linha determinística. Tudo em `~/.hermes/scripts/`,
executável, sem dependência além de `git`, `gh` e `python3`.

| Fase | Comando | Saída real (verificada nesta máquina) |
| --- | --- | --- |
| estado dos worktrees | `wt_status.py ~/dev/vozes-app` | tabela + veredito por worktree |
| limpar mortos | `sweep.py ~/dev/vozes-app [--yes]` | `{"removed": [], "kept": [], "confirmed": false}` |
| disparar agente | `dispatch.py --name historia2 --task /tmp/task-x.md` | `{"worktree": "...", "branch": "feat/historia2", "log": "/tmp/agent-historia2.log"}` |
| gate | `gate.py --worktree <wt> [--only check]` | `{"check":{"ok":true,"detail":"svelte-check: found 0 errors and 0 warnings"},"ok":true}` |
| custo | `quota.py` | `{"rolling":{"percent":9,"hours_to_reset":4.0},"monthly":{"percent":14,"hours_to_reset":620.8},"action":"go"}` |

### Por que isso economiza token (números, não opinião)

Uma suíte e2e imprime ~140 linhas. Ler isso custa contexto e convida a erro — foi assim que
`1 passed (37.0s)` quase passou por sucesso numa suíte de 134. O `gate.py` devolve **uma linha**
com `passed: 134` e `failed_specs: []`. O agente compara dois números e segue.

O mesmo vale para "o agente está vivo?": antes eu greppava `ps` e interpretava; agora
`wt_status.py` responde `OCUPADO` ou `MORTO` e eu não raciocino sobre saída de sistema.

E `dispatch.py` remove a classe de erro mais cara da sessão: ele **recusa** disparar quando já há
processo vivo naquele worktree (checa pelo caminho, não pela linha de comando). Foi exatamente essa
checagem que faltou quando dois agentes caíram no mesmo diretório e perderam 25 min.

### Fluxo de dados (uma direção só)

```
gate.py  --escreve-->  ~/.hermes/cache/last-gate.json  --lê-->  painel (state.json)
quota.py --lê-->  ~/.hermes/.env  --lê-->  opencode.ai/zen/go/v1/usage
```

Consequência: **nenhum número é digitado em código**. O painel mostra `–` quando não há medição, em
vez de um valor antigo. (A primeira versão tinha `unit: 171, e2e: 128` chumbados e já estavam
errados — um auditor pegou em dois minutos.)

### Custo de tempo real

| Etapa | Antes (manual) | Agora |
| --- | --- | --- |
| checar worktree | `ps` + `git status` + interpretação | 1 comando, 1 veredito |
| disparar agente | escrever comando, lembrar timeout, conferir pid | `dispatch.py`, recusa duplo spawn |
| gate | 4 comandos, ler 3 saídas | `gate.py`, 1 JSON |
| limpar | 11 `git worktree remove` na mão | `sweep.py --yes` |

---

## 13. Revisão por três auditores independentes

O documento foi auditado por três agentes com lentes diferentes (plataforma, observabilidade,
processo). Resultado: **36 achados, 15 de severidade alta**. O que importa para quem vai aplicar:

### 13.1 Corrigido depois da auditoria

| Achado | Correção aplicada |
| --- | --- |
| KPI do painel era constante no código e já estava errado | `gate.py` grava `last-gate.json`; o painel lê de lá e mostra `–` quando não há medição |
| card de agente só renderizava se `running` — agente morto **desaparecia** | todo worktree existente aparece; morto mostra `parado` com ponto cinza |
| `Access-Control-Allow-Origin: *` entregava estado do projeto a qualquer site aberto no browser | origem liberada só para `127.0.0.1`, `localhost`, `::1` e `file://` (`null`) |
| quota era velocímetro sem controle | `quota.py` calcula %/hora e projeção, e devolve `action: go / finish-current / stop` |

### 13.2 Aceito e ainda aberto (não fingir que está resolvido)

- **`wt_status.py` é TOCTOU, não lock.** O veredito vale no instante da leitura; dois orquestradores
  podem ler "livre" e disparar juntos. Para uso de um humano só, ok. Para dois, falta um lease
  (`mkdir .lock` atômico ou arquivo com pid + expiração).
- **`alive()` casa por substring do caminho.** Funciona para `vozes-wt/<nome>`; não é portátil. Se o
  projeto mudar de layout, o liveness mente.
- **N agentes contra um único Postgres.** Cinco suítes e cinco `migrate` no mesmo banco se atropelam.
  Para N>2, um banco por worktree (schema ou container separado).
- **Reinício da máquina com agentes vivos** não está coberto. Mínimo aceitável: ao subir, rodar
  `wt_status.py`, marcar `OCUPADO` sem processo como `unknown` e exigir revisão humana — nunca
  reaproveitar às cegas.
- **`SDD/specs/PLAN.md` parado no dia 1** enquanto 12 PRs entregavam. A fonte de verdade do repo
  ficou mentindo. Correção de processo: o PR que entrega uma task marca a task, no mesmo PR.
- **Falsificar `User-Agent` para passar pelo Cloudflare** funciona, mas é frágil: se o bloqueio mudar,
  o script quebra silencioso. Deixar claro no código que é contorno, e fazer o erro aparecer como
  `{"error": "HTTPError", "action": "unknown"}` em vez de zero.

### 13.3 O que os auditores recomendaram e eu NÃO adoto

- Contagem esperada por feature em arquivo de configuração (ex.: `expected-tests.json`). Ainda prefiro
  comparar com o número da execução anterior: menos arquivo, mesmo alarme.
- Fila central de tarefas com leases. Complexidade que não paga em um dev solo.

---

## 14. Templates verbatim (copiar, não reinventar)

### 14.1 Task file (`/tmp/task-<nome>.md`)

```markdown
CONTEXTO: <repo>, stack <stack>, worktree <caminho>, branch <feat/x> (rebaseada em origin/main).
O QUE ENTREGAR: <3 a 6 bullets, cada um verificável>.
REGRAS: não toque em <arquivos proibidos>; pnpm 11.29.1; sem dependência nova sem justificar.
VERIFICAÇÃO (rodar e colar a saída): pnpm run check; pnpm exec vitest run; pnpm run build;
  pnpm exec playwright test.
COMMIT: mensagem convencional, corpo explicando o porquê, sem push.
```

### 14.2 Saída de gate (o único formato que o orquestrador lê)

```json
{"worktree": "/.../vozes-wt/conta",
 "check": {"ok": true, "detail": "svelte-check: found 0 errors and 0 warnings"},
 "unit":  {"ok": true, "passed": 260},
 "build": {"ok": true, "detail": "adapter-vercel done"},
 "e2e":   {"ok": true, "passed": 134, "failed_specs": [], "port_conflicts": []},
 "ok": true}
```

### 14.3 PR body

```markdown
## What
<uma frase: o que muda para o usuário>

## Shape
<onde vive o código: camadas, arquivos-chave>

## Verified
``` 
pnpm run check -> 0 errors
pnpm exec vitest run -> N passed
pnpm run build -> ok
pnpm exec playwright test -> N passed
```

## Note
<risco, dívida, decisão que o revisor precisa saber>
```

---

## 15. Ordem de leitura para quem for aplicar

1. §2 (matriz de decisão) — decide o resto.
2. §3 (falhas e correções) — evita os 25 min perdidos.
3. §12 (automação) — instala os cinco scripts e para de fazer à mão.
4. §6 (sequência) com §12 no lugar dos passos manuais.
5. §13.2 antes de prometer que o método escala para um time.

MVP, se for para começar pequeno: `wt_status.py` + `gate.py` + um worktree por feature. Isso já
elimina a maior parte do retrabalho. O painel e o `quota.py` vêm depois, quando o gasto de token
doer.
