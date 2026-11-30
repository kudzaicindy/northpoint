import { hasFinePointer, lerp, must } from '../lib/dom';

/** Custom dot + ring cursor (desktop pointers only). The ring grows on links and shows "View" on media. */
export function initCursor(): void {
  if (!hasFinePointer) return;
  document.documentElement.classList.add('has-cursor');

  const root = must('.cursor');
  const dot = must('.cursor__dot', root);
  const ring = must('.cursor__ring', root);

  let mx = innerWidth / 2;
  let my = innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
  }, { passive: true });

  const loop = (): void => {
    rx = lerp(rx, mx, 0.16);
    ry = lerp(ry, my, 0.16);
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  };
  loop();

  document.addEventListener('mouseover', (e) => {
    const target = e.target as Element;
    const view = target.closest('[data-cursor="view"]');
    const hover = target.closest('a, button, summary, input, select, textarea, [data-cursor]');
    root.classList.toggle('is-view', view !== null);
    root.classList.toggle('is-hover', hover !== null && view === null);
  });
  document.addEventListener('mouseleave', () => { root.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { root.style.opacity = '1'; });
}
