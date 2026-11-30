import { clamp, hasFinePointer, lerp, prefersReducedMotion, qs } from '../lib/dom';

/* ------------------------------------------------------------------ *
 * Geometry: the ground-floor plan in its own 1400x900 space. It is placed
 * on the sheet with the same transform the flat drawing uses, so each
 * extruded slice lines up exactly with the lines underneath.
 * ------------------------------------------------------------------ */
const PLACE = 'translate(48 78) scale(.46)';
const SLICES = 17; // wall height = SLICES * step (a low cutaway shows the rooms)
const WINDOW_BAND: readonly [number, number] = [6, 12];
const CAP_SLICES = 2; // coloured coping on top of the walls

const WALL_RING = 'M100 100H1300V800H100Z M112 112H1288V788H112Z';
const PARTITIONS = 'M600 112V380M600 460V500M112 500H700M700 500V788M1000 112V788M1000 450H1288M860 500H1000';
const WINDOWS: ReadonlyArray<readonly [x: number, y: number, w: number, h: number]> = [
  [250, 94, 200, 24], [750, 94, 180, 24], [94, 230, 24, 170],
  [1282, 200, 24, 200], [1282, 560, 24, 170], [300, 782, 260, 24],
];

/** Palette: warm, calm materials with a few saturated accents. */
const C = {
  lawn: '#bfe0a6',
  wallLow: '#bfae93',
  wallHigh: '#f5efe4',
  coping: '#e2725b',
  glass: '#86cdf0',
  oak: '#e2c294',
  oakDark: '#d4ad7c',
  tile: '#efe9df',
  bathTile: '#8fd6cc',
  hall: '#d6dadc',
  deck: '#c2ad8e',
  water: '#34b6d8',
  coral: '#e36f5f',
  teal: '#2f9bb0',
  mustard: '#e5b53f',
  sage: '#7fb069',
  walnut: '#8a5535',
  slate: '#3d5a80',
  ink: '#1d1d1d',
} as const;

/** Linear blend of two #rrggbb colours. */
function mix(a: string, b: string, t: number): string {
  const ch = (hex: string, o: number): number => parseInt(hex.slice(o, o + 2), 16);
  const part = (o: number): string =>
    Math.round(ch(a, o) + (ch(b, o) - ch(a, o)) * t).toString(16).padStart(2, '0');
  return `#${part(1)}${part(3)}${part(5)}`;
}
const lighten = (hex: string, t: number): string => mix(hex, '#ffffff', t);
const darken = (hex: string, t: number): string => mix(hex, '#000000', t);

type Painter = (fill: string, stroke: string) => string;
const rect = (x: number, y: number, w: number, h: number): Painter => (fill, stroke) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
const circle = (cx: number, cy: number, r: number): Painter => (fill, stroke) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
const ring = (d: string): Painter => (fill, stroke) =>
  `<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="3"/>`;

/** A prism with `h` slices of height. `side` colours the faces, `top` the final slice. */
interface Solid {
  readonly h: number;
  readonly side: string;
  readonly top: string;
  readonly paint: Painter;
  readonly outline?: boolean; // draw a thin edge on the top slice
}

// Drawn bottom-to-top within every slice, so later entries sit on earlier ones.
const SOLIDS: readonly Solid[] = [
  // ground
  { h: 1, side: C.lawn, top: C.lawn, paint: rect(20, 20, 1360, 860) },
  // floors, one finish per room
  { h: 1, side: C.oak, top: C.oak, paint: rect(112, 112, 488, 388) }, // bedroom
  { h: 1, side: C.tile, top: C.tile, paint: rect(600, 112, 400, 388) }, // kitchen + dining
  { h: 1, side: C.bathTile, top: C.bathTile, paint: rect(1000, 112, 288, 338) }, // bath
  { h: 1, side: C.hall, top: C.hall, paint: rect(1000, 450, 288, 338) }, // stair hall
  { h: 1, side: C.oakDark, top: C.oakDark, paint: rect(112, 500, 588, 288) }, // living
  { h: 1, side: C.deck, top: C.deck, paint: rect(700, 500, 300, 288) }, // terrace deck
  { h: 1, side: C.water, top: C.water, paint: rect(740, 540, 220, 200) }, // pool water
  { h: 2, side: '#f4f4f4', top: '#ffffff', outline: true, paint: ring('M728 528h244v224h-244z M740 540h220v200h-220z') }, // pool coping

  // bedroom
  { h: 4, side: '#f1eee7', top: '#ffffff', outline: true, paint: rect(150, 150, 240, 270) }, // bed
  { h: 5, side: darken(C.coral, 0.1), top: C.coral, outline: true, paint: rect(150, 270, 240, 150) }, // blanket
  { h: 6, side: '#eeeeee', top: '#ffffff', outline: true, paint: rect(165, 165, 95, 50) }, // pillows
  { h: 6, side: '#eeeeee', top: '#ffffff', outline: true, paint: rect(280, 165, 95, 50) },
  { h: 11, side: C.walnut, top: lighten(C.walnut, 0.18), outline: true, paint: rect(440, 125, 130, 50) }, // wardrobe

  // living room
  { h: 5, side: darken(C.teal, 0.12), top: C.teal, outline: true, paint: rect(150, 560, 280, 80) }, // sofa
  { h: 5, side: darken(C.teal, 0.12), top: C.teal, outline: true, paint: rect(150, 660, 80, 110) },
  { h: 3, side: '#c9a36b', top: '#e8c791', outline: true, paint: rect(260, 680, 150, 70) }, // coffee table
  { h: 4, side: darken(C.mustard, 0.1), top: C.mustard, outline: true, paint: circle(540, 700, 34) }, // pouf

  // dining + kitchen
  { h: 5, side: '#b97a3e', top: '#dc9d5b', outline: true, paint: circle(800, 300, 70) }, // table
  { h: 3, side: darken(C.coral, 0.1), top: C.coral, outline: true, paint: circle(800, 190, 22) }, // chairs
  { h: 3, side: darken(C.teal, 0.1), top: C.teal, outline: true, paint: circle(910, 300, 22) },
  { h: 3, side: darken(C.mustard, 0.1), top: C.mustard, outline: true, paint: circle(690, 300, 22) },
  { h: 3, side: darken(C.sage, 0.1), top: C.sage, outline: true, paint: circle(800, 410, 22) },
  { h: 8, side: C.slate, top: '#f6f6f6', outline: true, paint: rect(730, 125, 230, 50) }, // kitchen counter

  // bath
  { h: 5, side: '#f4f4f4', top: '#ffffff', outline: true, paint: ring('M1040 140h220v95h-220z M1052 152h196v71h-196z') }, // tub
  { h: 2, side: '#6ac6ea', top: '#8bd6f3', paint: rect(1052, 152, 196, 71) }, // bath water
  { h: 6, side: '#e4eaed', top: '#ffffff', outline: true, paint: rect(1040, 290, 70, 90) }, // vanity
  { h: 2, side: '#8bd6f3', top: '#a9e2f7', paint: circle(1210, 330, 26) }, // shower tray

  // stairs
  { h: 9, side: '#c68e57', top: '#e3aa6f', outline: true, paint: rect(1040, 500, 220, 250) },
];
const STAIR_TREADS = 'M1040 530H1260M1040 560H1260M1040 590H1260M1040 620H1260M1040 650H1260M1040 680H1260M1040 710H1260';
const STAIR_TOP = 9;

interface Tree {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly crown: string;
}
const TREES: readonly Tree[] = [
  { x: 56, y: 150, r: 40, crown: '#4f9d55' },
  { x: 54, y: 480, r: 34, crown: '#6bb55b' },
  { x: 56, y: 810, r: 38, crown: '#3f8f5c' },
  { x: 1350, y: 150, r: 38, crown: '#5aa95a' },
  { x: 1348, y: 450, r: 32, crown: '#e59a3c' }, // an autumn accent
  { x: 1350, y: 810, r: 40, crown: '#4a9a58' },
  { x: 420, y: 850, r: 26, crown: '#6bb55b' },
  { x: 900, y: 850, r: 28, crown: '#3f8f5c' },
];
const TRUNK = 5;
const CROWN_START = 4;
const CROWN_SLICES = 11;

/** One horizontal cut through the model at height `k`. */
function slice(k: number): string {
  const parts: string[] = [];

  for (const s of SOLIDS) {
    if (k < s.h - 1) parts.push(s.paint(s.side, 'none'));
    else if (k === s.h - 1) parts.push(s.paint(s.top, s.outline ? 'rgba(0,0,0,.28)' : 'none'));
  }
  if (k === STAIR_TOP - 1) parts.push(`<path d="${STAIR_TREADS}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`);

  // trees: a trunk, then a crown that swells and tapers
  for (const t of TREES) {
    if (k < TRUNK) parts.push(circle(t.x, t.y, 5)('#7a5232', 'none'));
    const j = k - CROWN_START;
    if (j >= 0 && j < CROWN_SLICES) {
      const radius = Math.max(5, t.r * Math.sin((Math.PI * (j + 1)) / (CROWN_SLICES + 1)));
      parts.push(circle(t.x, t.y, radius)(lighten(t.crown, (j / CROWN_SLICES) * 0.35), 'none'));
    }
  }

  // walls shade from stone at the base to cream near the top, with a coloured coping
  const capped = k >= SLICES - CAP_SLICES;
  const wallFill = capped ? C.coping : mix(C.wallLow, C.wallHigh, k / (SLICES - CAP_SLICES));
  parts.push(`<path d="${WALL_RING}" fill="${wallFill}" fill-rule="evenodd"/>`);
  parts.push(`<path d="${PARTITIONS}" fill="none" stroke="${wallFill}" stroke-width="12"/>`);

  if (k >= WINDOW_BAND[0] && k <= WINDOW_BAND[1]) {
    const glass = mix(C.glass, '#d8f0fb', (k - WINDOW_BAND[0]) / (WINDOW_BAND[1] - WINDOW_BAND[0]));
    for (const [x, y, w, h] of WINDOWS) {
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${glass}" opacity=".95"/>`);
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
