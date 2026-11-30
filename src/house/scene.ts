import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  type Material,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Shape,
  Path,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { HouseFrame, HouseScene } from './api';
import { asphalt, bark, concrete, grass, leaves, planks, plaster, rng, rug, tiles } from './textures';

/* ------------------------------------------------------------------ *
 * Everything below is modelled in the plan's own units (1 unit = 1 cm,
 * x right, y DOWN the drawing, z up) so it lines up with the sheet.
 * Three.js has y up, so every y goes through `-y` on the way in.
 * ------------------------------------------------------------------ */
const PERSPECTIVE = 2400; // matches `perspective` on .firm__stage
const DEG = Math.PI / 180;

const WALL_H = 150; // a cutaway wall: low enough to see into every room
const SILL = 62;
const HEAD = 128;
const DOOR_H = 118;
const FLOOR = 2; // finished floor sits this far above the lawn

type Span = readonly [number, number];
type Rect = readonly [x0: number, y0: number, x1: number, y1: number];
type Mat = Material | Material[];

const std = (o: MeshStandardMaterialParameters): MeshStandardMaterial => new MeshStandardMaterial(o);

/** Scales every UV so a texture tiles once per `world` units instead of once per face. */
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

function rbox(p: Group, [x0, y0, x1, y1]: Rect, z0: number, z1: number, mat: Mat, r: number, world = 0): Mesh {
  const g = new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 4, r);
  if (world) scaleUV(g, (x1 - x0) / world, (y1 - y0) / world);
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

/** A flat shape (optionally with one hole) pushed up from z0 to z1. */
function frame(p: Group, outer: Rect, inner: Rect | null, z0: number, z1: number, mat: Mat): Mesh {
  const pts = ([x0, y0, x1, y1]: Rect): Array<[number, number]> => [[x0, -y0], [x1, -y0], [x1, -y1], [x0, -y1]];
  const shape = new Shape();
  pts(outer).forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  if (inner) {
    const hole = new Path();
    pts(inner).forEach(([x, y], i) => (i === 0 ? hole.moveTo(x, y) : hole.lineTo(x, y)));
    hole.closePath();
    shape.holes.push(hole);
  }
  const m = new Mesh(new ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false }), mat);
  m.position.z = z0;
  m.castShadow = true;
  m.receiveShadow = true;
  p.add(m);
  return m;
}

/** Cheap smooth 3D noise for organic shapes. */
const wobble = (v: Vector3, s: number): number =>
  Math.sin(v.x * 0.11 + s) * Math.sin(v.y * 0.13 + s * 2.1) * 0.6 + Math.sin(v.z * 0.15 + s * 3.3) * Math.cos(v.x * 0.09 - s) * 0.4;

/** A lumpy sphere: foliage, shrubs, cushions of leaves. */
function blob(radius: number, seed: number, amp = 0.22, detail = 4): BufferGeometry {
  const raw = new IcosahedronGeometry(radius, detail);
  raw.deleteAttribute('uv');
  raw.deleteAttribute('normal');
  const g = mergeVertices(raw, 0.001);
  const pos = g.getAttribute('position');
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = wobble(v, seed) * amp * radius;
    v.addScaledVector(v.clone().normalize(), n);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function palette(): Record<string, MeshStandardMaterial> {
  const wood = planks('#caa06a', 9, 11);
  const stairWood = planks('#c89a64', 4, 21);
  return {
    plaster: std({ color: '#f4efe6', map: plaster(3), roughness: 0.94 }),
    coping: std({ color: '#44474c', roughness: 0.55 }),
    frame: std({ color: '#23272b', roughness: 0.4, metalness: 0.7 }),
    lawn: std({ color: '#ffffff', map: grass(5), roughness: 1 }),
    soil: std({ color: '#5b4632', roughness: 1 }),
    oak: std({ color: '#ffffff', map: wood, roughness: 0.55 }),
    oakLiving: std({ color: '#f1dcc0', map: planks('#c9a574', 7, 31), roughness: 0.5 }),
    tile: std({ color: '#ffffff', map: tiles('#ece6da', 4, 41), roughness: 0.3 }),
    bathTile: std({ color: '#ffffff', map: tiles('#8fcfc7', 16, 51, '#d9efec'), roughness: 0.25 }),
    hall: std({ color: '#ffffff', map: concrete('#bcc0c2', 61), roughness: 0.7 }),
    deck: std({ color: '#ffffff', map: planks('#a98a68', 12, 71, 'rgba(20,14,8,.7)'), roughness: 0.8 }),
    stone: std({ color: '#f1efea', roughness: 0.6 }),
    poolTile: std({ color: '#a9e3ee', roughness: 0.3 }),
    stair: std({ color: '#ffffff', map: stairWood, roughness: 0.55 }),
    walnut: std({ color: '#6f4429', roughness: 0.5 }),
    oakPale: std({ color: '#d2ac78', roughness: 0.5 }),
    slate: std({ color: '#35506b', roughness: 0.55 }),
    marble: std({ color: '#f3f2ef', roughness: 0.18 }),
    steel: std({ color: '#c9cdd1', roughness: 0.28, metalness: 0.9 }),
    black: std({ color: '#1b1c1e', roughness: 0.3 }),
    ceramic: std({ color: '#f8f8f6', roughness: 0.12 }),
    sheet: std({ color: '#f5f3ee', roughness: 0.95 }),
    blanket: std({ color: '#d5654f', roughness: 1 }),
    blanketDark: std({ color: '#bd5340', roughness: 1 }),
    teal: std({ color: '#2a8c9f', roughness: 1 }),
    tealDark: std({ color: '#217282', roughness: 1 }),
    mustard: std({ color: '#dfae43', roughness: 1 }),
    sage: std({ color: '#7fae68', roughness: 1 }),
    coral: std({ color: '#e0705f', roughness: 1 }),
    leafPot: std({ color: '#dad7d1', roughness: 0.5 }),
    bark: std({ color: '#ffffff', map: bark(7), roughness: 1 }),
    foliage: std({ color: '#ffffff', vertexColors: true, roughness: 1 }),
    hedge: std({ color: '#ffffff', map: leaves(17), roughness: 1 }),
    asphalt: std({ color: '#ffffff', map: asphalt(27), roughness: 0.92 }),
    rugBed: std({ color: '#ffffff', map: rug('#d9cdb8', '#a99373', 81), roughness: 1 }),
    rugLiving: std({ color: '#ffffff', map: rug('#c8694a', '#8d3f2a', 91), roughness: 1 }),
  };
}

function build(house: Group): void {
  const m = palette();
  const glass = new MeshPhysicalMaterial({
    color: '#cfe7f1',
    roughness: 0.03,
    metalness: 0,
    transparent: true,
    opacity: 0.24,
    envMapIntensity: 1.8,
    side: DoubleSide,
    depthWrite: false,
  });
  const water = new MeshPhysicalMaterial({
    color: '#27b0d6',
    roughness: 0.04,
    metalness: 0,
    transparent: true,
    opacity: 0.8,
    clearcoat: 1,
    envMapIntensity: 1.6,
  });
  const bathWater = new MeshPhysicalMaterial({ color: '#8fd6ec', roughness: 0.04, transparent: true, opacity: 0.6, clearcoat: 1 });
  const tex = (name: string): Texture | null => m[name]?.map ?? null;

  /* ---------- ground ---------- */
  // The model covers the whole drawing sheet, so the plot has a street, pavement and neighbours around it.
  box(house, [-84, -150, 2049, 1376], -8, 0, [m.soil!, m.soil!, m.soil!, m.soil!, m.lawn!, m.soil!], 280);
  box(house, [-84, 1002, 2049, 1086], 0, 3, m.hall!, 200, false); // pavement
  box(house, [-84, 1080, 1060, 1088], 0, 10, m.stone!, 0, false); // kerb, with a dropped section at the drive
  box(house, [1240, 1080, 2049, 1088], 0, 10, m.stone!, 0, false);
  box(house, [-84, 1088, 2049, 1376], 0, 1, m.asphalt!, 600, false); // road
  box(house, [1060, 800, 1240, 1088], 0, 3.3, m.hall!, 140, false); // driveway
  box(house, [1088, 800, 1202, 832], 0, 6, m.stone!); // door step
  for (const r of [
    [14, 14, 38, 890], [1362, 14, 1386, 890], [14, 14, 1386, 38], [14, 866, 1040, 890], [1260, 866, 1386, 890],
  ] as const) {
    rbox(house, r, 0, 95, m.hedge!, 8, 60); // clipped boundary hedge, open at the drive
  }


  /* ---------- floors: one finish per room ---------- */
  const floor = (r: Rect, mat: Mat, world: number): void => void box(house, r, 0, FLOOR, mat, world, false);
  floor([112, 112, 600, 500], m.oak!, 160); // bedroom
  floor([600, 112, 1000, 500], m.tile!, 220); // kitchen + dining
  floor([1000, 112, 1288, 450], m.bathTile!, 140); // bath
  floor([1000, 450, 1288, 788], m.hall!, 260); // stair hall
  floor([112, 500, 700, 788], m.oakLiving!, 160); // living

  /* ---------- terrace with pool ---------- */
  const deckTex = tex('deck')?.clone();
  if (deckTex) {
    deckTex.needsUpdate = true;
    deckTex.repeat.set(1 / 200, 1 / 200);
  }
  const deckMat = std({ color: '#ffffff', map: deckTex ?? null, roughness: 0.8 });
  frame(house, [700, 500, 1000, 788], [740, 540, 960, 740], 0, 10, [deckMat, m.deck!]);
  frame(house, [728, 528, 972, 752], [740, 540, 960, 740], 10, 14, m.stone!); // coping
  box(house, [740, 540, 960, 740], 0, 1, m.poolTile!, 0, false);
  box(house, [740, 540, 960, 740], 7, 7.6, water, 0, false);

  /* ---------- walls ---------- */
  const glaze = (axis: 'x' | 'y', [o0, o1]: Span, b0: number, b1: number): void => {
    const mid = (b0 + b1) / 2;
    const at = (s0: number, s1: number, z0: number, z1: number, t: number, mat: Mat, cast = true): void => {
      if (axis === 'x') box(house, [s0, mid - t, s1, mid + t], z0, z1, mat, 0, cast);
      else box(house, [mid - t, s0, mid + t, s1], z0, z1, mat, 0, cast);
    };
    at(o0, o1, SILL, HEAD, 1, glass, false);
    at(o0, o1, SILL, SILL + 4, 3, m.frame!);
    at(o0, o1, HEAD - 4, HEAD, 3, m.frame!);
    at(o0, o0 + 4, SILL, HEAD, 3, m.frame!);
    at(o1 - 4, o1, SILL, HEAD, 3, m.frame!);
    if (o1 - o0 > 150) at((o0 + o1) / 2 - 2, (o0 + o1) / 2 + 2, SILL, HEAD, 3, m.frame!);
  };

  const run = (
    axis: 'x' | 'y', a0: number, a1: number, b0: number, b1: number,
    openings: readonly Span[] = [], doors: readonly Span[] = [],
  ): void => {
    const seg = (s0: number, s1: number, z0: number, z1: number, mat: Mat, grow = 0): void => {
      if (axis === 'x') box(house, [s0, b0 - grow, s1, b1 + grow], z0, z1, mat);
      else box(house, [b0 - grow, s0, b1 + grow, s1], z0, z1, mat);
    };
    let cur = a0;
    const items = [
      ...openings.map((s) => ({ s, door: false })),
      ...doors.map((s) => ({ s, door: true })),
    ].sort((a, b) => a.s[0] - b.s[0]);
    for (const { s: [o0, o1], door } of items) {
      if (o0 > cur) seg(cur, o0, 0, WALL_H, m.plaster!);
      if (door) {
        seg(o0, o1, DOOR_H, WALL_H, m.plaster!);
        const mid = (b0 + b1) / 2;
        const part = (s0: number, s1: number, z0: number, z1: number, t: number, mat: Mat): void => {
          if (axis === 'x') box(house, [s0, mid - t, s1, mid + t], z0, z1, mat);
          else box(house, [mid - t, s0, mid + t, s1], z0, z1, mat);
        };
        part(o0 + 4, o1 - 4, 0, DOOR_H - 3, 2, m.walnut!); // leaf
        part(o0, o0 + 4, 0, DOOR_H, 4, m.frame!);
        part(o1 - 4, o1, 0, DOOR_H, 4, m.frame!);
        part(o0, o1, DOOR_H - 3, DOOR_H, 4, m.frame!);
        part(o1 - 18, o1 - 14, 55, 100, 4, m.steel!); // pull handle
      } else {
        seg(o0, o1, 0, SILL, m.plaster!);
        seg(o0, o1, HEAD, WALL_H, m.plaster!);
        glaze(axis, [o0, o1], b0, b1);
      }
      cur = o1;
    }
    if (cur < a1) seg(cur, a1, 0, WALL_H, m.plaster!);
    seg(a0, a1, WALL_H, WALL_H + 4, m.coping!, 1);
  };

  // exterior shell
  run('x', 100, 1300, 100, 112, [[250, 450], [750, 930]]);
  run('x', 100, 1300, 788, 800, [[300, 560]], [[1100, 1200]]);
  run('y', 112, 788, 100, 112, [[230, 400]]);
  run('y', 112, 788, 1288, 1300, [[200, 400], [560, 730]]);
  // partitions
  run('y', 112, 380, 594, 606);
  run('y', 460, 500, 594, 606);
  run('y', 500, 788, 694, 706);
  run('y', 112, 788, 994, 1006);
  run('x', 112, 700, 494, 506);
  run('x', 1000, 1288, 444, 456);
  run('x', 860, 1000, 494, 506);
  box(house, [594, 380, 606, 460], 118, WALL_H, m.plaster!); // door head
  box(house, [593, 380, 607, 460], WALL_H, WALL_H + 4, m.coping!);

  /* ---------- bedroom ---------- */
  box(house, [125, 300, 420, 490], FLOOR, FLOOR + 1.2, m.rugBed!, 0, false);
  box(house, [150, 150, 390, 420], FLOOR, FLOOR + 22, m.oakPale!); // bed frame
  box(house, [146, 140, 394, 150], FLOOR, FLOOR + 95, m.walnut!); // headboard
  rbox(house, [154, 152, 386, 418], FLOOR + 22, FLOOR + 44, m.sheet!, 5); // mattress
  rbox(house, [152, 268, 388, 420], FLOOR + 22, FLOOR + 49, m.blanket!, 6); // blanket
  rbox(house, [152, 262, 388, 284], FLOOR + 22, FLOOR + 52, m.blanketDark!, 7); // fold
  rbox(house, [162, 160, 262, 212], FLOOR + 44, FLOOR + 62, m.sheet!, 12); // pillows
  rbox(house, [278, 160, 378, 212], FLOOR + 44, FLOOR + 62, m.sheet!, 12);
  box(house, [398, 152, 436, 196], FLOOR, FLOOR + 48, m.oakPale!); // bedside
  cyl(house, 417, 174, 8, FLOOR + 48, FLOOR + 52, m.black!);
  cyl(house, 417, 174, 13, FLOOR + 52, FLOOR + 70, m.sheet!, 9);
  box(house, [440, 125, 570, 175], FLOOR, FLOOR + 146, m.walnut!); // wardrobe
  box(house, [504, 174.4, 506, 175.4], FLOOR, FLOOR + 146, m.black!, 0, false);
  box(house, [500, 175, 502, 177], FLOOR + 70, FLOOR + 92, m.steel!, 0, false);
  box(house, [508, 175, 510, 177], FLOOR + 70, FLOOR + 92, m.steel!, 0, false);

  /* ---------- living room ---------- */
  box(house, [215, 640, 465, 780], FLOOR, FLOOR + 1.5, m.rugLiving!, 0, false);
  rbox(house, [150, 570, 430, 648], FLOOR + 8, FLOOR + 42, m.teal!, 8); // sofa seat
  rbox(house, [150, 560, 430, 584], FLOOR + 8, FLOOR + 86, m.teal!, 9); // back
  rbox(house, [150, 640, 234, 772], FLOOR + 8, FLOOR + 42, m.teal!, 8); // chaise
  rbox(house, [150, 560, 176, 772], FLOOR + 8, FLOOR + 86, m.teal!, 9); // side back
  rbox(house, [412, 560, 436, 650], FLOOR + 8, FLOOR + 62, m.tealDark!, 9); // arm
  for (const x of [158, 420]) {
    box(house, [x, 566, x + 6, 572], FLOOR, FLOOR + 8, m.black!, 0, false);
    box(house, [x, 764, x + 6, 770], FLOOR, FLOOR + 8, m.black!, 0, false);
  }
  const pillow = rbox(house, [200, 592, 244, 626], FLOOR + 42, FLOOR + 66, m.mustard!, 11);
  pillow.rotation.z = -0.35;
  const pillow2 = rbox(house, [300, 596, 340, 630], FLOOR + 42, FLOOR + 62, m.coral!, 11);
  pillow2.rotation.z = 0.3;
  rbox(house, [260, 684, 410, 752], FLOOR + 33, FLOOR + 38, m.oakPale!, 2); // coffee table
  for (const [x, y] of [[266, 690], [400, 690], [266, 744], [400, 744]] as const) {
    box(house, [x - 2, y - 2, x + 2, y + 2], FLOOR, FLOOR + 33, m.black!, 0, false);
  }
  cyl(house, 330, 718, 5, FLOOR + 38, FLOOR + 62, m.ceramic!, 3.2);
  box(house, [366, 700, 398, 728], FLOOR + 38, FLOOR + 41, m.coral!);
  cyl(house, 540, 700, 34, FLOOR, FLOOR + 38, m.mustard!, 31); // pouf

  const pot = (x: number, y: number, s: number, seed: number): void => {
    cyl(house, x, y, 15 * s, FLOOR, FLOOR + 40 * s, m.leafPot!, 20 * s);
    for (let i = 0; i < 4; i++) {
      const r = rng(seed + i);
      const leaf = new Mesh(blob((22 + r() * 12) * s, seed + i, 0.3), std({ color: i % 2 ? '#3f7d45' : '#58944f', roughness: 0.9 }));
      place(leaf, x + (r() - 0.5) * 22 * s, y + (r() - 0.5) * 22 * s, FLOOR + (62 + i * 18) * s);
      house.add(leaf);
    }
  };
  pot(650, 548, 1, 7);

  /* ---------- dining + kitchen ---------- */
  cyl(house, 800, 300, 36, FLOOR, FLOOR + 4, m.walnut!, 32);
  cyl(house, 800, 300, 11, FLOOR, FLOOR + 72, m.walnut!);
  cyl(house, 800, 300, 70, FLOOR + 72, FLOOR + 76, m.oakPale!, 70, 64);
  cyl(house, 800, 300, 15, FLOOR + 76, FLOOR + 84, m.ceramic!, 9);
  const chairs: ReadonlyArray<readonly [number, number, MeshStandardMaterial]> = [
    [800, 190, m.coral!],
    [910, 300, m.teal!],
    [690, 300, m.mustard!],
    [800, 410, m.sage!],
  ];
  for (const [cx, cy, mat] of chairs) {
    const chair = new Group();
    chair.position.set(cx, -cy, 0);
    chair.rotation.z = Math.atan2(-(cy - 300), cx - 800); // local +x points away from the table
    const seat = new Mesh(new CylinderGeometry(21, 21, 5, 32).rotateX(Math.PI / 2), mat);
    seat.position.z = FLOOR + 46.5;
    const back = new Mesh(new RoundedBoxGeometry(5, 40, 36, 3, 2), mat);
    back.position.set(20, 0, FLOOR + 66);
    for (const part of [seat, back]) {
      part.castShadow = true;
      part.receiveShadow = true;
      chair.add(part);
    }
    for (const [lx, ly] of [[-13, -13], [13, -13], [-13, 13], [13, 13]] as const) {
      const leg = new Mesh(new BoxGeometry(3, 3, 44), m.black!);
      leg.position.set(lx, ly, FLOOR + 22);
      leg.castShadow = true;
      chair.add(leg);
    }
    house.add(chair);
  }

  box(house, [730, 125, 960, 175], FLOOR, FLOOR + 84, m.slate!); // base units
  box(house, [727, 122, 963, 178], FLOOR + 84, FLOOR + 88, m.marble!); // worktop
  for (let i = 1; i < 5; i++) {
    const x = 730 + i * 46;
    box(house, [x - 0.5, 174.6, x + 0.5, 175.6], FLOOR + 4, FLOOR + 82, m.black!, 0, false);
    box(house, [x - 22, 175, x - 8, 176.4], FLOOR + 70, FLOOR + 72, m.steel!, 0, false);
  }
  box(house, [765, 132, 825, 168], FLOOR + 88, FLOOR + 88.6, m.steel!, 0, false); // sink
  cyl(house, 795, 130, 1.8, FLOOR + 88, FLOOR + 118, m.steel!);
  box(house, [865, 135, 925, 165], FLOOR + 88, FLOOR + 89.4, m.black!, 0, false); // hob
  for (const [x, y] of [[880, 145], [910, 145], [880, 157], [910, 157]] as const) {
    cyl(house, x, y, 6, FLOOR + 89.4, FLOOR + 90, m.steel!);
  }

  /* ---------- bathroom ---------- */
  frame(house, [1040, 140, 1260, 235], [1052, 152, 1248, 223], FLOOR, FLOOR + 55, m.ceramic!); // tub
  box(house, [1052, 152, 1248, 223], FLOOR, FLOOR + 8, m.ceramic!);
  box(house, [1054, 154, 1246, 221], FLOOR + 32, FLOOR + 32.6, bathWater, 0, false);
  cyl(house, 1150, 144, 2, FLOOR + 55, FLOOR + 75, m.steel!);
  box(house, [1040, 290, 1110, 380], FLOOR, FLOOR + 80, m.oakPale!); // vanity
  box(house, [1038, 288, 1112, 382], FLOOR + 80, FLOOR + 84, m.marble!);
  cyl(house, 1075, 335, 18, FLOOR + 84, FLOOR + 86, m.ceramic!, 20);
  cyl(house, 1075, 308, 1.6, FLOOR + 86, FLOOR + 100, m.steel!);
  cyl(house, 1210, 330, 30, FLOOR, FLOOR + 3, m.ceramic!); // shower tray
  cyl(house, 1210, 330, 3, FLOOR + 3, FLOOR + 4, m.steel!);
  rbox(house, [1138, 404, 1172, 436], FLOOR, FLOOR + 40, m.ceramic!, 10); // wc
  rbox(house, [1135, 434, 1175, 444], FLOOR, FLOOR + 78, m.ceramic!, 3);

  /* ---------- stairs: eight risers climbing toward the north ---------- */
  const treads = 8;
  const run_ = 250 / treads;
  for (let i = 0; i < treads; i++) {
    box(house, [1040, 750 - (i + 1) * run_, 1260, 750 - i * run_], FLOOR, FLOOR + (i + 1) * 18, m.stair!, 120);
  }
  box(house, [1034, 500, 1040, 750], FLOOR, FLOOR + 110, glass, 0, false); // balustrade
  box(house, [1034, 500, 1040, 750], FLOOR + 106, FLOOR + 110, m.frame!, 0, false);

  /* ---------- parked car ---------- */
  const paint = new MeshPhysicalMaterial({ color: '#a8302b', roughness: 0.28, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.12 });
  const carGlass = new MeshPhysicalMaterial({ color: '#1d2b34', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.88 });
  const tyre = std({ color: '#161616', roughness: 0.9 });
  const lamp = std({ color: '#fff7e0', emissive: '#fff2c0', emissiveIntensity: 0.6, roughness: 0.2 });
  const tail = std({ color: '#b01a1a', emissive: '#7a0000', emissiveIntensity: 0.6, roughness: 0.3 });
  const car = (x0: number, y0: number): void => {
    const L = 430;
    const W = 176;
    rbox(house, [x0, y0, x0 + L, y0 + W], 26, 72, paint, 18);
    rbox(house, [x0 + 118, y0 + 12, x0 + L - 112, y0 + W - 12], 66, 112, carGlass, 18);
    rbox(house, [x0 + 134, y0 + 20, x0 + L - 126, y0 + W - 20], 108, 117, paint, 8);
    for (const [wx, wy] of [[x0 + 85, y0 + 4], [x0 + L - 85, y0 + 4], [x0 + 85, y0 + W - 4], [x0 + L - 85, y0 + W - 4]] as const) {
      const wheel = new Mesh(new CylinderGeometry(34, 34, 24, 28), tyre);
      wheel.position.set(wx, -wy, 34);
      wheel.castShadow = true;
      const hub = new Mesh(new CylinderGeometry(21, 21, 25, 18), m.steel);
      hub.position.copy(wheel.position);
      house.add(wheel, hub);
    }
    for (const dy of [14, W - 44]) {
      box(house, [x0 + L - 2, y0 + dy, x0 + L + 2, y0 + dy + 30], 50, 64, lamp, 0, false);
      box(house, [x0 - 2, y0 + dy, x0 + 2, y0 + dy + 30], 50, 62, tail, 0, false);
    }
  };
  car(380, 1112);

  /* ---------- trees, from clumped-foliage crowns on real trunks ---------- */
  type Species = 'oak' | 'cypress' | 'shrub';
  type Pal = readonly [dark: string, mid: string, light: string];
  const GREEN: Pal = ['#2b4d2a', '#46733a', '#86a64f'];
  const DEEP: Pal = ['#1f3d2a', '#2f5a3c', '#5a8a55'];
  const AUTUMN: Pal = ['#8a3a1c', '#c4682a', '#e3a23e'];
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
      const g = blob(l.r, seed + i * 17, 0.42, 3);
      g.scale(1, 1, l.sz);
      g.translate(l.x, l.y, l.z);
      g.computeVertexNormals();
      const pos = g.getAttribute('position');
      const colors = new Float32Array(pos.count * 3);
      for (let k = 0; k < pos.count; k++) {
        v.fromBufferAttribute(pos, k);
        const h = Math.min(1, Math.max(0, (v.z - minZ) / (maxZ - minZ || 1)));
        const d = Math.min(1, v.distanceTo(centre) / maxR);
        const speck = Math.sin(v.x * 1.7 + seed) * Math.sin(v.y * 1.9 + seed * 2) * Math.sin(v.z * 1.5 + seed * 3);
        const tone = Math.min(1, Math.max(0, 0.08 + 0.5 * h + 0.32 * d + 0.3 * speck));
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
      for (let i = 0; i < 46; i++) {
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        const d = R * 0.8 * Math.cbrt(rand());
        lumps.push({
          x: Math.sin(ph) * Math.cos(th) * d,
          y: Math.sin(ph) * Math.sin(th) * d,
          z: cz + Math.cos(ph) * d * 0.7,
          r: R * (0.2 + rand() * 0.16),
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

  const planting: ReadonlyArray<readonly [x: number, y: number, species: Species, size: number, pal: Pal]> = [
    // inside the plot
    [58, 150, 'oak', 0.72, GREEN],
    [54, 480, 'cypress', 0.8, DEEP],
    [58, 810, 'oak', 0.7, GREEN],
    [1344, 150, 'oak', 0.75, GREEN],
    [1342, 450, 'oak', 0.68, AUTUMN],
    [1346, 800, 'cypress', 0.85, DEEP],
    [420, 840, 'shrub', 1, GREEN],
    [900, 840, 'shrub', 1.1, GREEN],
    [250, 840, 'shrub', 0.8, DEEP],
    // beyond the hedge
    [-30, 330, 'oak', 0.8, GREEN],
    [300, -70, 'oak', 0.95, GREEN],
    [760, -80, 'cypress', 0.95, DEEP],
    [1180, -70, 'oak', 1.05, GREEN],
    [1560, 170, 'oak', 1.15, GREEN],
    [1770, 340, 'cypress', 1, DEEP],
    [1930, 140, 'oak', 1, AUTUMN],
    [1610, 570, 'oak', 1.1, GREEN],
    [1860, 720, 'oak', 1.2, GREEN],
    [1700, 910, 'cypress', 1, DEEP],
    [1960, 520, 'cypress', 0.95, DEEP],
    [-20, 940, 'shrub', 1.2, GREEN],
    [560, 950, 'shrub', 1.3, GREEN],
    [1480, 950, 'shrub', 1.2, DEEP],
    // street trees on the pavement
    [180, 1040, 'oak', 0.8, GREEN],
    [760, 1040, 'oak', 0.85, GREEN],
    [1500, 1040, 'oak', 0.8, GREEN],
    [1950, 1040, 'oak', 0.85, AUTUMN],
  ];
  planting.forEach(([x, y, species, size, pal], i) => tree(x, y, species, size, pal, 100 + i * 13));

  pot(715, 516, 0.7, 40);
  pot(985, 772, 0.7, 50);
}

/* ------------------------------------------------------------------ */

export function createHouse(): HouseScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.className = 'firm__gl';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.4;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 200, 7000);
  camera.position.set(0, 0, PERSPECTIVE);

  // The model group is the stand-in for `.firm__model`: it turns and tilts exactly like the sheet does.
  const model = new Group();
  scene.add(model);

  const sun = new DirectionalLight('#fff0d8', 3.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.9;
  sun.shadow.radius = 3.5;
  sun.shadow.camera.near = 50;
  sun.shadow.camera.far = 3600;
  model.add(sun, sun.target);
  model.add(new HemisphereLight('#e4efff', '#b4c294', 0.75));

  const house = new Group();
  build(house);
  model.add(house);

  let width = 1000;
  let rise = 0;
  const apply = (): void => {
    const k = width / 1000;
    const unit = 0.46 * k; // plan units -> CSS px
    house.position.set(48 * k - width / 2, -(78 * k - (0.72 * width) / 2), 0);
    house.scale.set(unit, unit, unit * Math.max(rise, 0.001));
  };

  return {
    canvas,
    resize(stageWidth) {
      width = stageWidth;
      const cw = canvas.clientWidth || stageWidth * 1.5;
      const ch = canvas.clientHeight || stageWidth * 1.15;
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
      sun.position.set(-0.55 * stageWidth, 0.45 * stageWidth, 0.95 * stageWidth);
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
