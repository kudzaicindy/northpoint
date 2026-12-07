import type { HouseModule, HouseScene } from '../house/api';
import { clamp, lerp, prefersReducedMotion, qs } from '../lib/dom';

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

const TILT = 52;
const TURN = -38;
const ORBIT_Z = 34;
const ORBIT_X = 10;
const SHRINK = 0.2;
const smooth = (t: number): number => t * t * (3 - 2 * t);
const pointerDriven = (): boolean => innerWidth > 900 && matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;

async function ensureSheet(model: HTMLElement, planUrl: string | undefined): Promise<SVGSVGElement | null> {
  const existing = qs<SVGSVGElement>('.firm__sheet', model);
  if (existing) return existing;
  if (!planUrl) return null;

  const res = await fetch(planUrl);
  if (!res.ok) throw new Error(`Plan SVG missing: ${planUrl}`);
  model.insertAdjacentHTML('afterbegin', await res.text());
  const svg = qs<SVGSVGElement>('svg', model);
  if (!svg) return null;
  svg.classList.add('firm__sheet');
  svg.setAttribute('role', 'img');
  return svg;
}

/**
 * Home Firm section: hover builds the apartment.
 * Project pages: Illustrate button reveals the stage and plays plan → colourful 3D.
 */
export function initPlanHover(): void {
  const section = qs<HTMLElement>('[data-plan-3d]') ?? qs<HTMLElement>('.firm');
  const stage = qs<HTMLElement>('.firm__stage', section ?? document);
  const model = qs<HTMLElement>('.firm__model', section ?? document);
  if (!section || !stage || !model || prefersReducedMotion) return;

  const needsButton = section.classList.contains('is-idle') || section.hasAttribute('hidden');
  let flatPlan: SVGSVGElement | null = qs<SVGSVGElement>('.firm__sheet', model);
  let scene: HouseScene | null = null;
  let stageWidth = stage.getBoundingClientRect().width;
  let ready = false;
  let illustrated = !needsButton;
  let autoRise = 0;

  new ResizeObserver(([entry]) => {
    if (!entry) return;
    stageWidth = entry.contentRect.width;
    scene?.resize(stageWidth);
  }).observe(stage);

  const boot = async (): Promise<void> => {
    if (ready) return;
    try {
      flatPlan = await ensureSheet(model, section.dataset.plan);
    } catch (err) {
      console.warn('[northpoint] plan drawing unavailable:', err);
    }

    try {
      const api = await loadHouse();
      const kind = (section.dataset.kind as 'apartment' | 'residential' | 'commercial' | undefined) ?? 'apartment';
      scene = api.create({
        kind,
        projectSlug: section.dataset.project,
        textureUrl: section.dataset.texture,
        sheetHeight: kind === 'apartment' ? undefined : 700,
      });
      stage.appendChild(scene.canvas);
      scene.resize(stageWidth);
    } catch (err) {
      scene = null;
      console.warn('[northpoint] 3D house unavailable:', err);
    }

    ready = true;
    kick();
  };

  if (!needsButton) {
    const loader = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        loader.disconnect();
        void boot();
      },
      { rootMargin: '600px 0px' },
    );
    loader.observe(section);
  }

  let rise = 0;
  let targetRise = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let raf = 0;
  let onScreen = false;

  const render = (now = performance.now()): void => {
    if (illustrated && autoRise < 1) {
      autoRise = Math.min(1, autoRise + 0.018);
      targetRise = autoRise;
    } else if (!pointerDriven() && illustrated) {
      targetRise = onScreen ? 1 : Math.max(targetRise, 0.85);
      targetX = onScreen ? Math.sin(now / 2600) * 0.9 : targetX;
      targetY = onScreen ? Math.cos(now / 3400) * 0.35 : targetY;
    } else if (!pointerDriven() && !needsButton) {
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
    if (flatPlan) flatPlan.style.opacity = (1 - e * 0.97).toFixed(3);
    stage.classList.toggle('is-3d', e > 0.05);

    try {
      scene?.render({ rise: e, tiltDeg: tilt, turnDeg: turn, scale });
    } catch (err) {
      scene?.dispose();
      scene = null;
      console.warn('[northpoint] 3D house stopped:', err);
    }

    const settled =
      autoRise >= 1 &&
      !(onScreen && !pointerDriven()) &&
      Math.abs(rise - targetRise) < 0.0008 &&
      Math.abs(x - targetX) < 0.001 &&
      Math.abs(y - targetY) < 0.001;
    raf = settled ? 0 : requestAnimationFrame(render);
  };

  function kick(): void {
    if (!ready) return;
    if (!raf) raf = requestAnimationFrame(render);
  }

  new IntersectionObserver(
    ([entry]) => {
      onScreen = !!entry && entry.isIntersecting;
      kick();
    },
    { threshold: 0.25 },
  ).observe(stage);
  addEventListener('resize', kick);

  section.addEventListener('pointermove', (e) => {
    if (!pointerDriven() || !illustrated || autoRise < 0.95) return;
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const over = Math.abs(nx) <= 1.05 && Math.abs(ny) <= 1.1;
    if (!needsButton) targetRise = over ? 1 : 0;
    else targetRise = 1;
    targetX = over ? clamp(nx, -1, 1) : 0;
    targetY = over ? clamp(ny, -1, 1) : 0;
    kick();
  });

  section.addEventListener('pointerleave', () => {
    if (!pointerDriven() || !illustrated) return;
    if (!needsButton) {
      targetRise = 0;
      targetX = 0;
      targetY = 0;
    }
    kick();
  });

  const illustrate = async (): Promise<void> => {
    section.hidden = false;
    section.classList.remove('is-idle');
    section.removeAttribute('hidden');
    illustrated = true;
    autoRise = 0;
    targetRise = 0;
    await boot();
    section.scrollIntoView({ behavior: 'smooth', block: 'center' });
    kick();
  };

  document.addEventListener('arc:illustrate', () => {
    void illustrate();
  });
}
