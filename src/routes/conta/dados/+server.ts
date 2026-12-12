/**
 * GET /conta/dados — the export.
 *
 * A download in SvelteKit is a `GET` with `Content-Disposition`, not a form action: since
 * SvelteKit 2 an action may only return a plain object or `fail()`, and a browser cannot
 * save a JSON body it never receives as a file. So the export lives here and the account
 * page links to it.
 */

import { error } from '@sveltejs/kit';
import { conta } from '$features/conta/container';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) error(401, 'Entre para baixar seus dados.');

  const profile = await conta().currentUser.profile(locals.user.id);
  if (profile === null) error(401, 'Entre para baixar seus dados.');

  const document = await conta().saveProgress.exportFor(profile);

  return new Response(JSON.stringify(document, null, 2), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': 'attachment; filename="vozes-dados.json"',
      // Personal data is never worth a cache entry.
      'cache-control': 'no-store'
    }
  });
};
