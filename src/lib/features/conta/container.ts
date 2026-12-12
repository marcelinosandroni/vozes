/**
 * Wiring for the `conta` slice — the only file that knows which implementation sits
 * behind each port. Routes import use cases from here, never a repository.
 */

import { CurrentUser } from './application/current-user';
import { DeleteAccount } from './application/delete-account';
import { SaveProgress } from './application/save-progress';
import { SignIn } from './application/sign-in';
import { SignOut } from './application/sign-out';
import { SignUp } from './application/sign-up';
import { PostgresProgressRepository } from './infrastructure/postgres-progress-repository';
import { PostgresSessionRepository } from './infrastructure/postgres-session-repository';
import { PostgresUserRepository } from './infrastructure/postgres-user-repository';
import { ScryptPasswordHasher } from './infrastructure/scrypt-hasher';

export type Conta = {
  signUp: SignUp;
  signIn: SignIn;
  signOut: SignOut;
  saveProgress: SaveProgress;
  deleteAccount: DeleteAccount;
  currentUser: CurrentUser;
};

let wired: Conta | null = null;

/** Created once per process: the repositories hold no state, the pool is shared. */
export function conta(): Conta {
  if (wired === null) {
    const users = new PostgresUserRepository();
    const sessions = new PostgresSessionRepository();
    const progress = new PostgresProgressRepository();
    const hasher = new ScryptPasswordHasher();

    wired = {
      signUp: new SignUp(users, sessions, hasher),
      signIn: new SignIn(users, sessions, hasher),
      signOut: new SignOut(sessions),
      saveProgress: new SaveProgress(progress),
      deleteAccount: new DeleteAccount(users),
      currentUser: new CurrentUser(sessions, users)
    };
  }

  return wired;
}

/** Tests swap the whole slice; production never calls this. */
export function setConta(next: Conta | null): void {
  wired = next;
}
