<script lang="ts">
  /**
   * The spirit: a small light that crosses the screen — sometimes a comet with its head leading and
   * its tail trailing, sometimes a meteor — and now and then an angel that stops to do something:
   * point, shoot a little arrow, drop hearts, fade out, teleport, be taken up in a beam, wave, bounce,
   * doze, blink.
   *
   * Budget, because decoration must never cost the reader: one WebGL context, seven small textures,
   * a fixed sprite pool (nothing is allocated while animating), device pixel ratio capped at 1.75,
   * and the loop stops when the tab is hidden or when the person asked for reduced motion.
   *
   * `?espirito=<ação>` freezes the spirit in one action, so each one can be looked at and tested
   * instead of waiting for the dice.
   */
  import {
    ACTIONS,
    ACTION_MS,
    createSpirit,
    gutterZones,
    headingOf,
    pointInZones,
    positionOf,
    seeded
  } from '$shared/spirit/motion';
  import type { Action, Shape, Zone } from '$shared/spirit/motion';
  import {
    drawAngel,
    drawArrow,
    drawBeam,
    drawComet,
    drawHeart,
    drawMeteor,
    drawStar
  } from '$shared/spirit/art';

  let { hint = 'experimente' }: { hint?: string } = $props();

  let host: HTMLDivElement | null = $state(null);

  $effect(() => {
    if (!host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const requested = new URLSearchParams(location.search).get('espirito') as Action | null;
    const forcing =
      requested && (ACTIONS as readonly string[]).includes(requested) ? requested : null;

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

      // Light adds; paint covers. The travelling shapes are additive so the gold reads like
      // brightness. The angel keeps normal blending: it has linework to keep.
      const lit = (canvas: HTMLCanvasElement, opacity = 1) =>
        new THREE.SpriteMaterial({
          map: texture(canvas),
          transparent: true,
          depthWrite: false,
          opacity,
          blending: THREE.AdditiveBlending
        });

      const materials: Record<Shape, InstanceType<typeof THREE.SpriteMaterial>> = {
        star: lit(drawStar()),
        comet: lit(drawComet()),
        meteor: lit(drawMeteor()),
        angel: new THREE.SpriteMaterial({
          map: texture(drawAngel()),
          transparent: true,
          depthWrite: false
        })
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

      // pool: six hearts, one arrow, one beam — allocated once
      const hearts = Array.from({ length: 6 }, () => {
        const sprite = new THREE.Sprite(lit(drawHeart(96), 0));
        sprite.visible = false;
        sprite.scale.setScalar(0.07);
        scene.add(sprite);
        return { sprite, life: 0, vx: 0, vy: 0 };
      });

      const arrowSprite = new THREE.Sprite(lit(drawArrow(128), 0));
      arrowSprite.visible = false;
      arrowSprite.scale.setScalar(0.2);
      scene.add(arrowSprite);

      const beamSprite = new THREE.Sprite(lit(drawBeam(160), 0));
      beamSprite.visible = false;
      beamSprite.scale.set(0.3, 0.9, 1);
      scene.add(beamSprite);

      const trailCount = 48;
      const positions = new Float32Array(trailCount * 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const trail = new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0xfff4d4,
          size: 0.012,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      scene.add(trail);

      const random = seeded(Date.now() % 100000);

      /**
       * Reading column and navigation both carry words, so both are forbidden — clipped to the
       * viewport, because the column is usually taller than the screen and an unclipped rect would
       * claim the whole page and leave nowhere to stand.
       */
      function contentZone(): Zone {
        const width = window.innerWidth || 1;
        const height = window.innerHeight || 1;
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

      const spirit = createSpirit(random, undefined, () =>
        pointInZones(random, gutterZones(contentZone(), 0.02, 0.02))
      );

      let head = 0;
      let action: Action | null = null;
      let actionStart = 0;

      // Cross-fade is state, not a per-frame multiplication: multiplying every frame decays the
      // opacity to zero and the angel simply disappears (which is exactly what happened).
      const fadeState: Record<Shape, number> = { star: 1, comet: 0, meteor: 0, angel: 0 };

      function resize() {
        const width = host!.clientWidth;
        const height = host!.clientHeight;
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        camera.left = -width / height;
        camera.right = width / height;
        camera.top = 1;
        camera.bottom = -1;
        camera.updateProjectionMatrix();
      }

      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);

      const previous = new THREE.Vector2(0, 0);
      let last = performance.now();

      function apply(state: ReturnType<typeof spirit.step>) {
        const aspect = camera.right;
        const p = positionOf(state);
        // A câmera já vai de -aspect a +aspect: a posição normalizada é NDC direto. Multiplicar por
        // aspect aqui empurrava tudo que ficava na margem direita para fora da tela.
        let x = p.x * 2 - 1;
        let y = p.y * 2 - 1;
        const now = performance.now();
        const t = now / 1000;

        const shape: Shape = forcing ? 'angel' : state.shape;
        const current: Action | null = forcing ?? state.action;

        if (current !== action) {
          action = current;
          actionStart = now;
        }

        // cross-fade between shapes; nothing pops
        for (const key of Object.keys(sprites) as Shape[]) {
          fadeState[key] += ((key === shape ? 1 : 0) - fadeState[key]) * 0.18;
          const sprite = sprites[key];
          sprite.visible = fadeState[key] > 0.02;
        }

        const active = sprites[shape];
        let scale = shape === 'angel' ? 0.36 : 0.24;
        let fade = 1;

        // The comet's head must lead. The texture points to +x, so we turn it to the heading, and
        // on the way back to rest it unwinds smoothly instead of snapping.
        if (state.phase === 'travel' && !forcing && (shape === 'comet' || shape === 'meteor')) {
          active.material.rotation = headingOf(state, aspect);
        } else {
          active.material.rotation += (0 - active.material.rotation) * 0.08;
        }

        arrowSprite.visible = false;
        beamSprite.visible = false;

        if (shape === 'angel') {
          const duration = ACTION_MS[action ?? 'point'];
          const progress = Math.min(1, (now - actionStart) / duration);
          const ease = 0.5 - Math.cos(Math.PI * progress) / 2;

          switch (action) {
            case 'shoot': {
              const fly = Math.min(1, Math.max(0, (progress - 0.15) / 0.5));
              arrowSprite.visible = progress > 0.15 && progress < 0.9;
              arrowSprite.position.set(x + 0.05 * aspect + fly * 0.45, y + 0.05 + fly * 0.02, 0);
              arrowSprite.material.rotation = 0.08;
              arrowSprite.material.opacity = fly < 0.7 ? 1 : Math.max(0, 1 - (fly - 0.7) / 0.3);
              scale *= 1 + Math.sin(progress * Math.PI) * 0.05;
              active.material.rotation = Math.sin(progress * Math.PI) * 0.05;
              break;
            }
            case 'hearts': {
              scale *= 1 + Math.sin(progress * Math.PI * 2) * 0.03;
              if (progress > 0.1 && progress < 0.85 && Math.random() < 0.2) {
                const slot = hearts.find((h) => h.life <= 0);
                if (slot) {
                  slot.life = 1;
                  slot.sprite.visible = true;
                  slot.sprite.position.set(x + (Math.random() - 0.5) * 0.12, y + 0.05, 0);
                  slot.vx = (Math.random() - 0.5) * 0.0016;
                  slot.vy = 0.0014 + Math.random() * 0.0014;
                }
              }
              break;
            }
            case 'fade': {
              fade = Math.max(0.06, 1 - ease * 0.94);
              break;
            }
            case 'teleport': {
              const vanish = Math.max(0, 1 - Math.abs(progress - 0.5) * 6);
              fade = 1 - vanish * 0.96;
              scale *= 1 - vanish * 0.5;
              break;
            }
            case 'abduct': {
              y += ease * 0.24;
              fade = 1 - ease * 0.5;
              beamSprite.visible = true;
              beamSprite.position.set(x, y - 0.16, -0.1);
              beamSprite.scale.set(0.26 * (1 + ease * 0.5), 0.7 * (0.6 + ease), 1);
              beamSprite.material.opacity = 0.8 * (1 - ease * 0.75);
              break;
            }
            case 'wave': {
              active.material.rotation = Math.sin(progress * Math.PI * 6) * 0.14;
              break;
            }
            case 'bounce': {
              y += Math.abs(Math.sin(progress * Math.PI * 3)) * 0.05;
              break;
            }
            case 'sleep': {
              fade = 0.6 + Math.sin(t * 1.2) * 0.1;
              scale *= 0.92;
              active.material.rotation = -0.08;
              break;
            }
            case 'blink': {
              fade = Math.sin(progress * Math.PI * 8) > -0.4 ? 1 : 0.3;
              break;
            }
            default: {
              scale *= 1 + Math.sin(t * 1.6) * 0.03;
            }
          }
        } else if (shape === 'star') {
          scale *= 1 + Math.sin(t * 2.2) * 0.04;
          fade = 0.88 + Math.abs(Math.sin(t * 1.7)) * 0.12;
        }

        active.position.set(x, y, 0);
        active.scale.setScalar(scale);
        // base comes from the cross-fade, the action's envelope multiplies it once
        active.material.opacity = Math.min(1, Math.max(0, fadeState[shape] * fade));

        for (const heart of hearts) {
          if (heart.life <= 0) {
            heart.sprite.visible = false;
            continue;
          }
          heart.life -= 0.012;
          heart.sprite.position.x += heart.vx;
          heart.sprite.position.y += heart.vy;
          heart.sprite.material.opacity = Math.max(0, heart.life);
          heart.sprite.visible = heart.life > 0.02;
        }

        if (state.phase === 'travel' && !forcing) {
          positions[head * 3] = previous.x + (x - previous.x) * 0.5;
          positions[head * 3 + 1] = previous.y + (y - previous.y) * 0.5;
          positions[head * 3 + 2] = 0;
          head = (head + 1) % trailCount;
          geometry.attributes.position.needsUpdate = true;
        }

        previous.set(x, y);

        const stamp = `${p.x.toFixed(3)},${p.y.toFixed(3)}`;
        if (host!.dataset.spirit !== stamp) host!.dataset.spirit = stamp;

        // Posição projetada em pixels: é o que a revisão visual e o teste precisam para recortar.
        const sx = Math.round(((x / aspect + 1) / 2) * window.innerWidth);
        const sy = Math.round(((1 - y) / 2) * window.innerHeight);
        const box = `${sx},${sy}`;
        if (host!.dataset.spiritPx !== box) host!.dataset.spiritPx = box;

        // Rumo em graus, para o teste provar que a cabeça do cometa acompanha o movimento.
        const headingDeg = Math.round((active.material.rotation * 180) / Math.PI);
        if (host!.dataset.spiritHeading !== String(headingDeg))
          host!.dataset.spiritHeading = String(headingDeg);

        const described = `${shape}:${current ?? '-'}`;
        if (host!.dataset.spiritState !== described) host!.dataset.spiritState = described;
      }

      function loop(now: number) {
        const delta = now - last;
        last = now;
        apply(spirit.step(forcing ? 0 : delta));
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
        for (const sprite of [arrowSprite, beamSprite, ...hearts.map((h) => h.sprite)]) {
          sprite.material.map?.dispose();
          sprite.material.dispose();
        }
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

<div
  class="spirit"
  bind:this={host}
  aria-hidden="true"
  data-testid="spirit"
  data-spirit-state="star:-"
>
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
