/**
 * Progress — pure domain. What a person did, in the smallest shape that still means
 * something: a kind, a reference and an opaque payload the feature that owns it decides.
 *
 * `path` is the only kind this round writes; the rest are declared because the table
 * already accepts them and the export must be stable when they arrive.
 */

export type ProgressKind = 'station' | 'journey' | 'verse' | 'prayer' | 'lectio' | 'path';

export const PROGRESS_KINDS: ProgressKind[] = [
  'station',
  'journey',
  'verse',
  'prayer',
  'lectio',
  'path'
];

export type ProgressRecord = {
  kind: ProgressKind;
  ref: string;
  payload: Record<string, unknown>;
  updatedAt: Date;
};

export type ProgressRecordJson = {
  kind: ProgressKind;
  ref: string;
  payload: Record<string, unknown>;
  updatedAt: string;
};

export function isProgressKind(value: string): value is ProgressKind {
  return (PROGRESS_KINDS as string[]).includes(value);
}

/** The payload is whatever the owning feature wrote — never an error, always a record. */
export function readPayload(raw: unknown): Record<string, unknown> {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return raw as Record<string, unknown>;
}

export function toProgressJson(record: ProgressRecord): ProgressRecordJson {
  return {
    kind: record.kind,
    ref: record.ref,
    payload: record.payload,
    updatedAt: record.updatedAt.toISOString()
  };
}
