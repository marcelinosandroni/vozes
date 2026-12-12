/**
 * Save progress — and read it back, including the export a person is owed.
 *
 * The payload is opaque here on purpose: the path writes `{ day, returns, lastDate }`,
 * a journey will write something else, and neither forces this file to change.
 */

import { toProgressJson, type ProgressKind, type ProgressRecordJson } from '../domain/progress';
import { type Profile } from '../domain/user';
import type { ProgressRepository } from './ports';

export type SaveProgressInput = {
  userId: string;
  kind: ProgressKind;
  ref: string;
  payload: Record<string, unknown>;
};

export type ProgressExport = {
  exportedAt: string;
  user: Profile;
  progress: ProgressRecordJson[];
};

export class SaveProgress {
  constructor(private readonly progress: ProgressRepository) {}

  async execute(input: SaveProgressInput): Promise<ProgressRecordJson> {
    const saved = await this.progress.save({
      userId: input.userId,
      kind: input.kind,
      ref: input.ref,
      // A payload that is not a plain object is not worth an error: it becomes `{}`.
      payload: isRecord(input.payload) ? input.payload : {}
    });

    return toProgressJson(saved);
  }

  async list(userId: string): Promise<ProgressRecordJson[]> {
    const records = await this.progress.listByUser(userId);
    return records.map(toProgressJson);
  }

  /** Everything this app knows about a person, in one document they can keep. */
  async exportFor(profile: Profile, now: Date = new Date()): Promise<ProgressExport> {
    return {
      exportedAt: now.toISOString(),
      user: profile,
      progress: await this.list(profile.id)
    };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
