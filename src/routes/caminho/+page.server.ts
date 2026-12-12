/**
 * /caminho, server half. The path is local-first: a person who never signs in still walks
 * it. When there is a session, the same page reads and writes the row instead, so the
 * progress follows the person and a deleted account actually deletes it.
 */

import { fail } from '@sveltejs/kit';
import { conta } from '$features/conta/container';
import type { Actions, PageServerLoad } from './$types';

/** One row per person: the latest state of the walk. */
const PATH_KIND = 'path' as const;
const PATH_REF = 'caminho';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user) return { signedIn: false, progress: null };

  const records = await conta().saveProgress.list(locals.user.id);
  const record = records.find((item) => item.kind === PATH_KIND && item.ref === PATH_REF);

  return { signedIn: true, progress: record?.payload ?? null };
};

function wholeNumber(value: FormDataEntryValue | null, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return Math.trunc(parsed);
}

function dayKey(value: FormDataEntryValue | null): string | null {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export const actions: Actions = {
  save: async ({ request, locals }) => {
    if (!locals.user) return fail(401, { message: 'Entre para guardar o progresso na conta.' });

    const form = await request.formData();
    const silenceUntil = dayKey(form.get('silenceUntil'));
    const silenceDays = wholeNumber(form.get('silenceDays'), 0);

    await conta().saveProgress.execute({
      userId: locals.user.id,
      kind: PATH_KIND,
      ref: PATH_REF,
      payload: {
        day: wholeNumber(form.get('day'), 0),
        returns: wholeNumber(form.get('returns'), 0),
        lastDate: dayKey(form.get('lastDate')),
        silence: silenceUntil && silenceDays > 0 ? { days: silenceDays, until: silenceUntil } : null
      }
    });

    return { saved: true };
  }
};
