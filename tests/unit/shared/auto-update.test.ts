import { describe, expect, it } from 'vitest';
import { isNewer, isSafeToReload } from '$shared/auto-update';

const running = { commits: 35, sha: 'abc1234' };

describe('isNewer', () => {
  it('says yes when the published build is a different, later commit', () => {
    expect(isNewer(running, { commits: 36, sha: 'def5678' })).toBe(true);
  });

  it('says no when the sha is the same, even with a new timestamp', () => {
    expect(isNewer(running, { commits: 36, sha: 'abc1234', builtAt: '2026-12-13T02:00:00Z' })).toBe(
      false
    );
  });

  it('never reloads on missing information', () => {
    expect(isNewer(running, null)).toBe(false);
    expect(isNewer(running, { commits: 0, sha: '' })).toBe(false);
  });

  it('ignores a build that is older than the one running', () => {
    expect(isNewer(running, { commits: 12, sha: 'aaa1111' })).toBe(false);
  });
});

describe('isSafeToReload', () => {
  const doc = (opts: { tag?: string; dialog?: boolean; hidden?: boolean }) =>
    ({
      activeElement: { tagName: opts.tag ?? 'BODY', isContentEditable: false },
      hidden: opts.hidden ?? false,
      querySelector: () => (opts.dialog ? {} : null)
    }) as unknown as Document;

  it('reloads when the page is idle', () => {
    expect(isSafeToReload(doc({}))).toBe(true);
  });

  it('waits while someone is typing', () => {
    expect(isSafeToReload(doc({ tag: 'INPUT' }))).toBe(false);
    expect(isSafeToReload(doc({ tag: 'TEXTAREA' }))).toBe(false);
  });

  it('waits while a dialog is open', () => {
    expect(isSafeToReload(doc({ dialog: true }))).toBe(false);
  });

  it('waits while the tab is hidden', () => {
    expect(isSafeToReload(doc({ hidden: true }))).toBe(false);
  });
});
