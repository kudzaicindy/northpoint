import Lenis from 'lenis';
import { prefersReducedMotion } from '../lib/dom';
import type { ScrollState } from '../types';

export interface Smooth {
  readonly state: ScrollState;
  stop(): void;
  start(): void;
  scrollTo(target: number | string | HTMLElement, immediate?: boolean): void;
}

/**
 * Wraps Lenis (inertia scrolling) and exposes a tiny, framework-free API.
 * Falls back to native scrolling when the user prefers reduced motion.
 */
export function createSmooth(): Smooth {
  const state: ScrollState = { y: window.scrollY, velocity: 0 };

  if (prefersReducedMotion) {
    window.addEventListener('scroll', () => {
      state.velocity = window.scrollY - state.y;
      state.y = window.scrollY;
    }, { passive: true });
    return {
      state,
      stop: () => { document.body.style.overflow = 'hidden'; },
      start: () => { document.body.style.overflow = ''; },
      scrollTo: (target, immediate) => {
        if (typeof target === 'number') window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
        else if (typeof target === 'string') document.querySelector(target)?.scrollIntoView();
        else target.scrollIntoView();
      },
    };
  }

  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', (e: Lenis) => {
    state.y = e.scroll;
    state.velocity = e.velocity;
  });
  const raf = (time: number): void => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  return {
    state,
    stop: () => lenis.stop(),
    start: () => lenis.start(),
    scrollTo: (target, immediate = false) => lenis.scrollTo(target, { immediate }),
  };
}
