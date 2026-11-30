import { clamp, hasFinePointer, lerp, prefersReducedMotion, qs, qsa } from '../lib/dom';

interface Layer {
  readonly el: SVGGElement;
  readonly depth: number;
}

const MAX_TILT_X = 5; // degrees
const MAX_TILT_Y = 8;
const SHIFT_X = 16; // px (SVG user units) per depth step
const SHIFT_Y = 11;

/**
 * Makes the drawing sheet in the "Firm" section react to the pointer: the whole
 * sheet tilts toward the cursor and each drawing slides by a different amount,
 * so the plan, elevation, site plan and section feel stacked in depth.
 */
export function initPlanHover(): void {
  const section = qs('.firm');
  const sheet = qs<SVGSVGElement>('.firm__sheet');
  if (!section || !sheet || !hasFinePointer || prefersReducedMotion) return;

  const layers: Layer[] = qsa<SVGGElement>('.firm__sheet .layer').map((el) => ({
    el,
    depth: Number(el.dataset.depth) || 1,
  }));

  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let raf = 0;

  const render = (): void => {
    x = lerp(x, targetX, 0.09);
    y = lerp(y, targetY, 0.09);

    sheet.style.setProperty('--rx', `${(-y * MAX_TILT_X).toFixed(3)}deg`);
    sheet.style.setProperty('--ry', `${(x * MAX_TILT_Y).toFixed(3)}deg`);
    // The shadow slides opposite to the tilt, like a light fixed above the desk.
    sheet.style.setProperty('--sx', `${(-x * 26).toFixed(1)}px`);
    sheet.style.setProperty('--sy', `${(40 - y * 14).toFixed(1)}px`);

    for (const { el, depth } of layers) {
      el.style.transform = `translate(${(x * depth * SHIFT_X).toFixed(2)}px, ${(y * depth * SHIFT_Y).toFixed(2)}px)`;
    }

    const settled = Math.abs(x - targetX) < 0.001 && Math.abs(y - targetY) < 0.001;
    raf = settled ? 0 : requestAnimationFrame(render);
  };

  const kick = (): void => {
    if (!raf) raf = requestAnimationFrame(render);
  };

  section.addEventListener('pointermove', (e) => {
    const r = sheet.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    // Far from the sheet the effect fades out instead of saturating.
    const reach = clamp(1 - (Math.max(Math.abs(nx), Math.abs(ny)) - 1) / 0.8, 0, 1);
    targetX = clamp(nx, -1, 1) * reach;
    targetY = clamp(ny, -1, 1) * reach;
    kick();
  });

  section.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    kick();
  });
}
