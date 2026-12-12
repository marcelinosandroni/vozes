// See https://svelte.dev/docs/kit/types#app
declare global {
  namespace App {
    interface Locals {
      /**
       * The signed-in person, resolved from the session cookie in `hooks.server.ts`.
       * Two fields, on purpose: a route that needs more asks a use case.
       */
      user: { id: string; email: string } | null;
    }
  }
}

export {};
