/**
 * Does the tab need to reload?
 *
 * Pure so it can be tested: the component only owns the polling and the reload, the decision is
 * here. `null` means "no information yet", which must never trigger a reload — a failed fetch is not
 * a new version.
 */
export type Build = { commits: number; sha: string; builtAt?: string };

export function isNewer(running: Build, published: Build | null): boolean {
  if (!published || !published.sha) return false;
  if (published.sha === running.sha) return false;
  // commit count is the ordering we show in the header; a rebuilt same-commit bundle is not newer
  return published.commits >= running.commits;
}

/** A dialog or a half-typed sentence should not be blown away by a reload. */
export function isSafeToReload(doc: Document): boolean {
  const active = doc.activeElement;
  const tag = active?.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return false;
  if ((active as HTMLElement | null)?.isContentEditable) return false;
  if (doc.querySelector('dialog[open]')) return false;
  return !doc.hidden;
}
