import { beforeEach, describe, expect, it } from 'vitest';
import { SaveProgress } from '$features/conta/application/save-progress';
import { toProfile, type User } from '$features/conta/domain/user';
import { MemoryProgressRepository, emptyStore, type Store } from './fakes';

const NOW = new Date('2026-12-12T12:00:00.000Z');

const USER: User = {
  id: 'user-1',
  email: 'maria@exemplo.com',
  displayName: 'Maria',
  locale: 'pt-BR',
  createdAt: new Date('2026-12-01T09:00:00.000Z')
};

describe('save progress', () => {
  let store: Store;
  let saveProgress: SaveProgress;

  beforeEach(() => {
    store = emptyStore();
    saveProgress = new SaveProgress(new MemoryProgressRepository(store, () => NOW));
  });

  it('writes one row per kind and reference', async () => {
    await saveProgress.execute({
      userId: USER.id,
      kind: 'path',
      ref: 'state',
      payload: { day: 3, returns: 0, lastDate: '2026-12-11' }
    });

    const rows = await saveProgress.list(USER.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      kind: 'path',
      ref: 'state',
      payload: { day: 3, returns: 0, lastDate: '2026-12-11' }
    });
    expect(rows[0].updatedAt).toBe(NOW.toISOString());
  });

  it('updates in place instead of piling up rows', async () => {
    await saveProgress.execute({
      userId: USER.id,
      kind: 'path',
      ref: 'state',
      payload: { day: 1 }
    });
    await saveProgress.execute({
      userId: USER.id,
      kind: 'path',
      ref: 'state',
      payload: { day: 2 }
    });

    const rows = await saveProgress.list(USER.id);
    expect(rows).toHaveLength(1);
    expect(rows[0].payload).toEqual({ day: 2 });
  });

  it('keeps kinds apart: same ref, different kind, is a second row', async () => {
    await saveProgress.execute({ userId: USER.id, kind: 'path', ref: 'state', payload: { a: 1 } });
    await saveProgress.execute({
      userId: USER.id,
      kind: 'station',
      ref: 'state',
      payload: { b: 2 }
    });

    expect(await saveProgress.list(USER.id)).toHaveLength(2);
  });

  it('never crosses between people', async () => {
    await saveProgress.execute({
      userId: 'user-1',
      kind: 'path',
      ref: 'state',
      payload: { day: 1 }
    });
    await saveProgress.execute({
      userId: 'user-2',
      kind: 'path',
      ref: 'state',
      payload: { day: 9 }
    });

    const mine = await saveProgress.list('user-1');
    expect(mine).toHaveLength(1);
    expect(mine[0].payload).toEqual({ day: 1 });
  });
});

describe('export', () => {
  let store: Store;
  let saveProgress: SaveProgress;

  beforeEach(() => {
    store = emptyStore();
    saveProgress = new SaveProgress(new MemoryProgressRepository(store, () => NOW));
  });

  it('produces the documented shape and nothing else', async () => {
    await saveProgress.execute({
      userId: USER.id,
      kind: 'path',
      ref: 'state',
      payload: { day: 7, returns: 1, lastDate: '2026-12-12' }
    });

    const exported = await saveProgress.exportFor(toProfile(USER), NOW);

    expect(Object.keys(exported).sort()).toEqual(['exportedAt', 'progress', 'user']);
    expect(exported.exportedAt).toBe('2026-12-12T12:00:00.000Z');
    expect(exported.user).toEqual({
      id: 'user-1',
      email: 'maria@exemplo.com',
      displayName: 'Maria',
      locale: 'pt-BR',
      createdAt: '2026-12-01T09:00:00.000Z'
    });
    expect(exported.progress).toEqual([
      {
        kind: 'path',
        ref: 'state',
        payload: { day: 7, returns: 1, lastDate: '2026-12-12' },
        updatedAt: NOW.toISOString()
      }
    ]);
  });

  it('is valid JSON a person can keep', async () => {
    const exported = await saveProgress.exportFor(toProfile(USER), NOW);
    const text = JSON.stringify(exported);
    expect(JSON.parse(text)).toEqual(exported);
    expect(text).toContain('"exportedAt"');
  });

  it('carries no hash, no token and no password field', async () => {
    const exported = await saveProgress.exportFor(toProfile(USER), NOW);
    const text = JSON.stringify(exported);

    expect(text).not.toMatch(/password|token|hash/i);
    expect(exported.user).not.toHaveProperty('passwordHash');
  });

  it('exports an empty account as an empty list, not an error', async () => {
    const exported = await saveProgress.exportFor(toProfile(USER), NOW);
    expect(exported.progress).toEqual([]);
  });
});
