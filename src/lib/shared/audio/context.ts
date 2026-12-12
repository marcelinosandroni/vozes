import { getContext, setContext } from 'svelte';
import type { createSound } from './sound.svelte';

export type Sound = ReturnType<typeof createSound>;

const KEY = Symbol('vozes-sound');

export function provideSound(sound: Sound) {
  setContext(KEY, sound);
  return sound;
}

export function useSound(): Sound | null {
  return getContext<Sound | null>(KEY) ?? null;
}
