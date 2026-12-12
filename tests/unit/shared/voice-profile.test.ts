import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE, pickVoice, profileFor } from '$shared/audio/voice-profile';
import { VOICES } from '$features/vozes/domain/voices';

describe('profileFor', () => {
  it('gives every voice in the choir a distinct profile', () => {
    const seen = new Set<string>();
    for (const voice of VOICES) {
      const profile = profileFor(voice.id);
      const signature = `${profile.rate}/${profile.pitch}`;
      expect(profile.greet.length).toBeGreaterThan(0);
      expect(seen.has(signature), `${voice.id} repeats another profile`).toBe(false);
      seen.add(signature);
    }
  });

  it('keeps rate and pitch inside what speechSynthesis accepts', () => {
    for (const voice of VOICES) {
      const { rate, pitch } = profileFor(voice.id);
      expect(rate).toBeGreaterThanOrEqual(0.5);
      expect(rate).toBeLessThanOrEqual(2);
      expect(pitch).toBeGreaterThanOrEqual(0);
      expect(pitch).toBeLessThanOrEqual(2);
    }
  });

  it('falls back to a neutral profile for an unknown id', () => {
    expect(profileFor('melquisedeque')).toEqual(DEFAULT_PROFILE);
  });
});

describe('pickVoice', () => {
  it('prefers Brazilian Portuguese', () => {
    expect(pickVoice([{ lang: 'en-US' }, { lang: 'pt-PT' }, { lang: 'pt-BR' }])).toEqual({
      lang: 'pt-BR'
    });
  });

  it('accepts any Portuguese when there is no Brazilian one', () => {
    expect(pickVoice([{ lang: 'en-US' }, { lang: 'pt-PT' }])).toEqual({ lang: 'pt-PT' });
  });

  it('returns null when there is no Portuguese at all', () => {
    expect(pickVoice([{ lang: 'en-US' }])).toBeNull();
  });
});
