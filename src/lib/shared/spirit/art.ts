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
 * The little angel: wings, a hand pointing to the right, and a smile. It is meant to be read at a
 * glance — a suggestion, not an illustration.
 */
export function drawAngel(): HTMLCanvasElement {
  const canvas = sizeTexture(320);
  const ctx = canvas.getContext('2d')!;
  const c = canvas.width / 2;
  const cy = canvas.height * 0.52;

  glow(ctx, c, cy, canvas.width * 0.44, 0.5);

  ctx.strokeStyle = GOLD;
  ctx.fillStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.shadowColor = GOLD_DEEP;
  ctx.shadowBlur = 10;

  // wings: two arcs behind the body
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(c + side * 8, cy - 16);
    ctx.quadraticCurveTo(c + side * 62, cy - 52, c + side * 74, cy + 2);
    ctx.quadraticCurveTo(c + side * 50, cy - 2, c + side * 12, cy + 14);
    ctx.closePath();
    ctx.fillStyle = 'rgba(232,196,106,0.34)';
    ctx.fill();
    ctx.stroke();
  }

  // robe
  ctx.fillStyle = 'rgba(255, 246, 224, 0.92)';
  ctx.beginPath();
  ctx.moveTo(c, cy - 26);
  ctx.quadraticCurveTo(c + 26, cy - 6, c + 20, cy + 34);
  ctx.quadraticCurveTo(c, cy + 44, c - 20, cy + 34);
  ctx.quadraticCurveTo(c - 26, cy - 6, c, cy - 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOLD_DEEP;
  ctx.stroke();

  // head
  ctx.beginPath();
  ctx.arc(c, cy - 38, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  ctx.stroke();

  // smile
  ctx.beginPath();
  ctx.arc(c, cy - 34, 8, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.strokeStyle = '#a8791b';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.lineWidth = 3;

  // eyes
  ctx.fillStyle = '#8a6115';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(c + side * 6, cy - 42, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // halo
  ctx.beginPath();
  ctx.ellipse(c, cy - 58, 20, 6, 0, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // pointing arm, to the right
  ctx.beginPath();
  ctx.moveTo(c + 16, cy - 8);
  ctx.quadraticCurveTo(c + 48, cy - 16, c + 66, cy - 26);
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(c + 68, cy - 27, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  ctx.strokeStyle = GOLD_DEEP;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.shadowBlur = 0;
  return canvas;
}