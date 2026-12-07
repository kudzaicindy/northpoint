import { clamp, easeOutCubic, hasFinePointer, lerp, prefersReducedMotion, qs, qsa } from '../lib/dom';
import type { ParallaxTarget } from '../types';
import type { Smooth } from './smooth';
import { createScrub } from './text';

const REVEAL_SELECTOR =
  '[data-split-lines], [data-reveal], .panel, .svc, .section-title, .pcard, .stat, .step, .row, .gallery, .firm, .craft__item, .journey__item, .work-head';

/** Adds `.in-view` to elements the first time they scroll into view. */
export function createReveals(): { observe(root?: ParentNode): void } {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
  );

  // Stagger siblings so groups cascade instead of popping together.
  for (const el of qsa<HTMLElement>('[data-reveal]')) {
    const siblings = qsa('[data-reveal]', el.parentElement ?? document);
    el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 0.1}s`);
  }

  return {
    observe(root: ParentNode = document): void {
      for (const el of qsa(REVEAL_SELECTOR, root)) {
        if (!el.classList.contains('in-view')) io.observe(el);
      }
    },
  };
}

/** Eased count-up for `[data-count]` numbers. */
export function initCounters(): void {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        io.unobserve(el);
        const end = Number(el.dataset.count ?? 0);
        const suffix = el.dataset.suffix ?? '';
        const t0 = performance.now();
        const tick = (now: number): void => {
          const p = clamp((now - t0) / 1800, 0, 1);
          el.textContent = String(Math.round(end * easeOutCubic(p))) + (p === 1 ? suffix : '');
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    },
    { threshold: 0.6 },
  );
  qsa<HTMLElement>('[data-count]').forEach((el) => io.observe(el));
}

/** Buttons and links with `[data-magnetic]` gently follow the pointer. */
export function initMagnetic(): void {
  if (!hasFinePointer || prefersReducedMotion) return;
  for (const el of qsa<HTMLElement>('[data-magnetic]')) {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
      const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
      el.style.transition = 'transform .2s ease-out';
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform .8s cubic-bezier(.19, 1, .22, 1)';
      el.style.transform = '';
    });
  }
}

/** Subtle hero background drift that follows the mouse. */
export function initHeroPointer(): void {
  const hero = qs('.hero');
  if (!hero || !hasFinePointer || prefersReducedMotion) return;
  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', String(((e.clientX - r.left) / r.width - 0.5) * 2));
    hero.style.setProperty('--my', String(((e.clientY - r.top) / r.height - 0.5) * 2));
  }, { passive: true });
}

/** Infinite marquee whose speed (and direction) reacts to scroll velocity. */
function createMarquees(): Array<(velocity: number) => void> {
  return qsa<HTMLElement>('.band__track').map((track) => {
    track.innerHTML += track.innerHTML; // duplicate for a seamless loop
    let x = 0;
    return (velocity: number): void => {
      const half = track.scrollWidth / 2;
      x -= 0.6 + Math.abs(velocity) * 0.18;
      if (x <= -half) x += half;
      const skew = clamp(velocity * -0.25, -8, 8);
      track.style.transform = `translate3d(${x}px, 0, 0) skewX(${skew}deg)`;
    };
  });
}

/**
 * One animation loop drives every scroll-linked effect: progress bar,
 * parallax layers, word scrub and marquees.
 */
export function createMotion(smooth: Smooth) {
  const targets: ParallaxTarget[] = [];
  const scrub = createScrub();
  const marquees = createMarquees();
  const progress = qs('.progress span');
  let lastY = -1;
  let smoothVelocity = 0;

  const add = (el: HTMLElement, speed = Number(el.dataset.parallax) || 0.1): void => {
    targets.push({ el, speed });
  };
  qsa<HTMLElement>('[data-parallax]').forEach((el) => add(el));

  const frame = (): void => {
    const vh = innerHeight;
    const y = smooth.state.y;
    smoothVelocity = lerp(smoothVelocity, smooth.state.velocity, 0.12);

    if (y !== lastY) {
      lastY = y;
      const max = document.documentElement.scrollHeight - vh;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;

      for (const { el, speed } of targets) {
        const host = el.parentElement;
        if (!host) continue;
        const r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const offset = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${(-offset * speed).toFixed(1)}px, 0)`;
      }
      scrub.update(vh);
    }
    if (!prefersReducedMotion) marquees.forEach((tick) => tick(smoothVelocity));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  return { add };
}
