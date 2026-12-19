# GOAL — Repaginar o fluxo inteiro do vozes e fazer a estrela ser de verdade

Você é o executor deste goal. Trabalhe em branch própria a partir de `develop`/`main` do repo
`~/dev/vozes-app` (SvelteKit + three.js). **Nunca** toque em `main`, deploy, Vercel ou no peer `ec2`.
Commit pequeno, mensagem dizendo o porquê. Ao final, PR aberto e CI verde.

## Regra que vale acima de todas

Verde não é opinião minha: é comando que roda. Nada de frouxidão para passar — **proibido** apagar
teste, afrouxar `expect`, aumentar timeout ou marcar `skip` para ficar verde. Se um teste antigo está
errado, corrija o teste **e** diga no commit por que ele estava errado. Se algo não funciona, escreva
`NÃO FUNCIONA: <o quê> <evidência>` no relatório; entregar mentira é pior que entregar falha.

## Parte 1 — A estrela (prioridade máxima)

Arquivos: `src/lib/shared/ui/Spirit.svelte`, `src/lib/shared/spirit/motion.ts`,
`src/lib/shared/spirit/art.ts`. Já existe `?espirito=<ação>` que congela uma ação para inspeção — use
e mantenha.

### 1.1 Estrela em repouso mais realista

Hoje é halo + spikes dourados. Tem que ler como **luz**, não adesivo:

- núcleo branco quase sem borda, halo creme, poeira dourada morrendo em zero na borda;
- spikes de difração: dois longos no eixo, quatro curtos a 45°, comprimento desigual;
- cintilação sutil (variação de 6–10% de alpha, 2–4 s, sem piscar);
- nada de saturação chapada; o ouro só aparece longe do centro.

### 1.2 Cometa: cabeça na frente, cauda atrás — provado por máquina

O bug que o dono viu: às vezes a cauda vai na frente. A rotação não pode ser "confiada", tem que ser
**medida**.

- A textura do cometa aponta para +x com a cabeça em `w*0.86`; a rotação aplicada é
  `headingOf(state, aspect)`.
- Crie o teste que faltava: para 8 direções (E, NE, N, NW, W, SW, S, SE), projete a posição da
  **cabeça** e da **ponta da cauda** no espaço da tela e asserte que
  `dot(cabeça − cauda, velocidade) > 0` e que a cabeça está à frente do centro do sprite.
  Esse teste tem que **falhar** no código atual se houver inversão — se ele passar de primeira,
  prove que ele pega o erro injetando a inversão uma vez e revertendo.
- Correção esperada se falhar: sinal do eixo y (tela tem y para baixo) e/ou offset da cabeça na
  textura. Não "gire 180° e reze".
- A cauda deve **esticar** na direção oposta ao movimento e encurtar quando desacelera; comprimento
  proporcional à velocidade, com mínimo legível.
- Ler as unidades erradas do teste existente (`tests/unit/shared/spirit.test.ts`) e corrigir os
  nomes `up`/`down` que estão trocados — eles hoje chamam de "down" um movimento para cima.

### 1.3 Anjinho que **faz** alguma coisa

Hoje ele para e "aponta". Tem que agir, e agir de um jeito que o usuário perceba e possa responder:

- **Arco e flecha de verdade**: braço do arco desenhado, flecha saindo, voo com leve curva.
- A flecha **mira um alvo real da página**: um elemento com `data-spirit-target` (link de navegação,
  botão de ação, cartão de sugestão). O alvo não pode ser espaço vazio.
- Quando a flecha crava, o alvo pulsa uma vez (`data-spirit-hit="<ação>"` por 900 ms) e a dica escrita
  aparece perto dele. Se não existir nenhum `data-spirit-target` na viewport, a ação `shoot` não é
  sorteada — e isso é testado.
- Acessibilidade: o espírito é decoração (`aria-hidden`), então **nada** de interação exclusiva nele.
  A flecha só destaca um alvo que já é focável e clicável por teclado.
- `prefers-reduced-motion: reduce` → estrela parada, sem ações, sem pulso. Testado.

### 1.4 De 5 a 10 ações fofas e engraçadas (além das atuais)

Manter as que existem (`point, shoot, hearts, fade, teleport, abduct, wave, bounce, sleep, blink`) e
somar pelo menos cinco novas, todas com desenho + movimento + som de cena (não precisa áudio):
`blow-kiss` (coraçãozinho saindo e crescendo), `sneeze` (espirra e sai um brilho, quase cai),
`juggle` (malabar com três mini-estrelas), `spin` (gira e fica tonto), `hide` (se esconde atrás da
borda e reaparece do outro lado), `high-five` (estica a mão pro usuário), `yawn` (bocejo com
estrelinha), `hiccup` (pulinho involuntário). Escolha no máximo 8; cada uma:

- duração em `ACTION_MS`;
- sorteio **sem repetir a mesma ação duas vezes seguidas** e com peso (nada de 90% numa só);
- observável por `data-spirit-action` + `data-spirit-action-phase` (`enter|act|exit`);
- congelável por `?espirito=<ação>`;
- teste unitário da lógica e teste e2e de que a ação aparece, muda de fase e termina limpa.

### 1.5 Orçamento de desempenho (não pode piorar)

Um contexto WebGL, DPR ≤ 1.75, **zero alocação por frame** (pool fixo de sprites), loop pausado com
aba oculta ou reduced-motion. Entregue teste que conta canvas no `host`, confere o DPR aplicado e
prova que nada novo é criado durante 5 s de animação.

## Parte 2 — O fluxo inteiro do app

Rotas: `hoje`, `historia`, `vozes`, `orar`, `biblioteca`, `perguntas`, `caminho`, `jornada`,
`jornadas`, `memorizar`, `lectio`, `conta`, `ajustes`, `espirito`, `ajuda`, `entrar`.

Consertar o que está feio e o que está quebrado, nesta ordem de valor:

1. **Consistência**: escala tipográfica, espaçamento, raio, sombra e cor de estado iguais em todas as
   telas (tokens, não valores soltos). Um `<h1>` por tela, ordem de headings correta.
2. **Estados que faltam**: vazio, carregando, erro, offline, "sem resultado". Hoje várias telas
   assumem que há conteúdo.
3. **Navegação**: rail no desktop, disclosure abaixo de 860 px — abrir/fechar com teclado, foco
   preso no menu aberto, `aria-current` na rota ativa, Esc fecha.
4. **Formulários e conversa**: foco visível (nunca `outline: none` sem substituto), erro perto do
   campo, Enter envia e Shift+Enter quebra linha, botão desabilitado explica por quê.
5. **Mobile**: zero overflow horizontal em 320 px, alvos ≥ 44 px, nada cortado pelo notch.
6. **Contraste**: AA em texto normal e em texto sobre o fundo quente; medir, não achar.
7. **Movimento**: nada anima sem necessidade; transições ≤ 200 ms; tudo respeita reduced-motion.

## Parte 3 — Cobertura e análise visual crítica (isto é o que garante que funciona)

- **Unit** para toda lógica pura nova (sorteio sem repetição, pesos, heading, fases, alvo da flecha).
- **e2e** por ação do espírito, por rota, por estado vazio/erro, e por fluxo: escolher voz → ouvir →
  conversar → recusar sem citação; história → estação → voltar; jornada → cena → áudio.
- **Análise visual de máquina** (sem snapshot frágil pixel-a-pixel): para cada tela e cada ação,
  capture PNG em 3 larguras (320, 768, 1280) e asserte métricas objetivas: cobertura de tinta na
  região do espírito > 0, centroide da cabeça do cometa à frente do centroide da cauda, alvo da
  flecha dentro da viewport e sobre um elemento focável, nenhuma região com overflow, contraste
  calculado ≥ 4.5.
- **Análise visual crítica (humana, escrita)**: `docs/design/revisao.md` com uma seção por tela,
  veredito (`bom` / `fraco: <motivo>`), o defeito específico e o que foi mudado. Proibido adjetivo
  solto: cada linha aponta elemento, medida ou arquivo.
- Galeria de capturas em `docs/design/capturas/` para o dono conferir sem rodar nada.

## Critério de aceite (comandos, não opinião)

```bash
pnpm run check                     # 0 erros
pnpm exec vitest run               # tudo verde
pnpm exec playwright test          # tudo verde, desktop + phone
pnpm run lint                      # prettier limpo
```

Mais: CI verde no PR, `docs/design/revisao.md` preenchido, galeria de capturas, e o teste de
cabeça-do-cometa provando que **falha** quando a orientação é invertida.

## Fora de escopo

Deploy, Vercel, DNS, peer `ec2`, mudar conteúdo teológico, renomear rotas, mexer em `DATABASE_URL`,
qualquer coisa que dependa de rede externa.
