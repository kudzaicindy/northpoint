import { PROJECTS } from '../data/projects';
import { html, qs, qsa } from '../lib/dom';
import type { Category } from '../types';

type Filter = Category | 'all';

/** Renders the project grid and wires up the category filter chips. */
export function initWork(): void {
  const grid = qs('#workGrid');
  if (!grid) return;

  grid.innerHTML = PROJECTS.map(
    (p, i) => html`
      <a class="pcard" href="project.html?p=${p.slug}" data-category="${p.category}" data-cursor="view">
        <div class="pcard__img"><img src="assets/img/${p.image}" alt="${p.name}" loading="lazy" decoding="async"></div>
        <div class="pcard__meta">
          <div><h3>${p.name}</h3><p>${p.service.split(' | ').slice(0, 2).join(' | ')}</p></div>
          <span>0${i + 1}</span>
        </div>
      </a>`,
  ).join('');

  const chips = qsa<HTMLButtonElement>('.chip');
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const filter = (chip.dataset.filter ?? 'all') as Filter;
      chips.forEach((c) => {
        c.classList.toggle('is-active', c === chip);
        c.setAttribute('aria-selected', String(c === chip));
      });
      for (const card of qsa<HTMLElement>('.pcard', grid)) {
        const hide = filter !== 'all' && card.dataset.category !== filter;
        card.classList.toggle('is-hidden', hide);
        if (!hide) card.classList.add('in-view');
      }
    });
  }
}
