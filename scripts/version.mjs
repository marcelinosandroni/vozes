#!/usr/bin/env node
/**
 * Writes `src/lib/shared/version.generated.ts` before build and before dev.
 *
 * No CI, no tags, no release process: the version is read from git at build time. The patch is the
 * commit count, so it moves on every commit, and the sha tells two builds of the same version apart.
 * When git is unavailable (a tarball, a shallow clone without history), it falls back to the
 * package.json version and the sha GitHub provides in CI.
 */

import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function git(command, fallback) {
  try {
    return (
      execSync(command, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim() || fallback
    );
  } catch {
    return fallback;
  }
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const base = typeof pkg.version === 'string' && pkg.version.includes('.') ? pkg.version : '0.1.0';

const commits = Number(git('git rev-list --count HEAD', '0')) || 0;
const sha = process.env.GITHUB_SHA?.slice(0, 7) ?? git('git rev-parse --short=7 HEAD', 'local');
const builtAt = new Date().toISOString();

const body = `// Gerado por scripts/version.mjs — não edite à mão.
export const VERSION = ${JSON.stringify({ base, commits, sha, builtAt }, null, 2)} as const;
`;

/**
 * Escreve só quando algo mudou: build que não muda a versão não deve mexer no arquivo, senão o
 * prettier briga com um artefato gerado e o CI fica vermelho por formatação de arquivo que ninguém
 * escreveu à mão.
 */
const destino = join(root, 'src', 'lib', 'shared', 'version.generated.ts');
let anterior = '';
try {
  anterior = readFileSync(destino, 'utf8');
} catch {
  anterior = '';
}
if (anterior !== body) writeFileSync(destino, body);

// Publicado em static/ para o app comparar com o que está aberto na aba e se atualizar sozinho.
writeFileSync(
  join(root, 'static', 'version.json'),
  JSON.stringify({ commits, sha, builtAt }, null, 2) + '\n'
);

console.log(`versão ${base} + ${commits} commits · build ${sha}`);
