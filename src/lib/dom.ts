/** Typed `querySelector` that returns `null` when nothing matches. */
export function qs<T extends Element = HTMLElement>(selector: string, ctx: ParentNode = document): T | null {
  return ctx.querySelector<T>(selector);
}

/** Typed `querySelectorAll` that returns a real array. */
export function qsa<T extends Element = HTMLElement>(selector: string, ctx: ParentNode = document): T[] {
  return Array.from(ctx.querySelectorAll<T>(selector));
}

/** Like `qs` but throws, for elements that must exist. */
export function must<T extends Element = HTMLElement>(selector: string, ctx: ParentNode = document): T {
  const el = ctx.querySelector<T>(selector);
  if (!el) throw new Error(`Required element not found: ${selector}`);
  return el;
}

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

export const prefersReducedMotion: boolean = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hasFinePointer: boolean = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Tagged template helper so HTML strings get editor highlighting without a runtime cost. */
export const html = (strings: TemplateStringsArray, ...values: unknown[]): string =>
  strings.reduce((out, s, i) => out + s + (i < values.length ? String(values[i]) : ''), '');

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Runs `fn` once the document has been revealed (loader finished). */
export function whenReady(fn: () => void): void {
  if (document.documentElement.classList.contains('is-ready')) fn();
  else document.addEventListener('arc:ready', () => fn(), { once: true });
}
