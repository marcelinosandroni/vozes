/**
 * The drawing of the spirit, on plain 2D canvases that become textures.
 *
 * Canvas instead of modelled geometry on purpose: a six-point star and a small angel with a
 * pointing hand are drawings, not meshes, and a 256px texture costs a fraction of the vertices.
 * Everything is drawn in gold on transparent, so the app's warm palette shows through.
 */

const GOLD = '#e8c46a';
const GOLD_DEEP = '#c9a227';
const PARCHMENT = '#fff6e0';

export function sizeTexture(size = 256): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function glow(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, alpha = 0.5) {
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  gradient.addColorStop(0, `rgba(255, 236, 190, ${alpha})`);
  gradient.addColorStop(0.45, `rgba(232, 196, 106, ${alpha * 0.35})`);
  gradient.addColorStop(1, 'rgba(232, 196, 106, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * The resting star: mostly light, barely a shape.
 *
 * A real star seen through glass is a white core, a warm halo, two long diffraction spikes and a
 * few short ones at 45°. Almost all of the drawing is the halo, which is why it reads as brightness
 * instead of a gold sticker.
 */
export function drawStar(): HTMLCanvasElement {
  const canvas = sizeTexture(384);
  const ctx = canvas.getContext('2d')!;
  const c = canvas.width / 2;

  // halo: white heart, cream shoulder, gold dust, nothing at the edge
  const halo = ctx.createRadialGradient(c, c, 0, c, c, c);
  halo.addColorStop(0, 'rgba(255, 255, 255, 1)');
  halo.addColorStop(0.06, 'rgba(255, 255, 255, 1)');
  halo.addColorStop(0.14, 'rgba(255, 252, 244, 0.92)');
  halo.addColorStop(0.3, 'rgba(255, 240, 205, 0.42)');
  halo.addColorStop(0.6, 'rgba(248, 220, 150, 0.12)');
  halo.addColorStop(1, 'rgba(240, 205, 120, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();

  const ray = (length: number, width: number, alpha: number, angle: number) => {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(angle);
    const gradient = ctx.createLinearGradient(0, 0, length, 0);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    gradient.addColorStop(0.25, `rgba(255, 253, 246, ${alpha * 0.72})`);
    gradient.addColorStop(0.6, `rgba(255, 240, 205, ${alpha * 0.22})`);
    gradient.addColorStop(1, 'rgba(255, 236, 190, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, -width);
    ctx.quadraticCurveTo(length * 0.5, -width * 0.18, length, 0);
    ctx.quadraticCurveTo(length * 0.5, width * 0.18, 0, width);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // long vertical and horizontal spikes, then the diagonal ones a star has when it is bright
  for (let i = 0; i < 4; i++) ray(c * 0.98, c * 0.035, 0.96, (Math.PI / 2) * i);
  for (let i = 0; i < 4; i++) ray(c * 0.5, c * 0.02, 0.42, Math.PI / 4 + (Math.PI / 2) * i);

  // white core, with a bloom that spills over the spikes
  const core = ctx.createRadialGradient(c, c, 0, c, c, c * 0.22);
  core.addColorStop(0, 'rgba(255, 255, 255, 1)');
  core.addColorStop(0.45, 'rgba(255, 255, 255, 0.85)');
  core.addColorStop(1, 'rgba(255, 246, 220, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(c, c, c * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 1)';
  ctx.shadowColor = 'rgba(255, 246, 220, 1)';
  ctx.shadowBlur = 34;
  ctx.beginPath();
  ctx.arc(c, c, c * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  return canvas;
}

/** A streak that reads as "moving fast", drawn left-to-right along the travel direction. */
export function drawComet(): HTMLCanvasElement {
  const canvas = sizeTexture();
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  const tail = ctx.createLinearGradient(0, h / 2, w * 0.82, h / 2);
  tail.addColorStop(0, 'rgba(232, 196, 106, 0)');
  tail.addColorStop(0.65, 'rgba(232, 196, 106, 0.42)');
  tail.addColorStop(1, 'rgba(255, 236, 190, 0.95)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(0, h / 2 - 2);
  ctx.quadraticCurveTo(w * 0.7, h / 2 - 13, w * 0.9, h / 2);
  ctx.quadraticCurveTo(w * 0.7, h / 2 + 13, 0, h / 2 + 2);
  ctx.closePath();
  ctx.fill();

  glow(ctx, w * 0.86, h / 2, w * 0.18, 0.85);
  ctx.fillStyle = PARCHMENT;
  ctx.beginPath();
  ctx.arc(w * 0.86, h / 2, w * 0.035, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/** Smaller and sharper than the comet: a stone falling, not a messenger arriving. */
export function drawMeteor(): HTMLCanvasElement {
  const canvas = sizeTexture();
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  const tail = ctx.createLinearGradient(0, h / 2, w, h / 2);
  tail.addColorStop(0, 'rgba(201, 162, 39, 0)');
  tail.addColorStop(0.7, 'rgba(232, 196, 106, 0.55)');
  tail.addColorStop(1, 'rgba(255, 250, 236, 1)');
  ctx.strokeStyle = tail;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.62);
  ctx.quadraticCurveTo(w * 0.6, h * 0.5, w * 0.92, h * 0.46);
  ctx.stroke();

  glow(ctx, w * 0.92, h * 0.46, w * 0.13, 0.9);
  ctx.fillStyle = PARCHMENT;
  ctx.beginPath();
  ctx.arc(w * 0.92, h * 0.46, w * 0.028, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/**
 * The little angel: wings, a hand pointing to the right, and a smile.
 *
 * Drawn with a heavier hand than the light shapes on purpose — gold-on-cream at this size vanishes
 * into the paper. The robe is near-white with an ink outline, the wings a deeper gold, and there is
 * a soft shadow behind it so the figure lifts off the page instead of dissolving into it.
 */
export function drawAngel(): HTMLCanvasElement {
  const canvas = sizeTexture(320);
  const ctx = canvas.getContext('2d')!;
  const c = canvas.width / 2;
  const cy = canvas.height * 0.52;
  const INK = '#7a5410';

  // soft shadow disc: what makes the figure readable on parchment
  const shadow = ctx.createRadialGradient(c, cy, 0, c, cy, canvas.width * 0.46);
  shadow.addColorStop(0, 'rgba(60, 40, 10, 0.16)');
  shadow.addColorStop(0.55, 'rgba(60, 40, 10, 0.07)');
  shadow.addColorStop(1, 'rgba(60, 40, 10, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(c, cy, canvas.width * 0.46, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // wings
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(c + side * 8, cy - 16);
    ctx.quadraticCurveTo(c + side * 64, cy - 54, c + side * 78, cy + 4);
    ctx.quadraticCurveTo(c + side * 50, cy - 2, c + side * 12, cy + 15);
    ctx.closePath();
    ctx.fillStyle = 'rgba(214, 168, 60, 0.55)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // robe
  ctx.beginPath();
  ctx.moveTo(c, cy - 27);
  ctx.quadraticCurveTo(c + 27, cy - 6, c + 21, cy + 35);
  ctx.quadraticCurveTo(c, cy + 45, c - 21, cy + 35);
  ctx.quadraticCurveTo(c - 27, cy - 6, c, cy - 27);
  ctx.closePath();
  ctx.fillStyle = '#fffdf6';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // head
  ctx.beginPath();
  ctx.arc(c, cy - 39, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8e6';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // smile
  ctx.beginPath();
  ctx.arc(c, cy - 34, 8.5, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // eyes, closed-happy or open depending on the mood the action sets; open here
  ctx.fillStyle = INK;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(c + side * 6, cy - 42, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // halo
  ctx.beginPath();
  ctx.ellipse(c, cy - 60, 21, 6.5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.stroke();

  // pointing arm
  ctx.beginPath();
  ctx.moveTo(c + 16, cy - 8);
  ctx.quadraticCurveTo(c + 48, cy - 17, c + 67, cy - 27);
  ctx.strokeStyle = '#fff8e6';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(c + 69, cy - 28, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8e6';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  return canvas;
}


/** Um coração pequeno, para as ações fofas. */
export function drawHeart(size = 128): HTMLCanvasElement {
  const canvas = sizeTexture(size);
  const ctx = canvas.getContext('2d')!;
  const c = canvas.width / 2;
  const s = canvas.width * 0.3;

  ctx.fillStyle = 'rgba(226, 106, 128, 0.96)';
  ctx.strokeStyle = 'rgba(255, 245, 245, 0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(c, c + s * 0.75);
  ctx.bezierCurveTo(c - s * 1.4, c - s * 0.3, c - s * 0.55, c - s * 1.15, c, c - s * 0.35);
  ctx.bezierCurveTo(c + s * 0.55, c - s * 1.15, c + s * 1.4, c - s * 0.3, c, c + s * 0.75);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  return canvas;
}

/** Flecha vista de cima, ponta para a direita — o arco aponta para onde ela vai. */
export function drawArrow(size = 160): HTMLCanvasElement {
  const canvas = sizeTexture(size);
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  const y = h / 2;

  ctx.strokeStyle = '#8a6115';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.08, y);
  ctx.lineTo(w * 0.72, y);
  ctx.stroke();

  ctx.strokeStyle = '#fff8e6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, y);
  ctx.lineTo(w * 0.72, y);
  ctx.stroke();

  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(w * 0.94, y);
  ctx.lineTo(w * 0.7, y - h * 0.1);
  ctx.lineTo(w * 0.7, y + h * 0.1);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#8a6115';
  ctx.lineWidth = 4;
  for (const dy of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(w * 0.08, y);
    ctx.lineTo(w * 0.21, y + dy * h * 0.11);
    ctx.stroke();
  }

  return canvas;
}

/** Feixe suave, para a abdução. Desenhado na vertical. */
export function drawBeam(size = 256): HTMLCanvasElement {
  const canvas = sizeTexture(size);
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, 'rgba(255, 252, 240, 0.9)');
  gradient.addColorStop(0.45, 'rgba(255, 240, 200, 0.4)');
  gradient.addColorStop(1, 'rgba(255, 236, 190, 0)');
  ctx.fillStyle = gradient;

  ctx.beginPath();
  ctx.moveTo(w * 0.36, 0);
  ctx.lineTo(w * 0.64, 0);
  ctx.lineTo(w * 0.86, h);
  ctx.lineTo(w * 0.14, h);
  ctx.closePath();
  ctx.fill();

  return canvas;
}
