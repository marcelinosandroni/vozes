import { createAmbient, type AmbientHandle } from './ambient';
import { profileFor, pickVoice, type VoiceProfile } from './voice-profile';
import { clipFor, INVITE_CLIP } from './clips';
import { createYouTubeBed, type YouTubeBed } from './youtube';

const SOUND_KEY = 'vozes.sound';
const INVITED_KEY = 'vozes.sound.invited';

export type SpeechOptions = {
  text: string;
  voiceId?: string;
  onEnd?: () => void;
};

/**
 * The single audio owner of the app. Everything that makes noise goes through here, so the
 * ambient bed can duck under a voice and come back without two components fighting.
 */
export function createSound(initialEnabled: boolean) {
  let enabled = $state(initialEnabled);
  let speaking = $state(false);
  let ambient: AmbientHandle | null = null;
  let bed: YouTubeBed | null = null;
  let bedMode = $state<'youtube' | 'synth'>('youtube');
  let synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
  let systemVoice: SpeechSynthesisVoice | null = null;

  function context(): AudioContext | null {
    if (typeof AudioContext === 'undefined') return null;
    return new AudioContext();
  }

  function ensureAmbient() {
    if (ambient) return;
    const ctx = context();
    if (!ctx) return;
    void ctx.resume();
    ambient = createAmbient(ctx);

    // The state is mirrored on <html> so a test — or a person with devtools — can tell whether
    // the graph is actually running, instead of trusting that a click was enough.
    const mirror = () => {
      document.documentElement.dataset.audio = ctx.state;
    };
    ctx.addEventListener('statechange', mirror);
    mirror();

    // Browsers reject resume() when the call is not backed by a trusted gesture (a script
    // clicking a button does not count). Retry on the next real pointer or key press.
    if (ctx.state !== 'running') {
      const retry = () => {
        void ctx.resume();
        document.removeEventListener('pointerdown', retry);
        document.removeEventListener('keydown', retry);
      };
      document.addEventListener('pointerdown', retry, { once: true });
      document.addEventListener('keydown', retry, { once: true });
    }
  }

  function persist(next: boolean) {
    enabled = next;
    try {
      localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
    } catch {
      /* storage blocked: the choice lives only in this session */
    }
  }

  function loadVoice() {
    if (!synth || systemVoice) return;
    const available = synth.getVoices();
    systemVoice = pickVoice(available) as SpeechSynthesisVoice | null;
  }

  /**
   * Plays a recorded clip. The clips are the real thing — a synthesizer reads the words, but it
   * does not carry the desert in Moisés or the exhaustion in Jó.
   */
  function playClip(src: string, onEnd?: () => void): boolean {
    if (typeof Audio === 'undefined') return false;
    try {
      const audio = new Audio(src);
      audio.preload = 'auto';
      speaking = true;
      ambient?.duck();
      bed?.duck();
      const done = () => {
        speaking = false;
        ambient?.unduck();
      bed?.unduck();
        onEnd?.();
      };
      audio.onended = done;
      audio.onerror = done;
      void audio.play().catch(done);
      return true;
    } catch {
      return false;
    }
  }

  function speakWithSynth({ text, voiceId, onEnd }: SpeechOptions) {
    if (!text) return;
    const profile: VoiceProfile = profileFor(voiceId ?? '');
    loadVoice();
    if (!synth) {
      onEnd?.();
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (systemVoice) utterance.voice = systemVoice;
    utterance.lang = systemVoice?.lang ?? 'pt-BR';
    utterance.rate = profile.rate;
    utterance.pitch = profile.pitch;
    speaking = true;
    ambient?.duck();
      bed?.duck();
    utterance.onend = () => {
      speaking = false;
      ambient?.unduck();
      bed?.unduck();
      onEnd?.();
    };
    utterance.onerror = () => {
      speaking = false;
      ambient?.unduck();
      bed?.unduck();
      onEnd?.();
    };
    synth.speak(utterance);
  }

  /** A voice by id: the clip when it exists, the synthesizer when it does not. */
  function speakAs(voiceId: string, text?: string, onEnd?: () => void): void {
    const clip = clipFor(voiceId);
    if (clip && playClip(clip, onEnd)) return;
    speakWithSynth({ text: text ?? '', voiceId, onEnd });
  }

  /** The first-visit invitation, in the recorded voice. */
  function speakInvite(text: string, onEnd?: () => void): void {
    if (playClip(INVITE_CLIP, onEnd)) return;
    speakWithSynth({ text, voiceId: 'tome', onEnd });
  }

  return {
    get enabled() {
      return enabled;
    },
    get speaking() {
      return speaking;
    },
    /** `youtube` while the worship bed plays, `synth` once it gave up. */
    get bedMode() {
      return bedMode;
    },

    /** Called from a real user gesture: browsers refuse audio before one. */
    start() {
      ensureAmbient();
      ambient?.start();
      // The worship bed comes first; the synthesised pad stays muted underneath as a stand-in for
      // when YouTube is blocked, offline, or refuses autoplay.
      ambient?.setVolume(0.01);
      bed = createYouTubeBed({
        onFallback: () => {
          bedMode = 'synth';
          ambient?.setVolume(0.085);
        }
      });
      bed.start();
      bedMode = 'youtube';
      persist(true);
    },
    stop() {
      bed?.stop();
      bed = null;
      ambient?.stop();
      persist(false);
    },
    toggle() {
      if (enabled) this.stop();
      else this.start();
    },

    playClip,
    speakAs,
    speakInvite,

    speak({ text, voiceId, onEnd }: SpeechOptions) {
      if (!text) return;
      const profile: VoiceProfile = profileFor(voiceId ?? '');
      loadVoice();
      if (!synth) {
        onEnd?.();
        return;
      }
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (systemVoice) utterance.voice = systemVoice;
      utterance.lang = systemVoice?.lang ?? 'pt-BR';
      utterance.rate = profile.rate;
      utterance.pitch = profile.pitch;
      speaking = true;
      ambient?.duck();
      bed?.duck();
      utterance.onend = () => {
        speaking = false;
        ambient?.unduck();
      bed?.unduck();
        onEnd?.();
      };
      utterance.onerror = () => {
        speaking = false;
        ambient?.unduck();
      bed?.unduck();
        onEnd?.();
      };
      synth.speak(utterance);
    },

    cancelSpeech() {
      synth?.cancel();
      speaking = false;
      ambient?.unduck();
      bed?.unduck();
    },

    hasSpeech() {
      return synth !== null;
    }
  };
}

export { SOUND_KEY, INVITED_KEY };