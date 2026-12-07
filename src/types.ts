export type PageId = 'home' | 'work' | 'about' | 'services' | 'contact';

export type Category = 'residential' | 'commercial';

export type ProjectStatus = 'Complete' | 'Under Construction';

export interface ProjectJourney {
  /** Architectural floor-plan drawing (SVG or image). */
  readonly plan: string;
  /** 3D visualisation / render. */
  readonly model: string;
  /** Finished photo, or latest render when still under construction. */
  readonly outcome: string;
}

export interface Project {
  readonly slug: string;
  readonly name: string;
  readonly category: Category;
  readonly service: string;
  readonly location: string;
  readonly status: ProjectStatus;
  readonly image: string;
  /** Plan → 3D → Outcome demo stages. */
  readonly journey: ProjectJourney;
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
