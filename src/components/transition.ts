import { prefersReducedMotion, sleep } from '../lib/dom';
import { markInternalNavigation } from './loader';

/**
 * Curtain wipe between pages. Intercepts same-site links, slides the curtain up,
 * then navigates; the next page's loader continues the wipe seamlessly.
 */
export function initPageTransitions(): void {
  if (prefersReducedMotion) return;

  document.addEventListener('click', async (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

    const url = new URL(link.href, location.href);
    const sameSite = url.origin === location.origin;
    const samePage = url.pathname === location.pathname && url.search === location.search;
    if (!sameSite || samePage || url.protocol.startsWith('mailto') || url.protocol.startsWith('tel')) return;
    if (!/\.html?$|\/$/.test(url.pathname)) return;

    e.preventDefault();
    document.documentElement.classList.add('is-leaving');
    markInternalNavigation();
    await sleep(480);
    location.href = url.href;
  });

  // Back/forward cache: make sure the curtain is not left covering the page.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) document.documentElement.classList.remove('is-leaving');
  });
}
