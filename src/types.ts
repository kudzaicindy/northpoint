export type PageId = 'home' | 'work' | 'about' | 'services' | 'contact';

export type Category = 'residential' | 'commercial' | 'planning';

export interface Project {
  readonly slug: string;
  readonly name: string;
  readonly category: Category;
  readonly service: string;
  readonly period: string;
  readonly image: string;
  /** Three supporting images shown on the project page. */
  readonly gallery: readonly [string, string, string];
  readonly description: string;
}

/** Anything that can be registered with the scroll-driven parallax loop. */
export interface ParallaxTarget {
  readonly el: HTMLElement;
  /** Fraction of the element's offset from viewport centre to counter-translate. */
  readonly speed: number;
}

export interface ScrollState {
  /** Current scroll position in px. */
  y: number;
  /** Signed scroll velocity (px per frame, smoothed). */
  velocity: number;
}

export type Cleanup = () => void;
