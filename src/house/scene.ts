import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  type Material,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  Path,
  PCFSoftShadowMap,
  PointLight,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Shape,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { HouseCreateOptions, HouseFrame, HouseScene } from './api';
import { buildProjectMass } from './projectMass';
import { bark, grass, leaves, marble, pavers, plaster, rng } from './textures';

/* ------------------------------------------------------------------ *
 * The North Point apartment building, modelled on the render shown on the
 * Firm section. Units: the picture is 1000 x 562.5 (x right, y DOWN the
 * picture, z up), so the 3D scene sits exactly on top of the flat image.
 * Three.js has y up, so every y goes through `-y` on the way in.
 * ------------------------------------------------------------------ */
const PERSPECTIVE = 2400; // matches `perspective` on .firm__stage
const DEG = Math.PI / 180;
const SHEET_W = 1000;
const SHEET_H = 562.5;

// the building
const X0 = 40;
const X1 = 960;
const Y_BACK = 72;
const Y_GLASS = 172;
const Y_EDGE = 212;
const LEVELS = [0, 62, 124] as const; // floor heights
const STOREY = 62;
const ROOF = 186;

type Rect = readonly [x0: number, y0: number, x1: number, y1: number];
type Mat = Material | Material[];

const std = (o: MeshStandardMaterialParameters): MeshStandardMaterial => new MeshStandardMaterial(o);

function scaleUV(g: BufferGeometry, sx: number, sy: number): void {
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  uv.needsUpdate = true;
}

function place(m: Mesh, x: number, y: number, z: number, cast = true): Mesh {
  m.position.set(x, -y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}

function box(p: Group, [x0, y0, x1, y1]: Rect, z0: number, z1: number, mat: Mat, world = 0, cast = true): Mesh {
  const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  if (world) scaleUV(g, (x1 - x0) / world, (y1 - y0) / world);
  const m = place(new Mesh(g, mat), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, cast);
  p.add(m);
  return m;
}

function rbox(p: Group, [x0, y0, x1, y1]: Rect, z0: number, z1: number, mat: Mat, r: number): Mesh {
  const g = new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 4, r);
  const m = place(new Mesh(g, mat), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  p.add(m);
  return m;
}

function cyl(p: Group, cx: number, cy: number, r: number, z0: number, z1: number, mat: Mat, rTop = r, seg = 48): Mesh {
  const g = new CylinderGeometry(rTop, r, z1 - z0, seg);
  g.rotateX(Math.PI / 2); // axis along z
  const m = place(new Mesh(g, mat), cx, cy, (z0 + z1) / 2);
  p.add(m);
  return m;
}

/** A round ring (kerb, hedge) between two radii. */
function ring(p: Group, cx: number, cy: number, rOuter: number, rInner: number, z0: number, z1: number, mat: Mat): Mesh {
  const shape = new Shape();
  shape.absarc(0, 0, rOuter, 0, Math.PI * 2, false);
  const hole = new Path();
  hole.absarc(0, 0, rInner, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const m = new Mesh(new ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false, curveSegments: 48 }), mat);
  m.position.set(cx, -cy, z0);
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
}

/** Cheap smooth 3D noise for organic shapes. */
const wobble = (v: Vector3, s: number): number =>
  Math.sin(v.x * 0.11 + s) * Math.sin(v.y * 0.13 + s * 2.1) * 0.6 + Math.sin(v.z * 0.15 + s * 3.3) * Math.cos(v.x * 0.09 - s) * 0.4;

/** A lumpy sphere for foliage. */
function blob(radius: number, seed: number, amp = 0.22, detail = 4): BufferGeometry {
  const raw = new IcosahedronGeometry(radius, detail);
  raw.deleteAttribute('uv');
  raw.deleteAttribute('normal');
  const g = mergeVertices(raw, 0.001);
  const pos = g.getAttribute('position');
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.addScaledVector(v.clone().normalize(), wobble(v, seed) * amp * radius);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function palette(): Record<string, MeshStandardMaterial> {
  const hedgeTex = leaves(17);
  const hedgeRing = hedgeTex.clone();
  hedgeRing.repeat.set(1 / 40, 1 / 40);
  hedgeRing.needsUpdate = true;
  return {
    soil: std({ color: '#4f3f2e', roughness: 1 }),
    pavers: std({ color: '#b9bcc4', map: pavers(3), roughness: 0.42, metalness: 0.08, envMapIntensity: 0.9 }),
    lawn: std({ color: '#ffffff', map: grass(5), roughness: 1 }),
    slab: std({ color: '#d8d3ca', map: plaster(8), roughness: 0.85 }),
    line: std({ color: '#f4f4f2', roughness: 0.7 }),
    metal: std({ color: '#25272b', roughness: 0.42, metalness: 0.65 }),
    steel: std({ color: '#c9cdd1', roughness: 0.28, metalness: 0.9 }),
    marble: std({ color: '#ffffff', map: marble(13), roughness: 0.22 }),
    timber: std({ color: '#b8653a', roughness: 0.6 }),
    inner: std({ color: '#c9a374', emissive: '#ff8a30', emissiveIntensity: 0.42, roughness: 0.9 }),
    party: std({ color: '#4b4e55', roughness: 0.5 }),
    roofTop: std({ color: '#74716e', roughness: 0.9 }),
    sofa: std({ color: '#8c8279', roughness: 0.95 }),
    rug: std({ color: '#b6a58d', roughness: 1 }),
    screen: std({ color: '#15171c', emissive: '#6f93ff', emissiveIntensity: 0.35, roughness: 0.3 }),
    bulb: std({ color: '#fff0cf', emissive: '#ffd08a', emissiveIntensity: 3.2, roughness: 0.4 }),
    floorIn: std({ color: '#cdbfa5', roughness: 0.45, envMapIntensity: 0.6 }),
    glow: std({ color: '#ffe2b0', emissive: '#ffc77a', emissiveIntensity: 2.1, roughness: 0.5 }),
    hedge: std({ color: '#ffffff', map: hedgeTex, roughness: 1 }),
    hedgeRing: std({ color: '#ffffff', map: hedgeRing, roughness: 1 }),
    bark: std({ color: '#ffffff', map: bark(7), roughness: 1 }),
    foliage: std({ color: '#ffffff', vertexColors: true, roughness: 1 }),
    palm: std({ color: '#3e7a38', roughness: 0.7, side: DoubleSide }),
    pot: std({ color: '#f6f5f2', roughness: 0.35 }),
    gold: std({ color: '#d9a93b', roughness: 0.14, metalness: 1, envMapIntensity: 1.7 }),
    tyre: std({ color: '#141414', roughness: 0.9 }),
    lamp: std({ color: '#fff7e0', emissive: '#fff2c0', emissiveIntensity: 0.7, roughness: 0.2 }),
    tail: std({ color: '#b01a1a', emissive: '#7a0000', emissiveIntensity: 0.7, roughness: 0.3 }),
    seat: std({ color: '#2a2220', roughness: 0.8 }),
  };
}

type CarSpec = { readonly colour: string; readonly kind: 'sedan' | 'suv' | 'sports' | 'convertible' };
type Pt = readonly [x: number, z: number];

/** Extrudes a side profile (x forward, z up) across the car's width and rounds its edges. */
function profile(pts: readonly Pt[], width: number, bevel: number): BufferGeometry {
  const s = new Shape();
  pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z)));
  s.closePath();
  const depth = width - bevel * 2;
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, -depth / 2);
  g.rotateX(Math.PI / 2); // profile y -> up, extrusion -> across the car
  g.computeVertexNormals();
  return g;
}

const BODIES: Record<CarSpec['kind'], { body: Pt[]; glass?: Pt[]; width: number }> = {
  sedan: {
    width: 176,
    body: [[-214, 30], [214, 30], [218, 44], [208, 56], [140, 62], [96, 66], [46, 92], [-56, 92], [-122, 68], [-190, 64], [-218, 54]],
    glass: [[88, 66], [44, 88], [-54, 88], [-114, 68]],
  },
  suv: {
    width: 184,
    body: [[-214, 30], [214, 30], [218, 46], [206, 62], [130, 72], [92, 76], [56, 112], [-130, 112], [-196, 78], [-218, 58]],
    glass: [[88, 76], [54, 106], [-126, 106], [-186, 80]],
  },
  sports: {
    width: 186,
    body: [[-214, 26], [214, 26], [220, 38], [200, 50], [120, 56], [70, 62], [20, 82], [-50, 82], [-110, 62], [-196, 62], [-220, 46]],
    glass: [[62, 64], [18, 78], [-48, 78], [-100, 63]],
  },
  convertible: {
    width: 184,
    body: [[-214, 26], [214, 26], [220, 38], [200, 50], [120, 56], [66, 64], [52, 76], [44, 62], [-120, 62], [-196, 62], [-220, 46]],
  },
};

/** A parked car in centimetres, facing +x; the caller scales and turns it. */
function car(m: Record<string, MeshStandardMaterial>, spec: CarSpec): Group {
  const g = new Group();
  const def = BODIES[spec.kind];
  const paint = new MeshPhysicalMaterial({ color: spec.colour, roughness: 0.22, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.4 });
  const glass = new MeshPhysicalMaterial({ color: '#101a22', roughness: 0.04, metalness: 0.2, envMapIntensity: 1.6 });

  const body = new Mesh(profile(def.body, def.width, 7), paint);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  if (def.glass) g.add(new Mesh(profile(def.glass, def.width + 2, 0.5), glass));
  if (spec.kind === 'convertible') {
    rbox(g, [-30, -70, 40, 70], 58, 70, m.seat!, 6);
    rbox(g, [-60, -70, -36, 70], 58, 82, m.seat!, 6);
  }

  for (const [wx, wy] of [[-140, -92], [140, -92], [-140, 92], [140, 92]] as const) {
    const wheel = new Mesh(new CylinderGeometry(36, 36, 26, 32), m.tyre);
    wheel.position.set(wx, -wy, 36);
    wheel.castShadow = true;
    const hub = new Mesh(new CylinderGeometry(23, 23, 27, 20), m.steel);
    hub.position.copy(wheel.position);
    g.add(wheel, hub);
  }
  for (const dy of [-72, 38]) {
    box(g, [216, dy, 226, dy + 34], 40, 52, m.lamp!, 0, false);
    box(g, [-226, dy, -214, dy + 34], 44, 54, m.tail!, 0, false);
  }
  return g;
}

function build(house: Group): void {
  const m = palette();
  const glass = new MeshPhysicalMaterial({
    color: '#6f94a8',
    roughness: 0.03,
    metalness: 0,
    transparent: true,
    opacity: 0.24,
    envMapIntensity: 1.2,
    side: DoubleSide,
    depthWrite: false,
  });

  /* ---------- ground: paved car park with lawn borders ---------- */
  box(house, [0, 0, SHEET_W, SHEET_H], -8, 0, [m.soil!, m.soil!, m.soil!, m.soil!, m.pavers!, m.soil!], 150);
  const lawn = (r: Rect): void => void box(house, r, 0, 1.6, m.lawn!, 200, false);
  lawn([0, 0, SHEET_W, 66]);
  lawn([0, 66, 26, SHEET_H]);
  lawn([974, 66, SHEET_W, SHEET_H]);
  lawn([26, 548, 974, SHEET_H]);

  /* ---------- the building ---------- */
  const top = ROOF;
  box(house, [X0, Y_BACK, X1, Y_EDGE], 0, 3, m.slab!); // ground slab

  LEVELS.forEach((base, L) => {
    const z0 = base + (L === 0 ? 3 : 0);
    const ceil = base + STOREY - 4;

    if (L > 0) box(house, [X0, Y_BACK, X1, Y_EDGE], base - 4, base, m.slab!); // floor slab / balcony
    box(house, [X0 + 6, Y_BACK + 6, X1 - 6, Y_GLASS], z0, z0 + 0.8, m.floorIn!, 0, false);
    box(house, [X0, Y_BACK, X1, Y_BACK + 6], z0, ceil, m.inner!); // rear wall, warmly lit
    for (const y of [Y_BACK + 40, Y_GLASS - 34]) {
      box(house, [X0 + 12, y, X1 - 12, y + 5], ceil - 1, ceil, m.glow!, 0, false); // ceiling light lines
    }
    for (const x of [270, 500, 730]) box(house, [x - 2, Y_BACK + 6, x + 2, Y_GLASS], z0, ceil, m.party!); // party walls


    // furnished, warmly lit apartments
    const fl = z0 + 0.8;
    for (const ux of [40, 270, 500, 730]) {
      box(house, [ux + 46, Y_BACK + 54, ux + 150, Y_BACK + 122], fl, fl + 0.5, m.rug!, 0, false);
      rbox(house, [ux + 58, Y_BACK + 80, ux + 134, Y_BACK + 102], fl, fl + 11, m.sofa!, 3);
      rbox(house, [ux + 58, Y_BACK + 100, ux + 134, Y_BACK + 107], fl, fl + 23, m.sofa!, 2);
      rbox(house, [ux + 78, Y_BACK + 58, ux + 114, Y_BACK + 72], fl, fl + 7, m.timber!, 2);
      rbox(house, [ux + 152, Y_BACK + 42, ux + 198, Y_BACK + 68], fl + 16, fl + 18, m.timber!, 1);
      for (const [lx, ly] of [[154, 44], [195, 44], [154, 65], [195, 65]] as const) box(house, [ux + lx - 1, Y_BACK + ly - 1, ux + lx + 1, Y_BACK + ly + 1], fl, fl + 16, m.metal!, 0, false);
      for (const cx of [165, 185]) for (const cy of [36, 74]) box(house, [ux + cx - 4, Y_BACK + cy - 4, ux + cx + 4, Y_BACK + cy + 4], fl, fl + 10, m.sofa!, 0, false);
      box(house, [ux + 168, Y_BACK + 7, ux + 222, Y_BACK + 21], fl, fl + 17, m.marble!, 40, false);
      box(house, [ux + 70, Y_BACK + 6, ux + 122, Y_BACK + 8], fl + 18, fl + 40, m.screen!, 0, false);
      const orb = (x: number, y: number, z: number, r: number): void => {
        house.add(place(new Mesh(new SphereGeometry(r, 16, 12), m.bulb), x, y, z, false));
      };
      for (const px of [168, 184]) orb(ux + px, Y_BACK + 55, ceil - 13, 3.2);
      box(house, [ux + 43.5, Y_BACK + 18.5, ux + 44.5, Y_BACK + 19.5], fl, fl + 34, m.metal!, 0, false);
      orb(ux + 44, Y_BACK + 19, fl + 37, 4);
    }

    // floor-to-ceiling glazing with slim mullions
    box(house, [X0 + 6, Y_GLASS - 0.8, X1 - 6, Y_GLASS + 0.8], z0 + 1, ceil - 1, glass, 0, false);
    for (let x = X0 + 6; x < X1; x += 46) box(house, [x - 1.4, Y_GLASS - 2, x + 1.4, Y_GLASS + 2], z0, ceil, m.metal!, 0, false);
    box(house, [X0 + 6, Y_GLASS - 2, X1 - 6, Y_GLASS + 2], ceil - 2, ceil, m.metal!, 0, false);

    if (L > 0) {
      // glass balustrade with a steel handrail
      box(house, [X0 + 6, Y_EDGE - 0.6, X1 - 6, Y_EDGE + 0.6], base, base + 32, glass, 0, false);
      box(house, [X0 + 6, Y_EDGE - 1.3, X1 - 6, Y_EDGE + 1.3], base + 32, base + 33.8, m.steel!, 0, false);
      for (let x = X0 + 6; x < X1; x += 46) box(house, [x - 1, Y_EDGE - 1.2, x + 1, Y_EDGE + 1.2], base, base + 33, m.steel!, 0, false);
    }
  });

  // end walls
  box(house, [X0, Y_BACK, X0 + 6, Y_EDGE], 0, top, m.metal!);
  box(house, [X1 - 6, Y_BACK, X1, Y_EDGE], 0, top, m.metal!);

  // roof slab, fascia lip and the warm light under the overhang
  box(house, [X0 - 8, Y_BACK - 6, X1 + 8, Y_EDGE + 12], top, top + 6, [m.slab!, m.slab!, m.slab!, m.slab!, m.roofTop!, m.slab!]);
  box(house, [X0 - 8, Y_EDGE + 9, X1 + 8, Y_EDGE + 13], top, top + 15, m.slab!);
  box(house, [X0, Y_EDGE + 4, X1, Y_EDGE + 8], top - 1.2, top, m.glow!, 0, false);

  // dark slatted towers, marble piers and the timber bay
  for (const xc of [190, 440, 800]) {
    box(house, [xc - 26, Y_EDGE - 16, xc + 26, Y_EDGE + 4], 0, top + 6, m.metal!);
    for (let i = 0; i < 10; i++) {
      const x = xc - 24 + i * 5.3;
      box(house, [x - 1, Y_EDGE + 4, x + 1, Y_EDGE + 12], 0, top + 6, m.metal!);
    }
    for (const dz of [0, 9]) {
      const leaf = new Mesh(blob(13 - dz * 0.3, xc + dz, 0.3, 3), std({ color: '#3f7a3a', roughness: 0.9 }));
      place(leaf, xc + (dz ? 10 : -8), Y_EDGE + 10, top + 12 + dz);
      house.add(leaf);
    }
  }
  for (const [a, b] of [[300, 372], [556, 628]] as const) box(house, [a, Y_GLASS - 16, b, Y_GLASS - 8], 0, top, m.marble!, 70);
  box(house, [488, Y_GLASS - 16, 508, Y_GLASS - 6], 0, top, m.timber!);

  // V-shaped steel columns carrying the first floor
  const lean = Math.atan(26 / 60);
  for (const x of [135, 345, 470, 690, 845]) {
    for (const s of [-1, 1]) {
      const leg = place(new Mesh(new BoxGeometry(7, 9, 65), m.metal), x + s * 13, Y_EDGE - 4, 31);
      leg.rotation.y = s * lean;
      house.add(leg);
    }
  }


  // warm light from the apartments and the soffit spills over the car park, as in the dusk render
  for (const x of [150, 380, 610, 840]) {
    const spill = new PointLight('#ffb067', 14000, 340, 2);
    spill.position.set(x, -(Y_EDGE + 40), 52);
    house.add(spill);
    const inner = new PointLight('#ffc98a', 6000, 220, 2);
    inner.position.set(x, -(Y_BACK + 60), 150);
    house.add(inner);
  }

  /* ---------- parking: bay lines and cars ---------- */
  const bays = [85, 203, 321, 439, 557, 675];
  for (const x of [26, 144, 262, 380, 498, 616, 734]) box(house, [x - 0.8, 238, x + 0.8, 306], 0, 0.5, m.line!, 0, false);
  const cars: readonly CarSpec[] = [
    { colour: '#e9eaec', kind: 'suv' },
    { colour: '#16171b', kind: 'sedan' },
    { colour: '#f1f1f2', kind: 'sports' },
    { colour: '#7e1331', kind: 'convertible' },
    { colour: '#18191d', kind: 'sports' },
  ];
  cars.forEach((spec, i) => {
    const c = car(m, spec);
    c.scale.setScalar(0.22);
    c.rotation.z = Math.PI / 2; // nose toward the building
    c.position.set(bays[i] ?? 0, -278, 0);
    house.add(c);
  });

  /* ---------- sculpture court ---------- */
  const SX = 830;
  const SY = 300;
  ring(house, SX, SY, 54, 47, 0, 6, m.slab!);
  cyl(house, SX, SY, 47, 0, 4, m.lawn!, 47, 48);
  ring(house, SX, SY, 47, 37, 4, 15, m.hedgeRing!);
  const spheres: ReadonlyArray<readonly [x: number, y: number, z: number, r: number]> = [
    [0, 0, 17, 13], [3, -2, 40, 11.5], [-3, 2, 58, 10], [2, 3, 74, 8.5], [0, 0, 87, 7],
  ];
  for (const [dx, dy, z, r] of spheres) {
    const s = new Mesh(new SphereGeometry(r, 48, 32), m.gold);
    place(s, SX + dx, SY + dy, z);
    house.add(s);
  }

  /* ---------- palms in white planters ---------- */
  const palm = (x: number, y: number): void => {
    cyl(house, x, y, 9, 0, 28, m.pot!, 11);
    cyl(house, x, y, 2.6, 28, 78, m.bark!, 1.8, 12);
    const crownG = new Group();
    crownG.position.set(x, -y, 80);
    for (let i = 0; i < 10; i++) {
      const frond = new BoxGeometry(36, 6, 0.8);
      frond.translate(18, 0, 0);
      const f = new Mesh(frond, m.palm);
      f.rotation.y = 0.5 + (i % 2) * 0.2; // droop
      f.castShadow = true;
      const pivot = new Group();
      pivot.rotation.z = (i * Math.PI * 2) / 10; // heading
      pivot.add(f);
      crownG.add(pivot);
    }
    house.add(crownG);
  };
  palm(255, 228);
  palm(412, 228);
  palm(985 - 30, 520);

  /* ---------- trees, from clumped-foliage crowns on real trunks ---------- */
  type Species = 'oak' | 'cypress' | 'shrub';
  type Pal = readonly [dark: string, mid: string, light: string];
  const GREEN: Pal = ['#16301b', '#2b5028', '#5d8238'];
  const DEEP: Pal = ['#112619', '#1f3f29', '#3f6a3e'];
  interface Lump { x: number; y: number; z: number; r: number; sz: number }

  const crown = (lumps: Lump[], pal: Pal, seed: number): Mesh => {
    const [dark, mid, light] = pal.map((c) => new Color(c)) as [Color, Color, Color];
    let minZ = Infinity;
    let maxZ = -Infinity;
    let maxR = 0;
    const centre = new Vector3();
    for (const l of lumps) {
      minZ = Math.min(minZ, l.z - l.r * l.sz);
      maxZ = Math.max(maxZ, l.z + l.r * l.sz);
      centre.add(new Vector3(l.x, l.y, l.z));
    }
    centre.divideScalar(lumps.length);
    for (const l of lumps) maxR = Math.max(maxR, centre.distanceTo(new Vector3(l.x, l.y, l.z)) + l.r);

    const v = new Vector3();
    const c = new Color();
    const parts = lumps.map((l, i) => {
      const g = blob(l.r, seed + i * 17, 0.5, 2);
      g.scale(1, 1, l.sz);
      g.translate(l.x, l.y, l.z);
      g.computeVertexNormals();
      const pos = g.getAttribute('position');
      const colors = new Float32Array(pos.count * 3);
      for (let k = 0; k < pos.count; k++) {
        v.fromBufferAttribute(pos, k);
        const h = Math.min(1, Math.max(0, (v.z - minZ) / (maxZ - minZ || 1)));
        const d = Math.min(1, v.distanceTo(centre) / maxR);
        const speck = Math.sin(v.x * 3.1 + seed) * Math.sin(v.y * 3.4 + seed * 2) * Math.sin(v.z * 2.8 + seed * 3);
        const tone = Math.min(1, Math.max(0, -0.05 + 0.42 * h + 0.3 * d + 0.42 * speck));
        if (tone < 0.5) c.lerpColors(dark, mid, tone * 2);
        else c.lerpColors(mid, light, (tone - 0.5) * 2);
        colors.set([c.r, c.g, c.b], k * 3);
      }
      g.setAttribute('color', new Float32BufferAttribute(colors, 3));
      return g;
    });
    const mesh = new Mesh(mergeGeometries(parts, false) ?? new BufferGeometry(), m.foliage);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const limb = (g: Group, a: readonly [number, number, number], b: readonly [number, number, number], r: number): void => {
    const from = new Vector3(a[0], a[1], a[2]);
    const dir = new Vector3(b[0], b[1], b[2]).sub(from);
    const len = dir.length();
    const mesh = new Mesh(new CylinderGeometry(r * 0.6, r, len, 8), m.bark);
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
    mesh.position.copy(from).addScaledVector(dir, len / 2);
    mesh.castShadow = true;
    g.add(mesh);
  };

  const tree = (x: number, y: number, species: Species, size: number, pal: Pal, seed: number): void => {
    const rand = rng(seed);
    const g = new Group();
    g.position.set(x, -y, 0);
    const lumps: Lump[] = [];
    let trunkH = 0;
    let trunkR = 0;

    if (species === 'oak') {
      trunkH = 105 * size;
      trunkR = 8 * size;
      const R = 58 * size;
      const cz = trunkH + R * 0.55;
      for (let i = 0; i < 150; i++) {
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        const d = R * 0.8 * Math.cbrt(rand());
        lumps.push({
          x: Math.sin(ph) * Math.cos(th) * d,
          y: Math.sin(ph) * Math.sin(th) * d,
          z: cz + Math.cos(ph) * d * 0.7,
          r: R * (0.1 + rand() * 0.09),
          sz: 0.85,
        });
      }
      for (const [sx, sy] of [[1, 0.3], [-0.8, 0.6], [0.1, -1]] as const) {
        limb(g, [0, 0, trunkH * 0.7], [sx * R * 0.5, sy * R * 0.5, trunkH + R * 0.3], trunkR * 0.5);
      }
    } else if (species === 'cypress') {
      trunkH = 30 * size;
      trunkR = 4 * size;
      const n = 20;
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1);
        lumps.push({
          x: (rand() - 0.5) * 6 * size,
          y: (rand() - 0.5) * 6 * size,
          z: trunkH + k * 250 * size,
          r: size * (20 * Math.pow(Math.sin(Math.PI * (k * 0.92 + 0.06)), 0.7) + 6),
          sz: 1.5,
        });
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const r = (11 + rand() * 11) * size;
        const a = rand() * Math.PI * 2;
        const d = rand() * 22 * size;
        lumps.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, z: r * 0.65, r, sz: 0.8 });
      }
    }

    if (trunkH > 0) {
      const trunk = new Mesh(new CylinderGeometry(trunkR * 0.65, trunkR * 1.1, trunkH, 12).rotateX(Math.PI / 2), m.bark);
      trunk.position.z = trunkH / 2;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      g.add(trunk);
    }
    g.add(crown(lumps, pal, seed));
    house.add(g);
  };

  // a screen of tall trees behind the building, as in the render
  [60, 150, 245, 340, 435, 540, 640, 745, 845, 935].forEach((x, i) => {
    tree(x, 34 + (i % 2) * 8, i % 4 === 3 ? 'cypress' : 'oak', (0.95 + (i % 3) * 0.12) * (i % 4 === 3 ? 0.8 : 1.2), i % 3 === 1 ? DEEP : GREEN, 300 + i * 11);
  });
  tree(14, 400, 'oak', 0.7, GREEN, 410);
  tree(990, 330, 'oak', 0.75, DEEP, 420);
  tree(12, 530, 'shrub', 0.8, GREEN, 430);
  [140, 330, 520, 720].forEach((x, i) => tree(x, 556, 'shrub', 0.55, i % 2 ? DEEP : GREEN, 440 + i));
}

/* ------------------------------------------------------------------ */

export function createHouse(options: HouseCreateOptions = {}): HouseScene {
  const kind = options.kind ?? 'apartment';
  const sheetH = options.sheetHeight ?? (kind === 'apartment' ? SHEET_H : 700);

  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const project = kind === 'residential' || kind === 'commercial';
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = project ? 1.22 : 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  if (project) renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const canvas = renderer.domElement;
  canvas.className = 'firm__gl';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), project ? 0.02 : 0.04).texture;
  scene.environmentIntensity = project ? 1.05 : 0.55;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 200, 7000);
  camera.position.set(0, 0, PERSPECTIVE);

  // The model group stands in for `.firm__model`: it turns and tilts exactly like the picture does.
  const model = new Group();
  scene.add(model);

  const sun = new DirectionalLight(project ? '#fff1dd' : '#ffe2c0', project ? 3.2 : 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(project ? 4096 : 2048, project ? 4096 : 2048);
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = project ? 0.6 : 0.9;
  sun.shadow.radius = project ? 3 : 1;
  sun.shadow.camera.near = 50;
  sun.shadow.camera.far = 3600;
  model.add(sun, sun.target);
  model.add(new HemisphereLight(project ? '#d7e4ff' : '#b9c9f0', project ? '#8a7a62' : '#6e6350', project ? 0.95 : 0.7));
  if (project) {
    const fill = new DirectionalLight('#c9dbff', 1.15);
    fill.position.set(0.6, 0.35, 0.55);
    model.add(fill);
    const rim = new DirectionalLight('#ffd8b0', 0.55);
    rim.position.set(0.2, 0.8, -0.6);
    model.add(rim);
  }

  const house = new Group();
  if (kind === 'residential' || kind === 'commercial') {
    house.add(buildProjectMass(kind, options.textureUrl ?? '', options.projectSlug ?? ''));
  } else {
    build(house);
  }
  model.add(house);

  let width = 1000;
  let rise = 0;
  const apply = (): void => {
    const u = width / SHEET_W; // picture units -> CSS px
    house.position.set(-width / 2, (sheetH * u) / 2, 0);
    house.scale.set(u, u, u * Math.max(rise, 0.001));
  };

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

      const reach = stageWidth * 1.05;
      const cam = sun.shadow.camera;
      cam.left = -reach;
      cam.right = reach;
      cam.top = reach;
      cam.bottom = -reach;
      cam.updateProjectionMatrix();
      // low in the south-west, so the front of the building is lit and shadows fall behind it
      sun.position.set(-0.45 * stageWidth, -0.55 * stageWidth, 0.9 * stageWidth);
      apply();
    },
    render(frame: HouseFrame) {
      rise = frame.rise;
      canvas.style.opacity = Math.min(1, Math.max(0, (rise - 0.02) * 3)).toFixed(3);
      if (rise <= 0.005) return;
      apply();
      // CSS rotateX/rotateZ turn about axes whose y points down; three.js has y up, hence the sign flips.
      model.rotation.set(-frame.tiltDeg * DEG, 0, -frame.turnDeg * DEG, 'XYZ');
      model.scale.setScalar(frame.scale);
      renderer.render(scene, camera);
    },
    dispose() {
      renderer.dispose();
      canvas.remove();
    },
  };
}
