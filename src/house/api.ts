/** Contract between the main bundle and the lazily loaded WebGL house (`assets/js/house.js`). */
export interface HouseFrame {
  /** 0 = flat drawing, 1 = fully built. */
  readonly rise: number;
  /** Camera tilt, turn and zoom, in the same units the CSS transform on the sheet uses. */
  readonly tiltDeg: number;
  readonly turnDeg: number;
  readonly scale: number;
  /** Pointer position over the stage, -1 .. 1 (0 when idle); steers the camera swing. */
  readonly lookX: number;
  readonly lookY: number;
}

/** Where the render and its depth map live. */
export interface HouseSources {
  readonly image: string;
  readonly depth: string;
}

export interface HouseScene {
  readonly canvas: HTMLCanvasElement;
  /** Call whenever the stage changes width; `stageWidth` is the drawing sheet width in CSS px. */
  resize(stageWidth: number): void;
  render(frame: HouseFrame): void;
  dispose(): void;
}

export interface HouseModule {
  create(sources: HouseSources): HouseScene;
}

declare global {
  interface Window {
    ArcHouse?: HouseModule;
  }
}
