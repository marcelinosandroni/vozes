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
 * The single audio owner of the app. Everything that makes noise goes through here, so the music
 * can duck under a voice and come back without two components fighting.
 *
 * The room is worship music from YouTube and nothing else: the synthesised pad was removed on
 * purpose. When the video cannot play, the app stays silent rather than turning into a test tone.
 */
export function createSound(initialEnabled: boolean) {
  let enabled = $state(initialEnabled);
  let speaking = $state(false);
  let bed: YouTubeBed | null = null;
  let bedMode = $state<'playing' | 'silent'>('silent');
  let synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
  let systemVoice: SpeechSynthesisVoice | null = null;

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

  /** Last thing the clip player did, on <html> — the only way to tell silence from a broken file. */
  function mark(state: string) {
    try {
      document.documentElement.dataset.clip = state;
    } catch {
      /* server render */
    }
  }

  /** Mirrors the bed state on <html> so a test — or devtools — can tell if the room is playing. */
  function mirror(state: 'running' | 'suspended') {
    try {
      document.documentElement.dataset.audio = state;
    } catch {
      /* no document: server render */
    }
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
      audio.volume = 1;
      speaking = true;
      bed?.duck();
      mark(`playing ${src}`);

      const done = (estado: string) => {
        speaking = false;
        bed?.unduck();
        mark(estado);
        onEnd?.();
      };

      audio.onended = () => done(`ended ${src}`);
      // um clipe que não toca precisa dizer por quê, senão o silêncio parece bug do app
      audio.onerror = () => done(`error ${audio.error?.code ?? '?'} ${src}`);
      void audio.play().catch((erro: DOMException) => done(`blocked ${erro.name} ${src}`));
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
    bed?.duck();
    utterance.onend = () => {
      speaking = false;
      bed?.unduck();
      onEnd?.();
    };
    utterance.onerror = () => {
      speaking = false;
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
    /** `playing` while the worship bed plays, `silent` when it could not. */
    get bedMode() {
      return bedMode;
    },

    /** Called from a real user gesture: browsers refuse audio before one. */
    start() {
      bed?.stop();
      bed = createYouTubeBed({
        onFallback: () => {
          bedMode = 'silent';
          mirror('suspended');
        },
        onPlaying: () => {
          bedMode = 'playing';
          mirror('running');
        }
      });
      bed.start();
      persist(true);
    },
    stop() {
      bed?.stop();
      bed = null;
      bedMode = 'silent';
      mirror('suspended');
      persist(false);
    },
    toggle() {
      if (enabled) this.stop();
      else this.start();
    },

    playClip,
    speakAs,
    speakInvite,
    speak: speakWithSynth,

    cancelSpeech() {
      synth?.cancel();
      speaking = false;
      bed?.unduck();
    },

    hasSpeech() {
      return synth !== null;
    }
  };
}

export { SOUND_KEY, INVITED_KEY };
