/**
 * Every request starts here, and here it is decided who is asking.
 *
 * The cookie is untrusted input: it is hashed, looked up and checked against the clock
 * before `locals.user` is set. A cookie that no longer resolves is cleared, so the browser
 * stops sending a token that cannot work.
 */

import type { Handle } from '@sveltejs/kit';
import { conta } from '$features/conta/container';
import { SESSION_COOKIE } from '$features/conta/domain/session';

export const handle: Handle = async ({ event, resolve }) => {
  const token = event.cookies.get(SESSION_COOKIE);
  event.locals.user = null;

  if (token) {
    const user = await conta().currentUser.execute(token);
    if (user) {
      event.locals.user = user;
    } else {
      event.cookies.delete(SESSION_COOKIE, { path: '/' });
    }
  }

  return resolve(event);
};
