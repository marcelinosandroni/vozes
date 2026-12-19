/**
 * Worship music as the ambient bed, played by YouTube instead of synthesised oscillators.
 *
 * The app is free and the music is a courtesy, not a product feature, so the player is a 200×40
 * strip pinned to the corner: no title, no suggestions. Volume is kept low; the point is a room,
 * not a concert.
 *
 * Two honest limits, both handled here:
 *  - browsers refuse unmuted autoplay without a gesture, so this only starts after the person
 *    accepts the sound invitation (a real click);
 *  - a video can be region-blocked or have embedding disabled even when oEmbed says 200, so the
 *    list is a fallback chain and a failure moves to the next id before giving up.
 */

/** Long compilations, each checked against YouTube's oEmbed before being listed. */
export const WORSHIP_IDS = [
  'yT3TiLuSEFM',
  'SyJhKXEabK4',
  '6HBIEuwRfQ0',
  '9zQ1M5JWsJ4',
  'x8KlOTW3pTc',
  'wVyWFx-ht_Q',
  'NlLQKisgeFw',
  'NB6ogh8SGiQ'
] as const;

/**
 * Shuffled copy: opening the app twice should not play the same song twice. Pure and seeded so it
 * can be tested; the app passes Math.random.
 */
export function shuffleIds(random: () => number = Math.random): string[] {
  const order = [...WORSHIP_IDS];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

const API_SRC = 'https://www.youtube.com/iframe_api';
const CONTAINER_ID = 'vozes-youtube-bed';

type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  setVolume(percent: number): void;
  loadVideoById(id: string): void;
  destroy(): void;
  getPlayerState?(): number;
};

type YTNamespace = {
  Player: new (element: HTMLElement, options: Record<string, unknown>) => YTPlayer;
  PlayerState: { PLAYING: number; ENDED: number };
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export type YouTubeBed = {
  start(): void;
  stop(): void;
  duck(): void;
  unduck(): void;
  isRunning(): boolean;
};

let apiPromise: Promise<YTNamespace> | null = null;

/** Loads the iframe API once. Rejects on timeout so the caller can fall back to the synth bed. */
export function loadYouTubeApi(timeoutMs = 6000): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('youtube api timeout')), timeoutMs);

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      window.clearTimeout(timer);
      if (window.YT) resolve(window.YT);
      else reject(new Error('youtube api missing'));
    };

    const script = document.createElement('script');
    script.src = API_SRC;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('youtube api blocked'));
    };
    document.head.appendChild(script);
  });

  return apiPromise;
}

/**
 * Creates the small player. `onFallback` runs when every id in the chain fails, so the caller can
 * bring the synthesised bed back instead of leaving the app silent.
 */
export function createYouTubeBed(
  options: { volume?: number; onFallback?: () => void; onPlaying?: () => void } = {}
): YouTubeBed {
  const volume = options.volume ?? 26; // low on purpose: it sits under a voice
  let player: YTPlayer | null = null;
  let running = false;
  let order: string[] = shuffleIds();
  let index = 0;
  let container: HTMLElement | null = null;

  function mount(yt: YTNamespace) {
    container?.remove();
    container = document.createElement('div');
    container.id = CONTAINER_ID;
    // Invisible by design: the player is plumbing, not a control. One pixel, no pointer events,
    // out of the reading area — the sound is the feature, the iframe is not.
    Object.assign(container.style, {
      position: 'fixed',
      left: '0',
      bottom: '0',
      width: '1px',
      height: '1px',
      overflow: 'hidden',
      opacity: '0',
      pointerEvents: 'none',
      zIndex: '1'
    } satisfies Partial<CSSStyleDeclaration>);
    container.setAttribute('aria-hidden', 'true');

    const frame = document.createElement('div');
    frame.style.cssText = 'width:1px;height:1px;pointer-events:none;';
    container.appendChild(frame);
    document.body.appendChild(container);

    player = new yt.Player(frame, {
      videoId: order[index],
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
        iv_load_policy: 3
      },
      events: {
        onReady: (event: { target: YTPlayer }) => {
          event.target.setVolume(volume);
          event.target.playVideo();
          options.onPlaying?.();
        },
        onStateChange: (event: { data: number }) => {
          // ENDED -> next in the chain, so the bed never stops mid-session
          if (window.YT && event.data === window.YT.PlayerState.ENDED) next();
        },
        onError: () => next()
      }
    });
  }

  function next() {
    index += 1;
    if (index >= order.length) {
      player?.destroy?.();
      player = null;
      container?.remove();
      container = null;
      running = false;
      options.onFallback?.();
      return;
    }
    player?.loadVideoById?.(order[index]);
  }

  return {
    start() {
      if (running) return;
      running = true;
      // baralho novo a cada entrada, para duas aberturas não começarem na mesma música
      order = shuffleIds();
      index = 0;
      loadYouTubeApi()
        .then((yt) => {
          if (!running) return;
          mount(yt);
        })
        .catch(() => {
          running = false;
          options.onFallback?.();
        });
    },
    stop() {
      running = false;
      player?.stopVideo?.();
      player?.destroy?.();
      player = null;
      container?.remove();
      container = null;
    },
    duck() {
      player?.setVolume?.(Math.round(volume * 0.25));
    },
    unduck() {
      player?.setVolume?.(volume);
    },
    isRunning() {
      return running;
    }
  };
}
