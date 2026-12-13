/**
 * The version the header shows.
 *
 * There is no release pipeline yet, so the number comes from the repository itself: the patch is
 * the commit count, which ticks by one on every commit, and `build` is the short sha plus the date
 * the bundle was produced. That way two builds of the same version are still told apart.
 */

export type VersionInfo = {
  base: string;
  commits: number;
  sha: string;
  builtAt: string;
};

export function formatVersion(info: VersionInfo): string {
  const [major, minor] = info.base.split('.');
  return `v${major}.${minor}.${info.commits}`;
}

export function formatBuild(info: VersionInfo): string {
  return info.sha.slice(0, 7);
}

/** `12/dez 18:04` — local, because this badge is for whoever is looking at the screen. */
export function formatBuiltAt(info: VersionInfo): string {
  const date = new Date(info.builtAt);
  if (Number.isNaN(date.getTime())) return 'data desconhecida';
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}
