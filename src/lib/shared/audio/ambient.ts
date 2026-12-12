/**
 * Ambient bed, synthesised in the browser — no audio file ever ships.
 *
 * The picture: light, not melancholy. A warm major ninth held open, two voices per note a few
 * cents apart so it breathes instead of humming, a generated reverb for distance, and a rare
 * chime from a pentatonic set so the room feels inhabited without anything resembling a melody.
 *
 * `AudioContext` is injected so the module stays testable outside a browser.
 */

export type AmbientHandle = {
  start(): void;
  stop(): void;
  duck(): void;
  unduck(): void;
  setVolume(value: number): void;
  isRunning(): boolean;
};

/**
 * D major, open and unresolved-free: Dadd9 · Bm7 · Gmaj9 · Asus2.
 * Mid register, so it sits under a speaking voice without masking it.
 */
const CHORDS: readonly number[][] = [
  [146.83, 220.0, 293.66, 369.99, 440.0], // D3 A3 D4 F#4 A4
  [123.47, 185.0, 246.94, 293.66, 369.99], // B2 F#3 B3 D4 F#4
  [98.0, 146.83, 196.0, 246.94, 293.66], // G2 D3 G3 B3 D4
  [110.0, 164.81, 220.0, 246.94, 329.63] // A2 E3 A3 B3 E4
];

/** A pentatonic set two octaves up — every note consonant over every chord above. */
const CHIMES = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];

const CHORD_SECONDS = 16;

/** A reverb tail made from decaying noise: four seconds of room, no impulse file. */
function impulse(ctx: AudioContext, seconds = 4.5, decay = 2.6) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(2, length, rate);

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return buffer;
}

export function createAmbient(ctx: AudioContext, volume = 0.085): AmbientHandle {
  let master: GainNode | null = null;
  let reverb: ConvolverNode | null = null;
  let shelf: BiquadFilterNode | null = null;
  let voices: OscillatorNode[] = [];
  let chordTimer: ReturnType<typeof setInterval> | null = null;
  let chimeTimer: ReturnType<typeof setInterval> | null = null;
  let running = false;
  let target = volume;

  function build() {
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // A gentle tilt: the bed never competes with speech above 2.4 kHz.
    shelf = ctx.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.value = 2400;
    shelf.gain.value = -8;
    master.connect(shelf);
    shelf.connect(ctx.destination);

    reverb = ctx.createConvolver();
    reverb.buffer = impulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    reverb.connect(wet);
    wet.connect(master);
    wet.connect(shelf);
  }

  function chord(index: number) {
    const leaving = voices;
    voices = [];

    CHORDS[index % CHORDS.length].forEach((frequency, position) => {
      // two oscillators per note, four cents apart: a slow chorus, not a synth pad
      [-4, 4].forEach((detune) => {
        const osc = ctx.createOscillator();
        osc.type = position === 0 ? 'sine' : 'triangle';
        osc.frequency.value = frequency;
        osc.detune.value = detune;

        const gain = ctx.createGain();
        const level = 0.15 / (1 + position * 0.22);
        gain.gain.value = 0;
        gain.gain.linearRampToValueAtTime(level, ctx.currentTime + 4);

        osc.connect(gain);
        gain.connect(master!);
        gain.connect(reverb!);
        osc.start();
        voices.push(osc);
      });
    });

    // the previous chord lets go over three seconds instead of being cut
    if (leaving.length) {
      setTimeout(() => {
        leaving.forEach((voice) => {
          try {
            voice.stop(ctx.currentTime + 0.1);
          } catch {
            /* already stopped */
          }
          voice.disconnect();
        });
      }, 3000);
    }
  }

  /** A single soft bell, rare enough to be noticed. */
  function chime() {
    if (!master || !reverb) return;
    const frequency = CHIMES[Math.floor(Math.random() * CHIMES.length)];

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 5);

    osc.connect(gain);
    gain.connect(master);
    gain.connect(reverb);
    osc.start(now);
    osc.stop(now + 5.2);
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
      chordTimer = setInterval(() => {
        step += 1;
        chord(step);
      }, CHORD_SECONDS * 1000);

      // one chime every 10–22 s: a room, not a soundtrack
      chimeTimer = setInterval(
        () => {
          if (Math.random() < 0.7) chime();
        },
        10_000 + Math.random() * 12_000
      );

      fade(target, 6);
    },
    stop() {
      if (!running) return;
      running = false;
      if (chordTimer) clearInterval(chordTimer);
      if (chimeTimer) clearInterval(chimeTimer);
      chordTimer = null;
      chimeTimer = null;
      fade(0, 2);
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
      }, 2400);
    },
    duck() {
      fade(target * 0.22, 0.5);
    },
    unduck() {
      fade(target, 1.2);
    },
    setVolume(value: number) {
      target = Math.max(0, Math.min(0.2, value));
      if (running) fade(target, 0.5);
    },
    isRunning() {
      return running;
    }
  };
}
