<script lang="ts">
  /**
   * The spirit: a small star that crosses the screen, sometimes as a comet, sometimes as a meteor,
   * and now and then stops and becomes an angel pointing at something worth trying.
   *
   * Budget, because decoration must never cost the reader: one WebGL context, four 256px textures,
   * one Points buffer of 48 particles, device pixel ratio capped at 1.75, and the render loop stops
   * when the tab is hidden or when the person asked for reduced motion.
   */
  import { createSpirit, gutterZones, pointInZones, positionOf, seeded } from '$shared/spirit/motion';
  import type { Zone } from '$shared/spirit/motion';
  import { drawAngel, drawComet, drawMeteor, drawStar } from '$shared/spirit/art';
  import type { Shape } from '$shared/spirit/motion';

  let { hint = 'experimente' }: { hint?: string } = $props();

  let host: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (!host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let frame = 0;
    let cleanup: (() => void) | null = null;

    void (async () => {
      const THREE = await import('three');
      if (disposed || !host) return;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'low-power'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      camera.position.z = 2;

      const texture = (canvas: HTMLCanvasElement) => {
        const t = new THREE.CanvasTexture(canvas);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      };

      // Light adds; paint covers. The three travelling shapes are additive so the gold reads like
      // brightness instead of a sticker. The angel keeps normal blending: it has linework to keep.
      const materials: Record<Shape, InstanceType<typeof THREE.SpriteMaterial>> = {
        star: new THREE.SpriteMaterial({
          map: texture(drawStar()),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        }),
        comet: new THREE.SpriteMaterial({
          map: texture(drawComet()),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        }),
        meteor: new THREE.SpriteMaterial({
          map: texture(drawMeteor()),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        }),
        angel: new THREE.SpriteMaterial({ map: texture(drawAngel()), transparent: true, depthWrite: false })
      };

      const sprites = Object.fromEntries(
        (Object.keys(materials) as Shape[]).map((shape) => {
          const sprite = new THREE.Sprite(materials[shape]);
          sprite.scale.setScalar(shape === 'angel' ? 0.36 : 0.24);
          sprite.material.opacity = shape === 'star' ? 1 : 0;
          scene.add(sprite);
          return [shape, sprite];
        })
      ) as Record<Shape, InstanceType<typeof THREE.Sprite>>;

      // trail: one buffer, reused, never reallocated
      const trailCount = 48;
      const positions = new Float32Array(trailCount * 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const trail = new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xe8c46a,
          size: 0.012,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      scene.add(trail);

      const random = seeded(Date.now() % 100000);

      /** The reading column, so the spirit keeps to the gutters and never covers a paragraph. */
      function contentZone(): Zone {
        const width = window.innerWidth || 1;
        const height = window.innerHeight || 1;
        // The reading column and the navigation both count as content: the star belongs to the
        // empty space around them, not on top of anything a person is looking at.
        // Reading column and navigation both carry words, so both are forbidden. Clipped to the
        // viewport: the column is usually taller than the screen, and an unclipped rect would claim
        // the whole page and leave nowhere to stand.
        const rects = ['main', '.rail']
          .map((selector) => document.querySelector(selector)?.getBoundingClientRect())
          .filter((rect): rect is DOMRect => Boolean(rect) && (rect?.width ?? 0) > 40);

        if (!rects.length) return { x0: 0.2, y0: 0.16, x1: 0.8, y1: 0.84 };

        return {
          x0: Math.max(0, Math.min(...rects.map((r) => r.left)) / width),
          y0: Math.max(0, Math.min(...rects.map((r) => r.top)) / height),
          x1: Math.min(1, Math.max(...rects.map((r) => r.right)) / width),
          y1: Math.min(1, Math.max(...rects.map((r) => r.bottom)) / height)
        };
      }

      // pad pequeno: numa tela larga a margem livre é estreita, e a estrela ainda precisa caber
      const spirit = createSpirit(random, undefined, () =>
        pointInZones(random, gutterZones(contentZone(), 0.02, 0.02))
      );
      let head = 0;

      function resize() {
        const width = host!.clientWidth;
        const height = host!.clientHeight;
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        camera.left = -1;
        camera.right = 1;
        camera.top = 1;
        camera.bottom = -1;
        // keep the drawing square whatever the viewport shape
        camera.left = -width / height;
        camera.right = width / height;
        camera.updateProjectionMatrix();
      }

      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);

      const previous = new THREE.Vector2(0, 0);
      let last = performance.now();

      function apply(state: ReturnType<typeof spirit.step>) {
        const p = positionOf(state);
        const aspect = camera.right;
        const x = (p.x * 2 - 1) * aspect;
        const y = p.y * 2 - 1;

        for (const shape of Object.keys(sprites) as Shape[]) {
          const target = shape === state.shape ? 1 : 0;
          const sprite = sprites[shape];
          sprite.material.opacity += (target - sprite.material.opacity) * 0.18;
          sprite.visible = sprite.material.opacity > 0.02;
        }

        const active = sprites[state.shape];
        active.position.set(x, y, 0);

        // the angel breathes; the star only glints
        const t = performance.now() / 1000;
        // resting light twinkles, travelling light holds still so the motion stays readable
        const breathe =
          state.shape === 'angel'
            ? 1 + Math.sin(t * 1.6) * 0.03
            : state.phase === 'rest'
              ? 1 + Math.sin(t * 2.2) * 0.04
              : 1;
        if (state.shape === 'star') {
          active.material.opacity *= 0.86 + Math.abs(Math.sin(t * 1.7)) * 0.14;
        }
        active.scale.setScalar((state.shape === 'angel' ? 0.36 : 0.24) * breathe);

        if (state.phase === 'travel') {
          positions[head * 3] = previous.x + (x - previous.x) * 0.5;
          positions[head * 3 + 1] = previous.y + (y - previous.y) * 0.5;
          positions[head * 3 + 2] = 0;
          head = (head + 1) % trailCount;
          geometry.attributes.position.needsUpdate = true;
        }

        previous.set(x, y);

        // Where the sprite is, in the same 0..1 space the tests use. Cheap, and it lets a test
        // prove the spirit is not parked over a paragraph without reading pixels.
        const stamp = `${p.x.toFixed(3)},${p.y.toFixed(3)}`;
        if (host!.dataset.spirit !== stamp) host!.dataset.spirit = stamp;
      }

      function loop(now: number) {
        const delta = now - last;
        last = now;
        apply(spirit.step(delta));
        renderer.render(scene, camera);
        frame = requestAnimationFrame(loop);
      }

      if (reduced) {
        // no travel at all: one still star, so the screen is not empty and nothing moves
        apply(spirit.step(0));
        renderer.render(scene, camera);
      } else {
        frame = requestAnimationFrame(loop);
      }

      const onVisibility = () => {
        if (document.hidden) {
          cancelAnimationFrame(frame);
          frame = 0;
        } else if (!reduced && !frame) {
          last = performance.now();
          frame = requestAnimationFrame(loop);
        }
      };
      document.addEventListener('visibilitychange', onVisibility);

      cleanup = () => {
        cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange', onVisibility);
        observer.disconnect();
        geometry.dispose();
        (trail.material as InstanceType<typeof THREE.PointsMaterial>).dispose();
        for (const material of Object.values(materials)) {
          material.map?.dispose();
          material.dispose();
        }
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  });
</script>

<div class="spirit" bind:this={host} aria-hidden="true" data-testid="spirit">
  <span class="hint">{hint}</span>
</div>

<style>
  .spirit {
    position: fixed;
    inset: 0;
    z-index: 2;
    pointer-events: none;
  }

  .hint {
    position: absolute;
    left: -9999px;
  }

  @media (prefers-reduced-motion: reduce) {
    .spirit {
      opacity: 0.75;
    }
  }
</style>
