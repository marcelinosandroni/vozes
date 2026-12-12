/**
 * /entrar — sign in and sign up, both as form actions over the same use cases.
 *
 * The password never leaves this function except into the hasher: it is not stored in
 * the returned data, not in the URL (the form method is POST), and not in a log line.
 */

import { fail, redirect } from '@sveltejs/kit';
import { conta } from '$features/conta/container';
import { SESSION_COOKIE, sessionCookieOptions } from '$features/conta/domain/session';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
  if (locals.user) redirect(303, nextPath(url.searchParams.get('de')));

  return {
    tab: url.searchParams.get('aba') === 'criar' ? ('criar' as const) : ('entrar' as const)
  };
};

function nextPath(target: string | null): string {
  // Only a same-site path is a safe place to land after signing in.
  if (!target || !target.startsWith('/') || target.startsWith('//')) return '/conta';
  return target;
}

function cookieSecure(url: URL): boolean {
  return url.protocol === 'https:';
}

export const actions: Actions = {
  signIn: async ({ request, cookies, url }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '');
    const password = String(form.get('password') ?? '');

    const result = await conta().signIn.execute({ email, password });
    if (!result.ok) {
      // The e-mail comes back so the field is not empty; the password never does.
      return fail(400, { tab: 'entrar' as const, email, message: result.message });
    }

    cookies.set(SESSION_COOKIE, result.session.token, sessionCookieOptions(cookieSecure(url)));
    redirect(303, nextPath(url.searchParams.get('de')));
  },

  signUp: async ({ request, cookies, url }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '');
    const password = String(form.get('password') ?? '');
    const displayName = String(form.get('displayName') ?? '');

    const result = await conta().signUp.execute({ email, password, displayName });
    if (!result.ok) {
      return fail(400, {
        tab: 'criar' as const,
        email,
        displayName,
        field: result.error,
        message: result.message
      });
    }

    cookies.set(SESSION_COOKIE, result.session.token, sessionCookieOptions(cookieSecure(url)));
    redirect(303, nextPath(url.searchParams.get('de')));
  }
};
