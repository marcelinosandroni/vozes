/**
 * Delete the account — one delete, because the schema already knows what belongs to whom:
 * sessions, settings and progress all reference `profiles` with `on delete cascade`.
 * Deleting the person is therefore the whole operation, not three of them.
 */

import type { UserRepository } from './ports';

export class DeleteAccount {
  constructor(private readonly users: UserRepository) {}

  async execute(userId: string): Promise<void> {
    await this.users.deleteById(userId);
  }
}
