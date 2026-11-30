import { must, qs, qsa } from '../lib/dom';
import type { Smooth } from './smooth';

/**
 * Full-screen overlay menu.
 * - hovering/focusing a link swaps the preview photo
 * - inert while closed so hidden links are never tabbable
 * - Escape closes; focus returns to the button
 */
export function initMenu(smooth: Smooth): void {
  const button = must<HTMLButtonElement>('#menuBtn');
  const menu = must('#menu');
  const links = qsa<HTMLAnchorElement>('.menu__link a', menu);
  const frames = qsa('.menu__frame', menu);
  const nav = must('.menu__links', menu);
  const clock = qs('[data-clock]', menu);

  // The frame for the current page (or the first) is the resting preview.
  const restingIndex = Math.max(0, links.findIndex((a) => a.hasAttribute('aria-current')));
  const showFrame = (index: number): void => {
    frames.forEach((frame, i) => frame.classList.toggle('is-active', i === index));
  };
  showFrame(restingIndex);

  for (const link of links) {
    const index = Number(link.dataset.index);
    link.addEventListener('pointerenter', () => showFrame(index));
    link.addEventListener('focus', () => showFrame(index));
  }
  nav.addEventListener('pointerleave', () => showFrame(restingIndex));

  const formatter = new Intl.DateTimeFormat('en-ZA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Africa/Johannesburg',
  });
  let clockTimer = 0;
  const tick = (): void => {
    if (clock) clock.textContent = formatter.format(new Date());
  };

  const setOpen = (open: boolean, viaKeyboard = false): void => {
    document.body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    menu.toggleAttribute('inert', !open);

    window.clearInterval(clockTimer);
    if (open) {
      smooth.stop();
      showFrame(restingIndex);
      tick();
      clockTimer = window.setInterval(tick, 15_000);
      if (viaKeyboard) links[restingIndex]?.focus({ preventScroll: true });
    } else {
      smooth.start();
      if (menu.contains(document.activeElement)) button.focus({ preventScroll: true });
    }
  };

  const isOpen = (): boolean => document.body.classList.contains('menu-open');

  // `detail === 0` means the click came from the keyboard.
  button.addEventListener('click', (e) => setOpen(!isOpen(), e.detail === 0));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false);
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
