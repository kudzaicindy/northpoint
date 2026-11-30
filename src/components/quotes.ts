import { prefersReducedMotion, qs, qsa } from '../lib/dom';

const INTERVAL_MS = 7000;

/** Crossfading testimonial slider with dot navigation. Pauses on hover/focus and when off-screen. */
export function initQuotes(): void {
  const stage = qs('[data-quotes]');
  const nav = qs('[data-quotes-nav]');
  if (!stage || !nav) return;

  const slides = qsa<HTMLElement>('.quote', stage);
  if (slides.length < 2) return;

  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'quotes__dot';
    dot.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    dot.addEventListener('click', () => {
      show(i);
      restart();
    });
    nav.appendChild(dot);
    return dot;
  });

  let current = 0;
  let timer = 0;
  let paused = false;
  let visible = false;

  function show(index: number): void {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function stop(): void {
    window.clearInterval(timer);
    timer = 0;
  }

  function restart(): void {
    stop();
    if (prefersReducedMotion || paused || !visible) return;
    timer = window.setInterval(() => show(current + 1), INTERVAL_MS);
  }

  stage.addEventListener('pointerenter', () => { paused = true; restart(); });
  stage.addEventListener('pointerleave', () => { paused = false; restart(); });

  new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    restart();
  }, { threshold: 0.3 }).observe(stage);

  show(0);
}
