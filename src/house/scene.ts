import {
  Group,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  WebGLRenderer,
} from 'three';
import type { HouseFrame, HouseScene, HouseSources } from './api';

/* ------------------------------------------------------------------ *
 * The Northpoint render becomes a real 3D scene: the picture is mapped on a
 * dense grid whose vertices are pushed toward the camera by a depth map
 * (estimated from the render itself), so the building, cars and sculpture
 * stand out in front of the trees and the car park recedes. Moving the mouse
 * swings the camera around it. At rest it is exactly the picture.
 * ------------------------------------------------------------------ */
const PERSPECTIVE = 2400; // matches `perspective` on .firm__stage
const DEG = Math.PI / 180;
const ASPECT = 9 / 16; // the render is 16:9
const YAW = 13; // degrees the picture swings for a full mouse offset
const PITCH = 5;
const DEPTH = 0.2; // how far the nearest pixels come forward, as a share of the picture width

const VERTEX = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uAmp;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    // squash the very near ground so the bottom edge does not balloon; keep cars and building apart
    float z = clamp(d / 0.72, 0.0, 1.0) - 0.35;
    vec3 p = position;
    p.z += z * uAmp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(texture2D(uMap, vUv).rgb, uOpacity);
    #include <colorspace_fragment>
  }
`;

function load(url: string): Promise<Texture> {
  return new Promise((resolve, reject) => new TextureLoader().load(url, resolve, undefined, () => reject(new Error(`could not load ${url}`))));
}

const smoothstep = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createHouse(sources: HouseSources): HouseScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const canvas = renderer.domElement;
  canvas.className = 'firm__gl';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 200, 7000);
  camera.position.set(0, 0, PERSPECTIVE);

  const uniforms = {
    uMap: { value: null as Texture | null },
    uDepth: { value: null as Texture | null },
    uAmp: { value: 0 },
    uOpacity: { value: 0 },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true });

  // unit-wide plane; scaled to the sheet's CSS width in `resize`
  const mesh = new Mesh(new PlaneGeometry(1, ASPECT, 320, 180), material);
  const pivot = new Group();
  pivot.add(mesh);
  scene.add(pivot);

  let ready = false;
  let disposed = false;
  Promise.all([load(sources.image), load(sources.depth)])
    .then(([map, depth]) => {
      if (disposed) return;
      map.colorSpace = SRGBColorSpace;
      for (const t of [map, depth]) {
        t.minFilter = LinearFilter;
        t.generateMipmaps = false;
      }
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      uniforms.uMap.value = map;
      uniforms.uDepth.value = depth;
      ready = true;
    })
    .catch((err: unknown) => console.warn('[northpoint] 3D render textures failed:', err));

  let width = 1000;
  return {
    canvas,
    resize(stageWidth) {
      width = stageWidth;
      const cw = canvas.clientWidth || stageWidth * 1.5;
      const ch = canvas.clientHeight || stageWidth * 1.2;
      renderer.setSize(cw, ch, false);
      camera.aspect = cw / ch;
      camera.fov = (2 * Math.atan(ch / 2 / PERSPECTIVE)) / DEG;
      camera.updateProjectionMatrix();
    },
    render(frame: HouseFrame) {
      const e = frame.rise;
      canvas.style.opacity = e > 0.01 ? '1' : '0';
      if (!ready || e <= 0.005) return;

      uniforms.uOpacity.value = smoothstep(0.04, 0.4, e);
      uniforms.uAmp.value = DEPTH * e; // the mesh is one unit wide, so this is already a share of the width
      // starts lying exactly on the (tilting) plan, then stands up to face the viewer
      pivot.rotation.set(-frame.tiltDeg * DEG * (1 - e) + frame.lookY * PITCH * DEG * e, frame.lookX * YAW * DEG * e, 0, 'XYZ');
      pivot.scale.setScalar(width * (1 + 0.02 * e));
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      mesh.geometry.dispose();
      material.dispose();
      uniforms.uMap.value?.dispose();
      uniforms.uDepth.value?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
