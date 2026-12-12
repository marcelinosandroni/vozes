/**
 * /conta — who you are, what is stored, and the three things you may do with it:
 * download it, sign out, or delete it.
 *
 * The download is `GET /conta/dados` (a browser can only save a file it receives as a
 * response). Sign-out and delete are form actions, so both work without JavaScript.
 */

import { redirect } from '@sveltejs/kit';
import { conta } from '$features/conta/container';
import { SESSION_COOKIE } from '$features/conta/domain/session';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user) redirect(303, '/entrar?de=%2Fconta');

  const profile = await conta().currentUser.profile(locals.user.id);
  // The session resolved but the row is gone: sign the browser out instead of looping.
  if (profile === null) redirect(303, '/entrar');

  return {
    profile,
    progress: await conta().saveProgress.list(locals.user.id)
  };
};

export const actions: Actions = {
  signOut: async ({ cookies }) => {
    await conta().signOut.execute(cookies.get(SESSION_COOKIE));
    cookies.delete(SESSION_COOKIE, { path: '/' });
    redirect(303, '/');
  },

  delete: async ({ locals, cookies }) => {
    if (!locals.user) redirect(303, '/entrar');

    await conta().deleteAccount.execute(locals.user.id);
    cookies.delete(SESSION_COOKIE, { path: '/' });
    redirect(303, '/');
  }
};
