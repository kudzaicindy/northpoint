import type { HouseModule, HouseScene } from '../house/api';
import { clamp, lerp, prefersReducedMotion, qs } from '../lib/dom';

/* ------------------------------------------------------------------ *
 * The WebGL house is a separate bundle (three.js is far larger than the rest
 * of the site), so it is only fetched once the Firm section is near the screen.
 * ------------------------------------------------------------------ */
const SELF = document.currentScript instanceof HTMLScriptElement ? document.currentScript.src : '';
const HOUSE_URL = SELF ? new URL(`house.js${new URL(SELF).search}`, SELF).href : 'assets/js/house.js';

function loadHouse(): Promise<HouseModule> {
  return new Promise((resolve, reject) => {
    if (window.ArcHouse) {
      resolve(window.ArcHouse);
      return;
    }
    const script = document.createElement('script');
    script.src = HOUSE_URL;
    script.async = true;
    script.onload = () => (window.ArcHouse ? resolve(window.ArcHouse) : reject(new Error('house.js did not register')));
    script.onerror = () => reject(new Error('house.js failed to load'));
    document.head.appendChild(script);
  });
}

const TILT = 44; // degrees the sheet lies back at full height
const TURN = -38; // base isometric turn
const ORBIT_Z = 26; // extra turn from horizontal mouse position
const ORBIT_X = 7; // extra tilt from vertical mouse position
const SHRINK = 0.2; // the rotated sheet is wider, so scale it down a little

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Mouse hover drives the model only with a real pointer and a wide layout; otherwise it orbits by itself. */
const pointerDriven = (): boolean => innerWidth > 900 && matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;

/**
 * Moving the pointer over the plan builds the house up out of the drawing and swings
 * the sheet into an isometric view that follows the mouse. Leaving it lays the
 * model back down into the flat plan. On touch screens and narrow windows, where there is no
 * hover, the house builds itself and slowly turns while the section is on screen.
 */
export function initPlanHover(): void {
  const section = qs('.firm');
  const stage = qs<HTMLElement>('.firm__stage');
  const model = qs<HTMLElement>('.firm__model');
  const flatPlan = qs<SVGSVGElement>('.firm__sheet');
  if (!section || !stage || !model || !flatPlan || prefersReducedMotion) return;

  let scene: HouseScene | null = null;
  let stageWidth = stage.getBoundingClientRect().width;

  new ResizeObserver(([entry]) => {
    if (!entry) return;
    stageWidth = entry.contentRect.width;
    scene?.resize(stageWidth);
  }).observe(stage);

  const loader = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      loader.disconnect();
      loadHouse()
        .then((api) => {
          scene = api.create({
            image: stage.dataset.render ?? 'assets/img/northpoint-apartments.jpg',
            depth: stage.dataset.depth ?? 'assets/img/northpoint-depth.png',
          });
          stage.appendChild(scene.canvas);
          scene.resize(stageWidth);
          kick();
        })
        .catch((err: unknown) => {
          scene = null; // no WebGL or the file is missing: the drawing still tilts, just without the house
          console.warn('[northpoint] 3D house unavailable:', err);
        });
    },
    { rootMargin: '600px 0px' },
  );
  loader.observe(section);

  let rise = 0; // 0 = flat plan, 1 = full 3D
  let targetRise = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let raf = 0;
  let onScreen = false;

  const render = (now = performance.now()): void => {
    if (!pointerDriven()) {
      // hands-free mode: build up while visible and sway gently
      targetRise = onScreen ? 1 : 0;
      targetX = onScreen ? Math.sin(now / 2600) * 0.9 : 0;
      targetY = onScreen ? Math.cos(now / 3400) * 0.35 : 0;
    }
    rise = lerp(rise, targetRise, 0.06);
    x = lerp(x, targetX, 0.08);
    y = lerp(y, targetY, 0.08);

    const e = smooth(clamp(rise, 0, 1));
    const tilt = e * (TILT - y * ORBIT_X);
    const turn = -1.2 * (1 - e) + e * (TURN + x * ORBIT_Z);
    const scale = 1 - e * SHRINK;

    stage.style.setProperty('--p', e.toFixed(4));
    stage.style.setProperty('--ax', `${tilt.toFixed(3)}deg`);
    stage.style.setProperty('--az', `${turn.toFixed(3)}deg`);
    stage.style.setProperty('--sc', scale.toFixed(4));
    flatPlan.style.opacity = (1 - smooth(clamp(e * 1.8, 0, 1))).toFixed(3);
    stage.classList.toggle('is-3d', e > 0.05);

    try {
      scene?.render({ rise: e, tiltDeg: tilt, turnDeg: turn, scale, lookX: x, lookY: y });
    } catch (err) {
      scene?.dispose(); // a lost or broken GL context must not freeze the drawing's own motion
      scene = null;
      console.warn('[northpoint] 3D house stopped:', err);
    }

    const settled =
      !(onScreen && !pointerDriven()) &&
      Math.abs(rise - targetRise) < 0.0008 &&
      Math.abs(x - targetX) < 0.001 &&
      Math.abs(y - targetY) < 0.001;
    raf = settled ? 0 : requestAnimationFrame(render);
  };

  function kick(): void {
    if (!raf) raf = requestAnimationFrame(render);
  }

  new IntersectionObserver(
    ([entry]) => {
      onScreen = !!entry && entry.isIntersecting;
      kick();
    },
    { threshold: 0.45 },
  ).observe(stage);
  addEventListener('resize', kick);

  section.addEventListener('pointermove', (e) => {
    if (!pointerDriven()) return;
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const over = Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.1;
    targetRise = over ? 1 : 0;
    targetX = over ? clamp(nx, -1, 1) : 0;
    targetY = over ? clamp(ny, -1, 1) : 0;
    kick();
  });

  section.addEventListener('pointerleave', () => {
    if (!pointerDriven()) return;
    targetRise = 0;
    targetX = 0;
    targetY = 0;
    kick();
  });
}
