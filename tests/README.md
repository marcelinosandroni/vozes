# Regras de teste que já custaram tempo

Cada linha aqui nasceu de um teste que ficou vermelho por motivo errado, ou que passou escondendo um
defeito. Não são preferências: são cicatrizes.

## 1. Áudio não se prova escutando a rede

`page.on('response')` de `<audio>` é corrida — o navegador pede por faixa, serve do cache, e o evento
às vezes não chega na página. Já deu teste que passava sozinho e falhava no conjunto.

Use `tests/e2e/support/clip.ts`:

```ts
await expectClipServed(request, '/vozes/j-01-arbusto-a.mp3'); // 200 ou 206 + content-type audio
await expectClipPlaying(page, '/vozes/j-01-arbusto-a.mp3');   // data-clip="playing <path>"
```

O player registra em `document.documentElement.dataset.clip` o que fez: `playing`, `ended`,
`blocked <NomeDoErro>`, `error <código>`. Silêncio vira informação.

## 2. Voz nova que não é personagem precisa se declarar

`VOICE_PROFILES` tem convite e narrador, que não são gente. A bijeção com `VOICES` é conferida por
teste, então declare em `NON_CHARACTER_VOICES` (`src/lib/features/vozes/domain/voice-profiles.ts`).
Sem isso, dois testes quebram com mensagem confusa — e a mensagem é o defeito.

## 3. Efeito visual publica o que desenhou

Um mapa de grão escuro multiplicou as dunas e a cena inteira saiu preta. Nenhum teste pegou; eu vi
depois, olhando.

Regra: todo material crítico publica um número no host (`data-grain-luma`, `data-flames`,
`data-dunes`) e `tests/e2e/jornada-cena.spec.ts` cobra. Se o efeito não pode ser medido, o defeito
volta em silêncio.

## 4. Duração é medida, nunca estimada

`beat.seconds` vem do arquivo gerado. `tests/unit/features/jornada/clips.test.ts` confere existência,
tamanho e duração real (ffprobe, folga de 0,5 s). Sem ffprobe no ambiente, o teste de existência
continua valendo.

## 5. Voz gerada guarda a receita

Quem grava voz registra em `voice-profiles.json`: semente, parâmetros do modelo, snapshot, hash da
referência, hash do texto, hash do WAV e `reproducible`. `--verify` sintetiza duas vezes e compara.
Sem semente, `gen_from_profiles.py` recusa rodar.
