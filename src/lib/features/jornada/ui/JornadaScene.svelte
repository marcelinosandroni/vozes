<script lang="ts">
  /**
   * A cena da jornada: deserto ao amanhecer, três camadas de duna, o arbusto que arde sem se gastar.
   *
   * 2D de propósito — é um vitral, não um jogo. Orçamento: uma câmera ortográfica, um punhado de
   * planos e sprites, 120 partículas, dpr limitado a 1.75, e o laço para quando a aba some ou quando
   * a pessoa pediu menos movimento.
   */
  import type { Stage } from '$features/jornada/domain/stages';

  let { progress = 0, scene = 'sarça' }: { progress?: number; scene?: Stage['scene'] } = $props();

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
        alpha: false,
        antialias: true,
        powerPreference: 'low-power'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.domElement.setAttribute('aria-hidden', 'true');
      host.appendChild(renderer.domElement);

      const sceneRoot = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
      camera.position.z = 3;

      const canvasTexture = (
        paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
        w = 512,
        h = 512
      ) => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        paint(canvas.getContext('2d')!, w, h);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
      };

      // céu: do papel quente ao âmbar, com o sol baixo à direita
      const sky = new THREE.Mesh(
        new THREE.PlaneGeometry(4, 2),
        new THREE.MeshBasicMaterial({
          map: canvasTexture((ctx, w, h) => {
            const gradient = ctx.createLinearGradient(0, 0, 0, h);
            gradient.addColorStop(0, '#f6ead1');
            gradient.addColorStop(0.45, '#f0d7a6');
            gradient.addColorStop(0.78, '#e3b374');
            gradient.addColorStop(1, '#cf8f4f');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, w, h);

            const sun = ctx.createRadialGradient(
              w * 0.74,
              h * 0.42,
              0,
              w * 0.74,
              h * 0.42,
              w * 0.34
            );
            sun.addColorStop(0, 'rgba(255, 250, 232, 0.95)');
            sun.addColorStop(0.25, 'rgba(255, 234, 186, 0.55)');
            sun.addColorStop(1, 'rgba(255, 224, 160, 0)');
            ctx.fillStyle = sun;
            ctx.fillRect(0, 0, w, h);
          })
        })
      );
      sceneRoot.add(sky);

      // dunas: três recortes, cada um com sua cor, para dar profundidade sem modelo 3D
      function dune(yBase: number, amplitude: number, colour: string, seed: number) {
        const shape = new THREE.Shape();
        const largura = 4;
        shape.moveTo(-largura / 2, -1.4);
        for (let i = 0; i <= 80; i++) {
          const x = -largura / 2 + (largura * i) / 80;
          const y =
            yBase +
            Math.sin(i * 0.22 + seed) * amplitude +
            Math.sin(i * 0.07 + seed * 2) * amplitude * 1.6;
          shape.lineTo(x, y);
        }
        shape.lineTo(largura / 2, -1.4);
        shape.closePath();
        const mesh = new THREE.Mesh(
          new THREE.ShapeGeometry(shape),
          new THREE.MeshBasicMaterial({ color: colour })
        );
        sceneRoot.add(mesh);
        return mesh;
      }

      // grão de areia: ruído fino sobre as dunas, senão elas são ondas de gráfico
      const grao = canvasTexture(
        (ctx, w, h) => {
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < 18000; i++) {
            const escuro = Math.random() > 0.5;
            const alfa = 0.05 + Math.random() * 0.14;
            ctx.fillStyle = escuro ? `rgba(92, 62, 26, ${alfa})` : `rgba(255, 246, 226, ${alfa})`;
            ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1);
          }
          // cristas: linhas finas acompanhando a duna, na diagonal
          for (let y = 0; y < h; y += 7) {
            ctx.strokeStyle = `rgba(120, 84, 40, ${0.04 + Math.random() * 0.05})`;
            ctx.beginPath();
            ctx.moveTo(0, y + Math.random() * 3);
            ctx.lineTo(w, y - 4 + Math.random() * 8);
            ctx.stroke();
          }
        },
        512,
        512
      );
      grao.wrapS = grao.wrapT = THREE.RepeatWrapping;
      grao.repeat.set(6, 3);

      const fundo = dune(-0.18, 0.05, '#d9a86a', 1.2);
      const meio = dune(-0.42, 0.07, '#c08b4f', 3.4);
      const frente = dune(-0.7, 0.05, '#9c6a37', 5.1);

      for (const camada of [fundo, meio, frente]) {
        const material = camada.material as InstanceType<typeof THREE.MeshBasicMaterial>;
        material.map = grao;
        material.transparent = true;
        material.opacity = 0.9;
      }

      // a luz da sarça cai na areia em volta, senão o fogo não ilumina nada
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: canvasTexture(
            (ctx, w, h) => {
              const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
              grad.addColorStop(0, 'rgba(255, 214, 138, 0.5)');
              grad.addColorStop(0.45, 'rgba(240, 168, 74, 0.16)');
              grad.addColorStop(1, 'rgba(240, 168, 74, 0)');
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, w, h);
            },
            256,
            256
          ),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      halo.scale.set(1.5, 1.0, 1);
      halo.position.set(0, -0.62, 0.06);
      sceneRoot.add(halo);

      // o arbusto: silhueta escura, galhos simples
      const bush = new THREE.Group();
      const silhueta = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 0.4),
        new THREE.MeshBasicMaterial({
          map: canvasTexture((ctx, w, h) => {
            ctx.clearRect(0, 0, w, h);
            ctx.strokeStyle = 'rgba(70, 46, 22, 0.92)';
            ctx.lineCap = 'round';
            for (let i = 0; i < 11; i++) {
              const angle = -Math.PI / 2 + (i - 5) * 0.22;
              ctx.lineWidth = 4 - Math.abs(i - 5) * 0.35;
              ctx.beginPath();
              ctx.moveTo(w / 2, h);
              const len = h * (0.55 + Math.random() * 0.25);
              ctx.quadraticCurveTo(
                w / 2 + Math.cos(angle) * len * 0.55,
                h - len * 0.55,
                w / 2 + Math.cos(angle) * len,
                h - len
              );
              ctx.stroke();
            }
          }),
          transparent: true
        })
      );
      silhueta.position.set(0, -0.72, 0.2);
      bush.add(silhueta);

      // chamas: sprites aditivos, cada um com seu ritmo
      const chamaTextura = canvasTexture(
        (ctx, w, h) => {
          const grad = ctx.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, w * 0.5);
          grad.addColorStop(0, 'rgba(255, 255, 245, 1)');
          grad.addColorStop(0.3, 'rgba(255, 226, 150, 0.85)');
          grad.addColorStop(0.65, 'rgba(240, 160, 60, 0.35)');
          grad.addColorStop(1, 'rgba(220, 120, 40, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        },
        128,
        128
      );

      // fogo de verdade é irregular: núcleo branco, corpo âmbar, pontas alaranjadas, cada língua com
      // seu próprio ritmo e tamanho — nada de bolinhas iguais enfileiradas
      const nucleo = canvasTexture(
        (ctx, w, h) => {
          const grad = ctx.createRadialGradient(w / 2, h * 0.72, 0, w / 2, h * 0.72, w * 0.34);
          grad.addColorStop(0, 'rgba(255, 253, 240, 1)');
          grad.addColorStop(0.5, 'rgba(255, 236, 176, 0.7)');
          grad.addColorStop(1, 'rgba(255, 214, 130, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        },
        128,
        128
      );

      const lingua = canvasTexture(
        (ctx, w, h) => {
          // uma língua de fogo: gota estreita em cima, larga embaixo, borda esgarçada
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, 'rgba(255, 200, 110, 0)');
          grad.addColorStop(0.35, 'rgba(255, 176, 76, 0.85)');
          grad.addColorStop(0.75, 'rgba(240, 132, 40, 0.9)');
          grad.addColorStop(1, 'rgba(196, 84, 22, 0.2)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(w / 2, 0);
          ctx.bezierCurveTo(w * 0.9, h * 0.3, w * 0.82, h * 0.78, w / 2, h);
          ctx.bezierCurveTo(w * 0.18, h * 0.78, w * 0.1, h * 0.3, w / 2, 0);
          ctx.fill();
        },
        96,
        192
      );

      const fogo: {
        sprite: InstanceType<typeof THREE.Sprite>;
        fase: number;
        base: number;
        estreiteza: number;
        xBase: number;
        ritmo: number;
      }[] = [];

      function linguaDeFogo(x: number, y: number, altura: number, cor: 'corpo' | 'nucleo') {
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: cor === 'corpo' ? lingua : nucleo,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            opacity: cor === 'corpo' ? 0.82 : 0.95
          })
        );
        const estreiteza = 0.3 + Math.random() * 0.26;
        sprite.scale.set(altura * estreiteza, altura, 1);
        sprite.material.rotation = (Math.random() - 0.5) * 0.5;
        sprite.position.set(x, y, 0.3 + Math.random() * 0.02);
        fogo.push({
          sprite,
          fase: Math.random() * Math.PI * 2,
          base: altura,
          estreiteza,
          xBase: x,
          ritmo: 1.8 + Math.random() * 2.6
        });
        bush.add(sprite);
        return sprite;
      }

      // sete línguas desiguais, mais altas no meio, com o núcleo claro por dentro das maiores
      const centro = [0, -0.02, 0.03, -0.05, 0.02, -0.01, 0.04];
      centro.forEach((desvio, i) => {
        const altura = 0.16 + Math.sin(i * 1.7) * 0.05 + (i === 3 ? 0.06 : 0);
        linguaDeFogo(
          (i - 3) * 0.048 + desvio * 0.4,
          -0.55 + Math.abs(i - 3) * 0.02 + altura * 0.35,
          altura,
          'corpo'
        );
        if (i % 2 === 1) {
          linguaDeFogo((i - 3) * 0.048, -0.55 + altura * 0.42, altura * 0.55, 'nucleo');
        }
      });

      const chamas = fogo.map((f) => f.sprite);

      /**
       * O grão multiplica a cor da duna: mapa escuro apaga a cena inteira (já aconteceu). A cena
       * publica a luminância média do grão e a contagem de chamas, e o e2e cobra os dois.
       */
      function luminanciaDoGrao(textura: InstanceType<typeof THREE.CanvasTexture>): number {
        const imagem = textura.image as HTMLCanvasElement;
        const ctx = imagem.getContext('2d')!;
        const dados = ctx.getImageData(0, 0, imagem.width, imagem.height).data;
        let soma = 0;
        for (let i = 0; i < dados.length; i += 4)
          soma += (dados[i] + dados[i + 1] + dados[i + 2]) / 3;
        return soma / (dados.length / 4);
      }

      host.dataset.grainLuma = luminanciaDoGrao(grao).toFixed(0);
      host.dataset.flames = String(chamas.length);
      host.dataset.dunes = String([fundo, meio, frente].length);

      const sombra = new THREE.Mesh(
        new THREE.PlaneGeometry(0.62, 0.12),
        new THREE.MeshBasicMaterial({
          map: canvasTexture(
            (ctx, w, h) => {
              const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
              grad.addColorStop(0, 'rgba(44, 26, 8, 0.72)');
              grad.addColorStop(0.55, 'rgba(44, 26, 8, 0.32)');
              grad.addColorStop(1, 'rgba(44, 26, 8, 0)');
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, w, h);
            },
            256,
            64
          ),
          transparent: true,
          depthWrite: false
        })
      );
      sombra.position.set(0, -0.9, 0.22);
      sombra.scale.set(1.1, 0.9, 1);
      sceneRoot.add(sombra);

      // o sol puxa o olho para a direita; dois pássaros e uma pedra seguram o lado esquerdo
      const passaro = canvasTexture(
        (ctx, w, h) => {
          ctx.strokeStyle = 'rgba(94, 66, 34, 0.55)';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(w * 0.12, h * 0.62);
          ctx.quadraticCurveTo(w * 0.3, h * 0.32, w * 0.5, h * 0.6);
          ctx.quadraticCurveTo(w * 0.7, h * 0.32, w * 0.88, h * 0.62);
          ctx.stroke();
        },
        128,
        64
      );

      const aves = new THREE.Group();
      for (const [x, y, escala] of [
        [-0.78, 0.42, 0.16],
        [-0.62, 0.3, 0.12]
      ]) {
        const ave = new THREE.Mesh(
          new THREE.PlaneGeometry(escala, escala * 0.5),
          new THREE.MeshBasicMaterial({ map: passaro, transparent: true, depthWrite: false })
        );
        ave.position.set(x, y, 0.1);
        aves.add(ave);
      }
      sceneRoot.add(aves);

      const pedra = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.16),
        new THREE.MeshBasicMaterial({
          map: canvasTexture(
            (ctx, w, h) => {
              ctx.fillStyle = '#7d5a33';
              ctx.beginPath();
              ctx.ellipse(w * 0.5, h * 0.62, w * 0.34, h * 0.3, -0.08, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = 'rgba(255, 224, 178, 0.35)';
              ctx.beginPath();
              ctx.ellipse(w * 0.44, h * 0.5, w * 0.16, h * 0.1, -0.3, 0, Math.PI * 2);
              ctx.fill();
            },
            128,
            64
          ),
          transparent: true
        })
      );
      pedra.position.set(-1.02, -0.86, 0.24);
      sceneRoot.add(pedra);

      sceneRoot.add(bush);

      // poeira no ar
      const poeira = 120;
      const posicoes = new Float32Array(poeira * 3);
      for (let i = 0; i < poeira; i++) {
        posicoes[i * 3] = (Math.random() - 0.5) * 3.6;
        posicoes[i * 3 + 1] = -1 + Math.random() * 2;
        posicoes[i * 3 + 2] = 0.6;
      }
      const geometria = new THREE.BufferGeometry();
      geometria.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
      const motes = new THREE.Points(
        geometria,
        new THREE.PointsMaterial({
          color: 0xfff0cf,
          size: 0.008,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      sceneRoot.add(motes);

      function resize() {
        const width = host!.clientWidth;
        const height = host!.clientHeight;
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        const aspect = width / height;
        camera.left = -aspect;
        camera.right = aspect;
        camera.top = 1;
        camera.bottom = -1;
        camera.updateProjectionMatrix();
      }

      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);

      let last = performance.now();

      function draw(now: number) {
        const delta = (now - last) / 1000;
        last = now;
        const t = now / 1000;

        if (!reduced) {
          // deriva lenta: o deserto respira, não se move
          fundo.position.x = Math.sin(t * 0.05) * 0.02;
          meio.position.x = Math.sin(t * 0.07 + 1) * 0.035;
          frente.position.x = Math.sin(t * 0.09 + 2) * 0.05;
          bush.rotation.z = Math.sin(t * 0.4) * 0.006;

          for (const item of fogo) {
            const tremor = Math.sin(t * item.ritmo + item.fase);
            const altura = item.base * (1 + tremor * 0.16);
            item.sprite.scale.set(altura * item.estreiteza * (1 + tremor * 0.1), altura, 1);
            item.sprite.material.opacity = 0.7 + tremor * 0.25;
            item.sprite.material.rotation = Math.sin(t * item.ritmo * 0.7 + item.fase) * 0.16;
            item.sprite.position.x =
              item.xBase + Math.sin(t * item.ritmo * 0.5 + item.fase) * 0.004;
          }
          halo.material.opacity = 0.85 + Math.sin(t * 2.3) * 0.12;

          const atributo = geometria.getAttribute('position') as InstanceType<
            typeof THREE.BufferAttribute
          >;
          for (let i = 0; i < poeira; i++) {
            atributo.setY(i, atributo.getY(i) + delta * 0.012);
            if (atributo.getY(i) > 1) atributo.setY(i, -1);
          }
          atributo.needsUpdate = true;
        }

        renderer.render(sceneRoot, camera);
        frame = requestAnimationFrame(draw);
      }

      if (reduced) {
        renderer.render(sceneRoot, camera);
      } else {
        frame = requestAnimationFrame(draw);
      }

      const onVisibility = () => {
        if (document.hidden) {
          cancelAnimationFrame(frame);
          frame = 0;
        } else if (!reduced && !frame) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      };
      document.addEventListener('visibilitychange', onVisibility);

      cleanup = () => {
        cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange', onVisibility);
        observer.disconnect();
        sceneRoot.traverse((objeto) => {
          const mesh = objeto as InstanceType<typeof THREE.Mesh>;
          mesh.geometry?.dispose?.();
          const material = mesh.material as
            InstanceType<typeof THREE.MeshBasicMaterial> | undefined;
          material?.map?.dispose?.();
          material?.dispose?.();
        });
        geometria.dispose();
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
  class="cena"
  bind:this={host}
  data-testid="jornada-cena"
  data-scene={scene}
  data-progress={progress}
>
  <div class="vinheta" aria-hidden="true"></div>
</div>

<style>
  .cena {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 16px;
    overflow: hidden;
    background: #e3b374;
    box-shadow: 0 30px 60px -50px rgba(70, 46, 22, 0.9);
  }

  .cena :global(canvas) {
    display: block;
  }

  /* a cena é um vitral dentro do papel: as bordas esquentam, o centro fica claro */
  .vinheta {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(120% 100% at 50% 42%, transparent 52%, rgba(92, 62, 26, 0.16) 100%),
      linear-gradient(to bottom, rgba(246, 234, 209, 0.28), transparent 22%);
    mix-blend-mode: multiply;
  }
</style>
