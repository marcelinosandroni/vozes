/**
 * User and profile — pure domain. The types that cross every boundary of this feature,
 * plus the two projections that must never leak a hash.
 */

/** What the database holds for a person. */
export type User = {
  id: string;
  email: string;
  displayName: string | null;
  locale: string;
  createdAt: Date;
};

/** A `User` with the stored hash. It exists only between the repository and the hasher. */
export type UserWithPassword = User & { passwordHash: string };

/** What `event.locals.user` carries: enough to greet, not enough to leak. */
export type SessionUser = {
  id: string;
  email: string;
};

/** What the interface may show. */
export type Profile = {
  id: string;
  email: string;
  displayName: string | null;
  locale: string;
  createdAt: string;
};

export type Credentials = {
  email: string;
  password: string;
};

/** Display name is optional; an e-mail with no name is still an account. */
export function cleanDisplayName(raw: string | null | undefined): string | null {
  const value = (raw ?? '').trim().replace(/\s+/g, ' ');
  if (value === '') return null;
  return value.slice(0, 60);
}

export function toSessionUser(user: Pick<User, 'id' | 'email'>): SessionUser {
  return { id: user.id, email: user.email };
}

/** The public projection: `createdAt` leaves as ISO-8601 so JSON round-trips. */
export function toProfile(user: User): Profile {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    locale: user.locale,
    createdAt: user.createdAt.toISOString()
  };
}
