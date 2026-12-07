import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  SphereGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { asphalt, cobble, concrete, grass, leaves, pavers, planks, plaster, stone, tiles } from './textures';

export type ProjectKind = 'residential' | 'commercial';

type Rect = readonly [x0: number, y0: number, x1: number, y1: number];
type Mat = MeshStandardMaterial | MeshPhysicalMaterial;

const std = (o: MeshStandardMaterialParameters): MeshStandardMaterial =>
  new MeshStandardMaterial({ side: DoubleSide, ...o });

function phys(o: ConstructorParameters<typeof MeshPhysicalMaterial>[0]): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({ side: DoubleSide, ...o });
}

function glass(tint = '#7ea9c4'): MeshPhysicalMaterial {
  return phys({
    color: tint,
    roughness: 0.03,
    metalness: 0,
    transmission: 0.78,
    thickness: 2.2,
    ior: 1.45,
    transparent: true,
    opacity: 0.22,
    envMapIntensity: 1.85,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });
}

function place(m: Mesh, x: number, y: number, z: number, cast = true): Mesh {
  m.position.set(x, -y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}

function box(p: Group, [x0, y0, x1, y1]: Rect, z0: number, z1: number, mat: Mat, cast = true): Mesh {
  const mesh = place(
    new Mesh(new BoxGeometry(Math.max(1, x1 - x0), Math.max(1, y1 - y0), Math.max(1, z1 - z0)), mat),
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
    cast,
  );
  p.add(mesh);
  return mesh;
}

function rbox(p: Group, [x0, y0, x1, y1]: Rect, z0: number, z1: number, mat: Mat, r = 4, cast = true): Mesh {
  const mesh = place(
    new Mesh(new RoundedBoxGeometry(Math.max(1, x1 - x0), Math.max(1, y1 - y0), Math.max(1, z1 - z0), 4, r), mat),
    (x0 + x1) / 2,
    (y0 + y1) / 2,
    (z0 + z1) / 2,
    cast,
  );
  p.add(mesh);
  return mesh;
}

function cyl(
  p: Group,
  cx: number,
  cy: number,
  r: number,
  z0: number,
  z1: number,
  mat: Mat,
  rTop = r,
  seg = 32,
): Mesh {
  const g = new CylinderGeometry(rTop, r, z1 - z0, seg);
  g.rotateX(Math.PI / 2);
  const mesh = place(new Mesh(g, mat), cx, cy, (z0 + z1) / 2);
  p.add(mesh);
  return mesh;
}

function mullionGrid(
  p: Group,
  x0: number,
  x1: number,
  y: number,
  z0: number,
  z1: number,
  cols: number,
  rows: number,
  mat: Mat,
): void {
  const w = x1 - x0;
  const h = z1 - z0;
  for (let c = 0; c <= cols; c++) {
    const x = x0 + (w * c) / cols;
    box(p, [x - 1.6, y - 3, x + 1.6, y + 7], z0, z1, mat);
  }
  for (let r = 0; r <= rows; r++) {
    const z = z0 + (h * r) / rows;
    box(p, [x0, y - 3, x1, y + 7], z - 1.6, z + 1.6, mat);
  }
}

function sconce(p: Group, x: number, y: number, z: number): void {
  const glow = phys({
    color: '#fff6e4',
    emissive: '#ffd9a0',
    emissiveIntensity: 1.4,
    roughness: 0.35,
    transparent: true,
    opacity: 0.95,
  });
  const disk = place(new Mesh(new CylinderGeometry(5.5, 5.5, 3.2, 24), glow), x, y, z, false);
  disk.rotation.x = Math.PI / 2;
  p.add(disk);
}

function hedge(p: Group, rect: Rect, h = 16): void {
  const mat = std({ color: '#ffffff', map: leaves(17), roughness: 1 });
  rbox(p, rect, 0, h, mat, 3, false);
}

function canopy(p: Group, x: number, y: number, h: number, size: number): void {
  const foliage = std({ color: '#3a6b32', map: leaves(41), roughness: 0.9 });
  const trunk = std({ color: '#5a4634', roughness: 0.95 });
  cyl(p, x, y, 4.5, 0, h * 0.55, trunk, 3, 12);
  const a = place(new Mesh(new SphereGeometry(size, 18, 14), foliage), x, y, h * 0.72);
  a.scale.set(1.2, 1.15, 0.9);
  const b = place(new Mesh(new SphereGeometry(size * 0.72, 14, 12), foliage), x + size * 0.35, y - size * 0.2, h * 0.82);
  p.add(a, b);
}

function palm(p: Group, x: number, y: number, h = 115): void {
  const trunk = std({ color: '#6a5540', roughness: 0.88 });
  const frond = phys({ color: '#3f7a38', roughness: 0.55, side: DoubleSide });
  cyl(p, x, y, 4.2, 0, h, trunk, 2.6, 12);
  for (let i = 0; i < 9; i++) {
    const leaf = new Mesh(new BoxGeometry(58, 5, 1.1), frond);
    leaf.position.set(x, -y, h + 3);
    leaf.rotation.z = (i * Math.PI * 2) / 9;
    leaf.rotation.x = 0.55 + (i % 3) * 0.06;
    leaf.castShadow = true;
    p.add(leaf);
  }
}

function car(p: Group, x: number, y: number, colour: string, yaw = 0): void {
  const body = phys({
    color: colour,
    roughness: 0.18,
    metalness: 0.62,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.45,
  });
  const dark = std({ color: '#101214', roughness: 0.82 });
  const glassMat = glass('#1a2832');
  const g = new Group();
  const chassis = new Mesh(new RoundedBoxGeometry(82, 38, 24, 3, 3.5), body);
  chassis.position.z = 18;
  chassis.castShadow = true;
  const cabin = new Mesh(new RoundedBoxGeometry(46, 34, 18, 3, 2.5), body);
  cabin.position.set(-6, 0, 35);
  cabin.castShadow = true;
  const windshield = new Mesh(new BoxGeometry(40, 30, 1), glassMat);
  windshield.position.set(14, 0, 36);
  g.add(chassis, cabin, windshield);
  for (const [wx, wy] of [
    [-26, -19],
    [26, -19],
    [-26, 19],
    [26, 19],
  ] as const) {
    const wheel = new Mesh(new CylinderGeometry(9.5, 9.5, 8, 18), dark);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, wy, 9.5);
    g.add(wheel);
  }
  g.position.set(x, -y, 0);
  g.rotation.z = yaw;
  p.add(g);
}

function groundShadow(p: Group): void {
  const mat = std({ color: '#1a1814', transparent: true, opacity: 0.16, depthWrite: false, depthTest: true });
  box(p, [80, 180, 920, 560], -0.4, 0.2, mat, false);
}

/** Premium project massing — physical materials, soft volumes, rich site. */
export function buildProjectMass(kind: ProjectKind, _textureUrl: string, slug = ''): Group {
  const root = new Group();
  groundShadow(root);
  switch (slug) {
    case 'arlington-residence':
      arlington(root);
      break;
    case 'borrowdale-residence':
      borrowdale(root);
      break;
    case 'turf-warehouse':
      turf(root);
      break;
    case 'nash-furnishers':
      nashFurnishers(root);
      break;
    case 'nash-paints-hq':
      nashPaints(root);
      break;
    case 'chisi-mall':
      chisi(root);
      break;
    default:
      if (kind === 'residential') arlington(root);
      else turf(root);
  }
  return root;
}

function arlington(p: Group): void {
  const cream = phys({
    color: '#f3ece2',
    map: plaster(11),
    roughness: 0.55,
    clearcoat: 0.25,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.55,
  });
  const stoneMat = std({ color: '#9aa1aa', map: stone(21), roughness: 0.86 });
  const timber = std({ color: '#c68654', map: planks('#b8733f', 18, 31), roughness: 0.52, envMapIntensity: 0.35 });
  const roof = std({ color: '#3a4048', map: tiles('#343a42', 16, 41), roughness: 0.62 });
  const dark = phys({ color: '#1f2328', roughness: 0.32, metalness: 0.55, envMapIntensity: 0.9 });
  const metal = phys({ color: '#c9ced3', roughness: 0.2, metalness: 0.92, envMapIntensity: 1.3 });
  const drive = std({ color: '#ffffff', map: cobble(9), roughness: 0.58 });
  drive.map!.repeat.set(3.4, 2.6);
  const lawn = std({ color: '#ffffff', map: grass(7), roughness: 1 });
  lawn.map!.repeat.set(2.4, 2);
  const pane = glass('#86b4d0');
  const rail = glass('#dff0fa');

  rbox(p, [25, 110, 975, 685], -6, 0, drive, 2, false);
  rbox(p, [730, 530, 960, 665], 0, 3, lawn, 2, false);
  hedge(p, [740, 540, 950, 560], 15);
  for (const [x, y, h, s] of [
    [70, 90, 130, 42],
    [180, 70, 150, 48],
    [880, 80, 140, 44],
    [960, 110, 120, 36],
  ] as const) canopy(p, x, y, h, s);

  // garage
  rbox(p, [70, 245, 305, 500], 0, 108, cream, 5);
  box(p, [95, 496, 280, 504], 16, 95, dark);
  rbox(p, [55, 230, 320, 520], 108, 132, roof, 3);
  box(p, [70, 230, 305, 255], 118, 150, roof);

  // centre glass house
  rbox(p, [305, 235, 560, 490], 0, 238, cream, 5);
  box(p, [332, 476, 498, 484], 18, 222, pane, false);
  mullionGrid(p, 332, 498, 480, 18, 222, 4, 3, dark);
  rbox(p, [450, 450, 505, 512], 0, 250, stoneMat, 3);
  sconce(p, 478, 514, 145);
  sconce(p, 478, 514, 42);

  // balcony + carport
  rbox(p, [305, 430, 560, 575], 114, 124, cream, 3, false);
  box(p, [325, 496, 540, 500], 124, 154, rail, false);
  box(p, [325, 495, 540, 501], 152, 156, metal, false);
  rbox(p, [332, 545, 354, 566], 0, 114, stoneMat, 2);
  rbox(p, [505, 545, 526, 566], 0, 114, cream, 2);
  sconce(p, 343, 568, 72);
  car(p, 420, 548, '#eef0f2', Math.PI / 2);

  // right wing + timber
  rbox(p, [560, 225, 915, 500], 0, 212, cream, 5);
  box(p, [725, 468, 895, 505], 20, 200, timber);
  box(p, [580, 476, 705, 484], 38, 172, pane, false);
  mullionGrid(p, 580, 705, 480, 38, 172, 3, 2, dark);
  rbox(p, [545, 210, 930, 520], 212, 240, roof, 3);
  box(p, [620, 200, 870, 280], 236, 268, roof);

  rbox(p, [765, 468, 905, 525], 120, 128, cream, 2);
  box(p, [775, 514, 895, 518], 128, 152, rail, false);
}

function borrowdale(p: Group): void {
  const wall = phys({
    color: '#d9d3c8',
    map: plaster(19),
    roughness: 0.52,
    clearcoat: 0.2,
    clearcoatRoughness: 0.55,
    envMapIntensity: 0.5,
  });
  const white = phys({ color: '#f7f5f1', roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const roof = std({ color: '#4a5058', map: tiles('#434950', 18, 55), roughness: 0.64 });
  const timber = std({ color: '#a56a3d', map: planks('#945e36', 14, 44), roughness: 0.55 });
  const drive = std({ color: '#d6c8b2', map: pavers(15), roughness: 0.55 });
  drive.map!.repeat.set(3, 2.4);
  const lawn = std({ color: '#ffffff', map: grass(12), roughness: 1 });
  const water = phys({
    color: '#2f8ac8',
    roughness: 0.04,
    metalness: 0,
    transmission: 0.55,
    thickness: 3,
    transparent: true,
    opacity: 0.82,
    envMapIntensity: 1.6,
  });
  const pane = glass('#6fa0bc');
  const steel = phys({ color: '#c8ccd1', roughness: 0.22, metalness: 0.95, envMapIntensity: 1.4 });
  const dark = std({ color: '#2a241e', roughness: 0.5 });

  rbox(p, [35, 70, 965, 665], -6, 0, drive, 2, false);
  rbox(p, [40, 80, 210, 420], 0, 3, lawn, 2, false);
  for (const [x, y, h, s] of [
    [55, 100, 155, 50],
    [130, 70, 170, 55],
    [920, 90, 160, 48],
  ] as const) canopy(p, x, y, h, s);

  rbox(p, [195, 165, 765, 470], 0, 218, wall, 5);
  box(p, [392, 452, 568, 462], 14, 208, pane, false);
  mullionGrid(p, 392, 568, 457, 14, 208, 4, 3, dark);
  cyl(p, 372, 498, 14, 0, 218, white);
  cyl(p, 588, 498, 14, 0, 218, white);
  rbox(p, [345, 448, 615, 535], 218, 234, white, 3);
  box(p, [425, 456, 535, 468], 14, 30, dark);

  rbox(p, [175, 145, 785, 495], 218, 246, roof, 3);
  box(p, [275, 135, 685, 325], 246, 282, roof);
  box(p, [320, 140, 640, 250], 282, 308, roof);

  rbox(p, [65, 295, 225, 525], -22, 88, wall, 4);
  box(p, [88, 505, 140, 512], -4, 74, timber);
  box(p, [150, 505, 205, 512], -4, 74, timber);
  rbox(p, [55, 285, 235, 535], 88, 112, roof, 3);

  rbox(p, [220, 448, 365, 510], 110, 120, wall, 2);
  for (const z of [124, 134, 144]) box(p, [230, 504, 355, 506], z, z + 2, steel, false);
  rbox(p, [600, 448, 745, 510], 110, 120, wall, 2);
  for (const z of [124, 134, 144]) box(p, [610, 504, 735, 506], z, z + 2, steel, false);

  rbox(p, [780, 235, 955, 505], 0, 12, wall, 3, false);
  rbox(p, [800, 275, 935, 455], 12, 18, water, 2, false);
  box(p, [800, 195, 945, 268], 12, 14, std({ color: '#7a7e82', map: asphalt(8), roughness: 0.82 }), false);
  for (let x = 805; x <= 940; x += 16) box(p, [x, 193, x + 2, 270], 14, 58, steel, false);

  car(p, 480, 525, '#6b4a32', Math.PI / 2);
}

function turf(p: Group): void {
  const grey = phys({
    color: '#818790',
    map: concrete('#7c828b', 27),
    roughness: 0.62,
    clearcoat: 0.12,
    envMapIntensity: 0.45,
  });
  const orange = phys({
    color: '#d56f28',
    roughness: 0.4,
    metalness: 0.08,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    envMapIntensity: 0.55,
  });
  const dark = phys({ color: '#171b20', roughness: 0.3, metalness: 0.6, envMapIntensity: 1 });
  const pale = phys({ color: '#bcc2c8', map: concrete('#b7bdc3', 33), roughness: 0.58, envMapIntensity: 0.4 });
  const court = std({ color: '#d4d1ca', map: concrete('#cfccc5', 18), roughness: 0.62 });
  court.map!.repeat.set(4.2, 3.2);
  const lawn = std({ color: '#ffffff', map: grass(8), roughness: 1 });
  const pane = glass('#5f8eab');
  const green = std({ color: '#ffffff', map: leaves(19), roughness: 0.92 });
  const rock = std({ color: '#9a9590', roughness: 0.92 });

  rbox(p, [35, 95, 965, 655], -5, 0, court, 2, false);
  rbox(p, [40, 40, 960, 100], 0, 3, lawn, 2, false);
  rbox(p, [40, 78, 960, 96], 0, 58, grey, 2, false);
  for (const [x, y, h, s] of [
    [90, 55, 120, 38],
    [260, 48, 135, 42],
    [840, 55, 125, 40],
    [950, 70, 110, 34],
  ] as const) canopy(p, x, y, h, s);

  rbox(p, [90, 195, 910, 510], 0, 120, grey, 5);
  for (let x = 540; x <= 860; x += 70) {
    box(p, [x, 498, x + 50, 506], 54, 104, pane, false);
    box(p, [x - 3, 494, x, 512], 0, 120, dark);
  }
  for (const x of [150, 230, 700, 790, 870]) {
    rbox(p, [x, 518, x + 30, 548], 0, 5, rock, 2, false);
    cyl(p, x + 15, 533, 9, 5, 30, green, 2.5, 10);
  }

  rbox(p, [205, 205, 560, 470], 120, 258, orange, 5);
  box(p, [238, 456, 528, 464], 134, 245, pane, false);
  mullionGrid(p, 238, 528, 460, 134, 245, 3, 2, dark);
  rbox(p, [238, 445, 528, 472], 120, 134, dark, 2);
  rbox(p, [248, 448, 518, 468], 134, 158, green, 2, false);
  cyl(p, 320, 456, 3, 134, 225, std({ color: '#4a3a28', roughness: 0.9 }), 2, 8);
  cyl(p, 450, 456, 3, 134, 220, std({ color: '#4a3a28', roughness: 0.9 }), 2, 8);

  rbox(p, [560, 225, 895, 500], 120, 238, pale, 5);
  box(p, [590, 486, 865, 494], 140, 220, pane, false);
  mullionGrid(p, 590, 865, 490, 140, 220, 4, 2, dark);
  for (let x = 605; x <= 845; x += 48) box(p, [x, 232, x + 22, 255], 238, 252, dark, false);

  rbox(p, [90, 488, 255, 580], 104, 118, dark, 2, false);
  rbox(p, [145, 528, 168, 558], 0, 118, dark, 2);
}

function nashFurnishers(p: Group): void {
  const charcoal = phys({
    color: '#2c3035',
    map: concrete('#292d32', 39),
    roughness: 0.48,
    clearcoat: 0.2,
    envMapIntensity: 0.55,
  });
  const fin = phys({ color: '#6e747c', map: concrete('#696f77', 42), roughness: 0.58, envMapIntensity: 0.4 });
  const red = phys({
    color: '#c41e2a',
    roughness: 0.35,
    metalness: 0.22,
    emissive: '#5a0a10',
    emissiveIntensity: 0.25,
    clearcoat: 0.4,
  });
  const dark = phys({ color: '#12151a', roughness: 0.28, metalness: 0.65, envMapIntensity: 1.1 });
  const lot = std({ color: '#484c50', map: asphalt(22), roughness: 0.88 });
  lot.map!.repeat.set(3.2, 2.6);
  const lawn = std({ color: '#ffffff', map: grass(16), roughness: 1 });
  const pane = glass('#6192ae');
  const warm = phys({
    color: '#ffe2b5',
    emissive: '#ffc078',
    emissiveIntensity: 1.1,
    transparent: true,
    opacity: 0.42,
    roughness: 0.6,
  });
  const fence = phys({ color: '#101214', roughness: 0.4, metalness: 0.5 });

  rbox(p, [35, 115, 965, 645], -5, 0, lot, 2, false);
  rbox(p, [40, 600, 960, 685], 0, 3, lawn, 2, false);
  for (let x = 55; x <= 945; x += 15) box(p, [x, 588, x + 4, 596], 0, 34, fence, false);
  for (const x of [170, 300, 430]) box(p, [x, 395, x + 95, 397], 0.3, 0.7, std({ color: '#eef0f2', roughness: 0.75 }), false);

  rbox(p, [95, 165, 905, 480], 0, 228, charcoal, 5);
  rbox(p, [155, 215, 705, 435], 22, 195, warm, 3, false);

  box(p, [125, 470, 625, 478], 16, 212, pane, false);
  box(p, [112, 195, 120, 480], 16, 212, pane, false);
  for (let x = 175; x <= 585; x += 52) box(p, [x - 2.5, 466, x + 2.5, 488], 0, 228, dark);
  box(p, [125, 468, 625, 485], 110, 116, dark);

  for (let x = 640; x <= 865; x += 40) rbox(p, [x, 452, x + 16, 498], 0, 228, fin, 2);

  rbox(p, [720, 158, 905, 218], 152, 228, charcoal, 3);
  rbox(p, [745, 155, 885, 168], 178, 208, red, 2, false);
  rbox(p, [760, 155, 875, 164], 156, 170, dark, 1, false);
  rbox(p, [760, 472, 885, 535], 96, 110, dark, 2, false);

  car(p, 215, 448, '#8b1520', 0.12);
  car(p, 360, 452, '#1a1c20', -0.04);
  for (const x of [165, 305, 445, 585, 725]) palm(p, x, 555, 102 + (x % 35));
}

function nashPaints(p: Group): void {
  const dark = phys({
    color: '#282c31',
    map: concrete('#25292e', 48),
    roughness: 0.5,
    clearcoat: 0.15,
    envMapIntensity: 0.5,
  });
  const light = phys({ color: '#b6bcc2', map: concrete('#b1b7bd', 51), roughness: 0.55, envMapIntensity: 0.4 });
  const red = phys({
    color: '#d4202a',
    roughness: 0.32,
    metalness: 0.18,
    emissive: '#9a1218',
    emissiveIntensity: 0.55,
    clearcoat: 0.45,
  });
  const black = phys({ color: '#101318', roughness: 0.38, metalness: 0.5 });
  const court = std({ color: '#cac4b8', map: concrete('#c5bfb3', 24), roughness: 0.6 });
  const lawn = std({ color: '#ffffff', map: grass(20), roughness: 1 });
  const pane = glass('#8db0c6');
  const glow = phys({
    color: '#ffd8a0',
    emissive: '#ffb45a',
    emissiveIntensity: 1.8,
    transparent: true,
    opacity: 0.4,
    roughness: 0.55,
  });
  const pebble = std({ color: '#ebe7df', roughness: 0.92 });

  rbox(p, [35, 95, 965, 655], -5, 0, court, 2, false);
  rbox(p, [40, 40, 200, 655], 0, 3, lawn, 2, false);
  rbox(p, [800, 40, 960, 655], 0, 3, lawn, 2, false);

  rbox(p, [205, 185, 745, 490], 0, 218, dark, 5);
  for (const z of [50, 100, 150]) {
    box(p, [275, 480, 705, 488], z, z + 16, pane, false);
    box(p, [275, 478, 705, 490], z - 3, z, black);
  }
  rbox(p, [295, 235, 685, 425], 28, 185, glow, 3, false);
  sconce(p, 255, 495, 82);
  sconce(p, 705, 495, 82);

  // red portal
  rbox(p, [68, 205, 225, 500], 0, 238, red, 4);
  box(p, [95, 238, 198, 472], 20, 218, pane, false);
  for (let z = 42; z < 210; z += 38) box(p, [90, 232, 203, 478], z, z + 5, black, false);

  rbox(p, [745, 225, 935, 500], 0, 188, light, 4);
  rbox(p, [775, 215, 915, 245], 48, 178, red, 3);
  box(p, [800, 476, 895, 486], 58, 168, pane, false);

  rbox(p, [345, 172, 615, 208], 188, 228, black, 3);
  rbox(p, [365, 168, 595, 180], 198, 220, red, 2, false);

  rbox(p, [275, 535, 725, 598], 0, 44, black, 3);
  rbox(p, [335, 530, 665, 545], 18, 36, red, 2, false);
  rbox(p, [315, 598, 685, 645], 0, 5, pebble, 2, false);
  for (const x of [360, 500, 640]) {
    cyl(p, x, 618, 6, 0, 15, black, 6, 14);
    const orb = phys({
      color: '#d4202a',
      emissive: '#c01820',
      emissiveIntensity: 1.2,
      roughness: 0.25,
      clearcoat: 1,
    });
    p.add(place(new Mesh(new SphereGeometry(15, 32, 20), orb), x, 618, 30, false));
  }
}

function chisi(p: Group): void {
  const white = phys({
    color: '#f5f3ef',
    map: plaster(28),
    roughness: 0.48,
    clearcoat: 0.3,
    clearcoatRoughness: 0.45,
    envMapIntensity: 0.55,
  });
  const grey = phys({
    color: '#2d3238',
    map: concrete('#2a2f35', 57),
    roughness: 0.48,
    clearcoat: 0.15,
    envMapIntensity: 0.5,
  });
  const maroon = phys({
    color: '#8f1f2f',
    roughness: 0.38,
    metalness: 0.14,
    clearcoat: 0.4,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.5,
  });
  const dark = phys({ color: '#14171c', roughness: 0.3, metalness: 0.58, envMapIntensity: 1 });
  const lot = std({ color: '#484c50', map: asphalt(29), roughness: 0.88 });
  lot.map!.repeat.set(3.6, 2.8);
  const lawn = std({ color: '#ffffff', map: grass(25), roughness: 1 });
  const pane = glass('#73a0b8');
  const steel = phys({ color: '#ccd0d4', roughness: 0.2, metalness: 0.92, envMapIntensity: 1.35 });
  const green = std({ color: '#ffffff', map: leaves(22), roughness: 0.92 });

  rbox(p, [35, 135, 965, 645], -5, 0, lot, 2, false);
  rbox(p, [40, 40, 960, 140], 0, 3, lawn, 2, false);
  for (const x of [150, 310, 690, 850]) box(p, [x, 500, x + 75, 502], 0.3, 0.7, std({ color: '#eef0f2', roughness: 0.75 }), false);

  rbox(p, [70, 195, 345, 490], 0, 158, white, 5);
  box(p, [95, 476, 320, 484], 20, 142, pane, false);
  mullionGrid(p, 95, 320, 480, 20, 142, 4, 2, dark);
  rbox(p, [115, 180, 265, 230], 118, 178, maroon, 3);
  box(p, [130, 198, 250, 222], 128, 168, pane, false);

  rbox(p, [345, 170, 545, 490], 0, 248, grey, 5);
  box(p, [365, 466, 525, 476], 22, 225, pane, false);
  rbox(p, [370, 165, 520, 182], 155, 200, white, 2, false);
  rbox(p, [365, 482, 525, 548], 94, 108, dark, 2, false);
  cyl(p, 395, 532, 5.5, 0, 94, dark, 5.5, 12);
  cyl(p, 495, 532, 5.5, 0, 94, dark, 5.5, 12);

  rbox(p, [545, 205, 935, 490], 0, 150, white, 5);
  box(p, [565, 476, 915, 484], 18, 132, pane, false);
  for (let x = 705; x <= 885; x += 13) box(p, [x, 468, x + 5, 490], 18, 132, dark, false);

  rbox(p, [655, 190, 925, 470], 150, 238, maroon, 4);
  rbox(p, [680, 220, 900, 450], 160, 228, white, 3);
  box(p, [705, 442, 875, 460], 168, 218, pane, false);
  box(p, [705, 450, 875, 456], 218, 232, steel, false);
  rbox(p, [725, 428, 765, 448], 160, 178, green, 2, false);
  rbox(p, [825, 428, 865, 448], 160, 178, green, 2, false);

  for (const x of [115, 275, 595, 775]) {
    rbox(p, [x, 505, x + 52, 548], 0, 15, std({ color: '#c7c2b8', roughness: 0.75 }), 2, false);
    rbox(p, [x + 6, 510, x + 46, 542], 15, 38, green, 2, false);
  }

  car(p, 275, 418, '#a81822', 0.06);
  car(p, 450, 422, '#f2f4f6', -0.05);
}
