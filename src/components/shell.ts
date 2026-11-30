import type { PageId } from '../types';
import { html, qsa } from '../lib/dom';

interface NavItem {
  readonly label: string;
  readonly href: string;
  readonly id: PageId;
  /** Short hint shown beside the link and over its preview image. */
  readonly hint: string;
  readonly image: string;
}

const NAV: readonly NavItem[] = [
  { label: 'Home', href: 'index.html', id: 'home', hint: 'Design. Build. Deliver.', image: 'hero-arch.jpg' },
  { label: 'Work', href: 'work.html', id: 'work', hint: 'Selected projects', image: 'villa-nandoni-1.jpg' },
  { label: 'About', href: 'about.html', id: 'about', hint: 'Who we are', image: 'firm-interior.jpg' },
  { label: 'Services', href: 'services.html', id: 'services', hint: 'What we do', image: 'firm-drawing.jpg' },
  { label: 'Contact', href: 'contact.html', id: 'contact', hint: 'Start a project', image: 'minerva-offices-1.jpg' },
];

const LOGO = html`<svg viewBox="0 0 32 32" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M16 1.5 30.5 27.5 26.5 30.5Q16 20 5.5 30.5L1.5 27.5ZM16 9.5 24.5 24Q16 17.5 7.5 24Z"/></svg>`;
const ARROW = html`<svg viewBox="0 0 24 24"><path d="M3 12h17M14 6l6 6-6 6"/></svg>`;

const SOCIAL = html`
  <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg></a>
  <a href="#" aria-label="X / Twitter"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4l16 16M20 4L4 20"/></svg></a>
  <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg></a>`;

export function arrowLink(href: string, text: string, modifier = ''): string {
  return html`<a href="${href}" class="arrow-link ${modifier}" data-magnetic><span class="arrow-link__ic">${ARROW}${ARROW}</span><span class="roll"><span>${text}</span><span>${text}</span></span></a>`;
}

const header = (page: PageId): string => html`
  <div class="progress" aria-hidden="true"><span></span></div>
  <div class="curtain" aria-hidden="true"></div>
  <header class="topbar">
    <a href="index.html" class="brand" aria-label="Northpoint Consultants home">${LOGO}<span class="brand__word"><b>Northpoint</b><i>consultants</i></span></a>
    <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu" data-magnetic>
      <span class="menu-btn__label"><b>Menu</b><b>Close</b></span>
      <span class="menu-btn__lines"><span></span><span></span></span>
    </button>
  </header>
  <div class="menu" id="menu" aria-hidden="true" inert>
    <div class="menu__veil"></div>
    <div class="menu__panel"></div>
    <div class="menu__inner">
      <nav class="menu__links" aria-label="Primary">
        ${NAV.map(
          (item, i) =>
            html`<div class="menu__link"><a href="${item.href}" data-index="${i}" ${item.id === page ? 'aria-current="page"' : ''}><small>0${i + 1}</small><span class="menu__label">${item.label}</span><em>${item.hint}</em>${ARROW}</a></div>`,
        ).join('')}
      </nav>
      <div class="menu__preview" aria-hidden="true">
        ${NAV.map(
          (item, i) =>
            html`<figure class="menu__frame${item.id === page ? ' is-active' : ''}" data-index="${i}"><img src="assets/img/${item.image}" alt="" loading="lazy"><figcaption><span>0${i + 1}</span>${item.label}</figcaption></figure>`,
        ).join('')}
      </div>
      <div class="menu__foot">
        <div><h6>Say hello</h6><a class="menu__mail" href="mailto:info@northpointconsultants.co.za">info@northpointconsultants.co.za</a></div>
        <div><h6>Head office</h6><p>12 Example Street<br>+27 00 000 0000</p></div>
        <div><h6>Tagline</h6><p>Design. Build. Deliver.</p></div>
        <div><h6>Local time</h6><p class="menu__time"><span data-clock>--:--</span> SAST</p></div>
        <div class="socials">${SOCIAL}</div>
      </div>
    </div>
  </div>
  <div class="cursor" aria-hidden="true"><div class="cursor__dot"></div><div class="cursor__ring"><span>View</span></div></div>`;

const cta = (): string => html`
  <section class="cta grain" id="cta">
    <span class="eyebrow" data-reveal>Work with us</span>
    <h2 class="cta__title" data-split-lines>
      <span class="split" data-split>let&rsquo;s work</span>
      <span class="split" data-split data-thin>together</span>
    </h2>
    <div class="cta__row" data-reveal>
      <a class="cta__mail" href="mailto:info@northpointconsultants.co.za">info@northpointconsultants.co.za</a>
      ${arrowLink('contact.html', 'Start a project')}
    </div>
  </section>`;

const footer = (): string => html`
  <footer class="footer">
    <div class="footer__grid">
      <a href="index.html" class="footer__brand">${LOGO}<span class="brand__word"><b>Northpoint</b><i>consultants</i></span></a>
      <div>
        <h5>Head office</h5>
        <p class="footer__addr">12 Example Street<br><a href="tel:+27000000000">+27 00 000 0000</a></p>
        <h5>Services</h5>
        <p class="footer__addr">Design &middot; Construction<br>Property Development &middot; Management</p>
      </div>
      <div>
        <h5>Ready to talk?</h5>
        <div class="footer__cta">${arrowLink('contact.html', 'Get in touch')}</div>
        <div class="socials">${SOCIAL}</div>
      </div>
    </div>
    <div class="footer__mark" aria-hidden="true" data-reveal><span>Northpoint</span></div>
    <div class="footer__bar">
      <span>&copy; ${new Date().getFullYear()} Northpoint Consultants. All rights reserved.</span>
      <button id="toTop" type="button">Back to top &uarr;</button>
    </div>
  </footer>`;

/** Injects the shared chrome (progress bar, curtain, menu, CTA, footer) around the page content. */
export function mountShell(page: PageId, withCta: boolean): void {
  document.body.insertAdjacentHTML('afterbegin', header(page));
  if (withCta) document.body.insertAdjacentHTML('beforeend', cta());
  document.body.insertAdjacentHTML('beforeend', footer());

  // Expand `<span data-arrow data-href>` placeholders authored in the page HTML.
  for (const el of qsa<HTMLElement>('[data-arrow]')) {
    el.outerHTML = arrowLink(el.dataset.href ?? '#', el.dataset.arrow ?? '', el.dataset.cls ?? '');
  }
}
