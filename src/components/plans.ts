import { clamp, hasFinePointer, lerp, prefersReducedMotion, qs } from '../lib/dom';

/* ------------------------------------------------------------------ *
 * Geometry: the ground-floor plan in its own 1400x900 space. It is placed
 * on the sheet with the same transform the flat drawing uses, so each
 * extruded slice lines up exactly with the lines underneath.
 * ------------------------------------------------------------------ */
const PLACE = 'translate(48 78) scale(.46)';
const SLICES = 28; // wall height = SLICES * step
const WINDOW_BAND: readonly [number, number] = [9, 20];

const WALL_RING = 'M100 100H1300V800H100Z M112 112H1288V788H112Z';
const PARTITIONS = 'M600 112V380M600 460V500M112 500H700M700 500V788M1000 112V788M1000 450H1288M860 500H1000';
const WINDOWS: ReadonlyArray<readonly [x: number, y: number, w: number, h: number]> = [
  [250, 94, 200, 24], [750, 94, 180, 24], [94, 230, 24, 170],
  [1282, 200, 24, 200], [1282, 560, 24, 170], [300, 782, 260, 24],
];

type Furniture = { readonly h: number; readonly svg: (fill: string, stroke: string) => string };
const rect = (x: number, y: number, w: number, h: number) => (fill: string, stroke: string): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
const circle = (cx: number, cy: number, r: number) => (fill: string, stroke: string): string =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;

const FURNITURE: readonly Furniture[] = [
  { h: 4, svg: rect(150, 150, 240, 270) }, // bed
  { h: 6, svg: rect(165, 165, 95, 50) }, // pillows
  { h: 6, svg: rect(280, 165, 95, 50) },
  { h: 11, svg: rect(440, 125, 130, 50) }, // wardrobe
  { h: 5, svg: rect(150, 560, 280, 80) }, // sofa
  { h: 4, svg: rect(150, 660, 80, 110) },
  { h: 3, svg: rect(260, 680, 150, 70) }, // coffee table
  { h: 5, svg: circle(800, 300, 70) }, // dining table
  { h: 3, svg: circle(800, 190, 22) },
  { h: 3, svg: circle(910, 300, 22) },
  { h: 3, svg: circle(690, 300, 22) },
  { h: 3, svg: circle(800, 410, 22) },
  { h: 8, svg: rect(730, 125, 230, 50) }, // kitchen counter
  { h: 4, svg: rect(1040, 140, 220, 95) }, // bath
  { h: 6, svg: rect(1040, 290, 70, 90) },
  { h: 9, svg: rect(1040, 500, 220, 250) }, // stair block
];
const STAIR_TREADS = 'M1040 530H1260M1040 560H1260M1040 590H1260M1040 620H1260M1040 650H1260M1040 680H1260M1040 710H1260';
const STAIR_TOP = 9;

const DARK = '#1d1d1d';

/** One horizontal cut through the model at height `k`. */
function slice(k: number): string {
  const top = k === SLICES - 1;
  const parts: string[] = [];

  if (k === 0) parts.push(`<rect x="112" y="112" width="1176" height="676" fill="#efefef"/>`);

  for (const f of FURNITURE) {
    if (k < f.h - 1) parts.push(f.svg('#cfcfcf', 'none'));
    else if (k === f.h - 1) parts.push(f.svg('#ffffff', DARK));
  }
  if (k === STAIR_TOP - 1) parts.push(`<path d="${STAIR_TREADS}" fill="none" stroke="${DARK}" stroke-width="2"/>`);

  const wallFill = top ? '#f4f4f4' : DARK;
  parts.push(`<path d="${WALL_RING}" fill="${wallFill}" fill-rule="evenodd"/>`);
  parts.push(`<path d="${PARTITIONS}" fill="none" stroke="${wallFill}" stroke-width="12"/>`);

  if (k >= WINDOW_BAND[0] && k <= WINDOW_BAND[1]) {
    for (const [x, y, w, h] of WINDOWS) {
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e3ebee" opacity=".92"/>`);
    }
  }

  return `<svg class="firm__slice" viewBox="0 0 1000 720" style="--k:${k}" aria-hidden="true"><g transform="${PLACE}">${parts.join('')}</g></svg>`;
}

/* ------------------------------------------------------------------ *
 * Behaviour
 * ------------------------------------------------------------------ */
const TILT = 58; // degrees the sheet lies back at full height
const TURN = -38; // base isometric turn
const ORBIT_Z = 26; // extra turn from horizontal mouse position
const ORBIT_X = 7; // extra tilt from vertical mouse position
const SHRINK = 0.2; // the rotated sheet is wider, so scale it down a little

const smooth = (t: number): number => t * t * (3 - 2 * t);

/**
 * Moving the pointer over the plan lifts the walls out of the drawing and swings
 * the sheet into an isometric view that follows the mouse. Leaving it lays the
 * model back down into the flat plan.
 */
export function initPlanHover(): void {
  const section = qs('.firm');
  const stage = qs<HTMLElement>('.firm__stage');
  const model = qs<HTMLElement>('.firm__model');
  const flatPlan = qs<SVGGElement>('.firm__sheet .layer');
  if (!section || !stage || !model || !flatPlan || !hasFinePointer || prefersReducedMotion) return;

  const walls = document.createElement('div');
  walls.className = 'firm__walls';
  walls.setAttribute('aria-hidden', 'true');
  walls.innerHTML = Array.from({ length: SLICES }, (_, k) => slice(k)).join('');
  model.appendChild(walls);

  // One slice per ~2px at 800px wide; keeps the wall height proportional on any screen.
  new ResizeObserver(([entry]) => {
    if (entry) stage.style.setProperty('--step', `${(entry.contentRect.width / 400).toFixed(2)}px`);
  }).observe(stage);

  let rise = 0; // 0 = flat plan, 1 = full 3D
  let targetRise = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let raf = 0;

  const render = (): void => {
    rise = lerp(rise, targetRise, 0.06);
    x = lerp(x, targetX, 0.08);
    y = lerp(y, targetY, 0.08);

    const e = smooth(clamp(rise, 0, 1));
    stage.style.setProperty('--p', e.toFixed(4));
    stage.style.setProperty('--ax', `${(e * (TILT - y * ORBIT_X)).toFixed(3)}deg`);
    stage.style.setProperty('--az', `${(-1.2 * (1 - e) + e * (TURN + x * ORBIT_Z)).toFixed(3)}deg`);
    stage.style.setProperty('--sc', (1 - e * SHRINK).toFixed(4));

    const wallOpacity = clamp((e - 0.03) * 2, 0, 1);
    walls.style.setProperty('--wo', wallOpacity.toFixed(3));
    walls.style.setProperty('--wv', wallOpacity > 0 ? 'visible' : 'hidden');
    flatPlan.style.opacity = (1 - e * 0.85).toFixed(3);
    stage.classList.toggle('is-3d', e > 0.05);

    const settled =
      Math.abs(rise - targetRise) < 0.0008 && Math.abs(x - targetX) < 0.001 && Math.abs(y - targetY) < 0.001;
    raf = settled ? 0 : requestAnimationFrame(render);
  };

  const kick = (): void => {
    if (!raf) raf = requestAnimationFrame(render);
  };

  section.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const over = innerWidth > 900 && Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.1;
    targetRise = over ? 1 : 0;
    targetX = over ? clamp(nx, -1, 1) : 0;
    targetY = over ? clamp(ny, -1, 1) : 0;
    kick();
  });

  section.addEventListener('pointerleave', () => {
    targetRise = 0;
    targetX = 0;
    targetY = 0;
    kick();
  });
}
