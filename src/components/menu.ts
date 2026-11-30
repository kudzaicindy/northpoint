import { must } from '../lib/dom';
import type { Smooth } from './smooth';

/** Full-screen overlay menu with focus-safe open/close and Escape support. */
export function initMenu(smooth: Smooth): void {
  const button = must<HTMLButtonElement>('#menuBtn');
  const menu = must('#menu');

  const setOpen = (open: boolean): void => {
    document.body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    if (open) smooth.stop();
    else smooth.start();
  };

  button.addEventListener('click', () => setOpen(!document.body.classList.contains('menu-open')));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  // Links to the current page just close the menu; others are handled by the page transition.
  const here = location.pathname.split('/').pop() || 'index.html';
  menu.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (link && link.getAttribute('href') === here) {
      e.preventDefault();
      setOpen(false);
    }
  });
}
