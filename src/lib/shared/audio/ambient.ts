/**
 * Ambient bed, synthesised in the browser.
 *
 * No audio file ships with the app: the sound is three slow sine voices through a low-pass
 * filter and a short delay. That keeps the promise of the product — nothing is fetched, nothing
 * is tracked — and it costs no asset weight.
 *
 * The `AudioContext` is injected so the module can be tested without a browser.
 */

export type AmbientHandle = {
  start(): void;
  stop(): void;
  duck(): void;
  unduck(): void;
  setVolume(value: number): void;
  isRunning(): boolean;
};

type Chord = readonly [number, number, number];

/** A minor ninth, a suspended fourth and a low open fifth — slow, unresolved, not sentimental. */
const CHORDS: readonly Chord[] = [
  [130.81, 196.0, 261.63],
  [146.83, 220.0, 293.66],
  [110.0, 164.81, 246.94],
  [123.47, 185.0, 246.94]
];

const CHORD_SECONDS = 14;

export function createAmbient(ctx: AudioContext, volume = 0.075): AmbientHandle {
  let master: GainNode | null = null;
  let voices: OscillatorNode[] = [];
  let filter: BiquadFilterNode | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let running = false;
  let target = volume;

  function build() {
    master = ctx.createGain();
    master.gain.value = 0;

    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    filter.Q.value = 0.6;

    const delay = ctx.createDelay(1.2);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;

    filter.connect(master);
    filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(master);
    master.connect(ctx.destination);
  }

  function chord(index: number) {
    voices.forEach((voice) => {
      try {
        voice.stop();
      } catch {
        /* already stopped */
      }
      voice.disconnect();
    });

    voices = [];

    CHORDS[index % CHORDS.length].forEach((frequency, position) => {
      const osc = ctx.createOscillator();
      osc.type = position === 0 ? 'sine' : 'triangle';
      osc.frequency.value = frequency;
      // a slow drift keeps the chord from sounding like a test tone
      const drift = ctx.createOscillator();
      drift.frequency.value = 0.05 + position * 0.017;
      const depth = ctx.createGain();
      depth.gain.value = 0.6;
      drift.connect(depth);
      depth.connect(osc.detune);
      drift.start();

      osc.connect(filter!);
      osc.start();
      voices.push(osc);
    });
  }

  function fade(to: number, seconds: number) {
    if (!master) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(to, now + seconds);
  }

  return {
    start() {
      if (running) return;
      if (!master) build();
      running = true;
      chord(0);
      let step = 0;
      timer = setInterval(() => {
        step += 1;
        chord(step);
      }, CHORD_SECONDS * 1000);
      fade(target, 3);
    },
    stop() {
      if (!running) return;
      running = false;
      if (timer) clearInterval(timer);
      timer = null;
      fade(0, 1.2);
      const dying = voices;
      voices = [];
      setTimeout(() => {
        dying.forEach((voice) => {
          try {
            voice.stop();
          } catch {
            /* already stopped */
          }
          voice.disconnect();
        });
      }, 1400);
    },
    duck() {
      fade(target * 0.25, 0.4);
    },
    unduck() {
      fade(target, 0.9);
    },
    setVolume(value: number) {
      target = Math.max(0, Math.min(0.2, value));
      if (running) fade(target, 0.4);
    },
    isRunning() {
      return running;
    }
  };
}
