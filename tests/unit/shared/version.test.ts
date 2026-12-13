import { describe, expect, it } from 'vitest';
import { formatBuild, formatBuiltAt, formatVersion } from '$shared/version';

const info = {
  base: '0.4.0',
  commits: 137,
  sha: 'abc1234deadbeef',
  builtAt: '2026-12-13T01:34:00.000Z'
};

describe('formatVersion', () => {
  it('takes major and minor from the package and the patch from the commit count', () => {
    expect(formatVersion(info)).toBe('v0.4.137');
  });

  it('moves when a commit happens, with no release step', () => {
    expect(formatVersion({ ...info, commits: 138 })).toBe('v0.4.138');
  });
});

describe('formatBuild', () => {
  it('keeps seven characters, so two builds of one version are distinguishable', () => {
    expect(formatBuild(info)).toBe('abc1234');
  });

  it('does not throw on a short or unusual sha', () => {
    expect(formatBuild({ ...info, sha: 'local' })).toBe('local');
  });
});

describe('formatBuiltAt', () => {
  it('renders in pt-BR and survives a broken date', () => {
    expect(formatBuiltAt(info)).toMatch(/\d{2}\/\d{2}|\d{2} de/);
    expect(formatBuiltAt({ ...info, builtAt: 'nem data' })).toBe('data desconhecida');
  });
});
