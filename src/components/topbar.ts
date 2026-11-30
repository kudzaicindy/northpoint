import { qs } from '../lib/dom';

/** Surfaces that are dark enough to need white text on top of them. */
const DARK_SURFACES = '.hero, .page-hero, .proj-hero, .cta, .footer, .next, .firm__box, .menu, .loader';

/**
 * The top bar sits over every section, so its colour follows what is underneath:
 * white over burgundy and photos, near-black over light sections. (A blend mode
 * would do this automatically, but it turns burgundy into green.)
 */
export function initTopbarTone(): void {
  const bar = qs('.topbar');
  if (!bar) return;
  const items = Array.from(bar.children) as HTMLElement[];
  let queued = false;

  const update = (): void => {
    queued = false;
    for (const item of items) {
      const r = item.getBoundingClientRect();
      const under = document
        .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        .find((el) => !bar.contains(el));
      item.classList.toggle('on-dark', !!under?.closest(DARK_SURFACES) || !under);
    }
  };
  const queue = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  document.addEventListener('arc:ready', queue, { once: true });
  new MutationObserver(queue).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  queue();
}
