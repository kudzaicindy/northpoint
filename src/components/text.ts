import { clamp, qsa } from '../lib/dom';

/** Replaces an element's text with one `<span class="char">` per glyph (for the slide-up animation). */
export function splitChars(el: HTMLElement): void {
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  let index = 0;
  for (const ch of text) {
    const span = document.createElement('span');
    if (ch === ' ') {
      span.className = 'sp';
    } else {
      span.className = 'char';
      span.style.setProperty('--i', String(index++));
      span.textContent = ch;
      span.setAttribute('aria-hidden', 'true');
    }
    el.appendChild(span);
  }
}

/** Splits every `[data-split]` element and staggers sibling lines. */
export function prepareSplits(root: ParentNode = document): void {
  for (const el of qsa<HTMLElement>('[data-split]', root)) {
    if (el.hasAttribute('data-thin')) el.classList.add('thin');
    splitChars(el);
  }
  for (const group of qsa<HTMLElement>('[data-split-lines], .section-title', root)) {
    qsa<HTMLElement>('.split', group).forEach((line, i) => line.style.setProperty('--d', `${i * 140}ms`));
  }
}

interface Scrub {
  readonly el: HTMLElement;
  readonly words: HTMLElement[];
}

/** Word-by-word highlight that follows scroll position (used for the "firm" statement). */
export function createScrub(root: ParentNode = document): { update(viewportHeight: number): void } {
  const scrubs: Scrub[] = qsa<HTMLElement>('.scrub', root).map((el) => {
    const label = (el.textContent ?? '').trim();
    el.setAttribute('aria-label', label);
    el.innerHTML = label
      .split(/\s+/)
      .map((w) => `<span class="w" aria-hidden="true">${w}</span>`)
      .join(' ');
    return { el, words: qsa<HTMLElement>('.w', el) };
  });

  return {
    update(vh: number): void {
      for (const { el, words } of scrubs) {
        const r = el.getBoundingClientRect();
        const progress = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.25), 0, 1);
        const lit = Math.round(progress * words.length * 1.08);
        words.forEach((w, i) => w.classList.toggle('on', i < lit));
      }
    },
  };
}
