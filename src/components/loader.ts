import { clamp, easeOutCubic, must, prefersReducedMotion, sleep } from '../lib/dom';

const VISITED_KEY = 'arc-visited';
const NAV_KEY = 'arc-nav';

/** Called by the page-transition curtain so the next page can skip the counter. */
export function markInternalNavigation(): void {
  sessionStorage.setItem(NAV_KEY, '1');
}

function reveal(): void {
  document.documentElement.classList.add('is-ready');
  document.body.classList.remove('is-locked');
  document.dispatchEvent(new CustomEvent('arc:ready'));
}

/**
 * Runs the intro. Three flavours:
 *  - first visit: full 0-100 counter
 *  - later visit: quick counter
 *  - arriving via an internal link: plain curtain wipe (no counter), matching the leaving curtain
 */
export async function runLoader(): Promise<void> {
  const loader = document.getElementById('loader');
  if (!loader || prefersReducedMotion) {
    loader?.classList.add('is-gone');
    reveal();
    return;
  }

  const viaLink = sessionStorage.getItem(NAV_KEY) === '1';
  const visited = sessionStorage.getItem(VISITED_KEY) === '1';
  sessionStorage.removeItem(NAV_KEY);
  sessionStorage.setItem(VISITED_KEY, '1');
  document.body.classList.add('is-locked');

  if (viaLink) {
    loader.classList.add('is-nav');
    await sleep(120);
  } else {
    const num = must('#loaderNum', loader);
    const bar = must('#loaderBar', loader);
    const from = visited ? 70 : 0;
    const duration = visited ? 700 : 2400;
    await new Promise<void>((resolve) => {
      const t0 = performance.now();
      const tick = (now: number): void => {
        const p = clamp((now - t0) / duration, 0, 1);
        const value = from + (100 - from) * easeOutCubic(p);
        num.textContent = String(Math.round(value));
        bar.style.width = `${value}%`;
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  loader.classList.add('is-done');
  await sleep(viaLink ? 350 : 450);
  reveal();
  await sleep(900);
  loader.classList.add('is-gone');
}
