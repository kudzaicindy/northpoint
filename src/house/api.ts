/** Contract between the main bundle and the lazily loaded WebGL house (`assets/js/house.js`). */
export interface HouseFrame {
  /** 0 = flat drawing, 1 = fully built. */
  readonly rise: number;
  /** Camera tilt, turn and zoom, in the same units the CSS transform on the sheet uses. */
  readonly tiltDeg: number;
  readonly turnDeg: number;
  readonly scale: number;
}

export interface HouseCreateOptions {
  /** Default apartment demo on the home Firm section. */
  readonly kind?: 'apartment' | 'residential' | 'commercial';
  /** Project slug — selects the matching architectural massing. */
  readonly projectSlug?: string;
  /** Optional project render (kept for callers; massing is geometry-led). */
  readonly textureUrl?: string;
  /** Plan sheet height in drawing units (apartment sheet is 562.5; project plans are 700). */
  readonly sheetHeight?: number;
}

export interface HouseScene {
  readonly canvas: HTMLCanvasElement;
  /** Call whenever the stage changes width; `stageWidth` is the drawing sheet width in CSS px. */
  resize(stageWidth: number): void;
  render(frame: HouseFrame): void;
  dispose(): void;
}

export interface HouseModule {
  create(options?: HouseCreateOptions): HouseScene;
}

declare global {
  interface Window {
    ArcHouse?: HouseModule;
  }
}
