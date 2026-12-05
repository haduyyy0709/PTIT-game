import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createGround, type FlatRect } from "./ground";
import { MAX_STEP } from "./movement";

/**
 * First campus blockout: main gate, Sân A2, A1, A2 tower, Hội trường A2
 * and the A1–hall skybridge. Real metres, low-poly, not voxel.
 *
 * Footprints are the OSM bounding boxes after rotating so A1's long axis
 * lies on X (about 43° from east). +X is east on the site plan, +Z is south
 * toward the main gate, +Y is up.
 * Map data: © OpenStreetMap contributors, ODbL 1.0.
 *
 * P Coffee is the hall's left ground corner: two faces, corner glass, the
 * south face toward A1. The one-stop office rooms are not built, and the
 * grey kiosk that stood in front of A2 has been removed.
 * The gate is south. Sân A2 sits in front of the A2 tower. A1 is the long
 * flat-roofed bar along the road. Hội trường A2 is attached to the tower's
 * west side, grey walls the same height as the podium, with a low brown
 * hip roof. A3 is the long red-hip block north of the tower. The canteen
 * is the low block northwest, in the trees. The basketball court lies
 * east-west, south of where KTX B5 would stand. The football pitch lies
 * north-south, south of that court. Volleyball lies east-west, south of
 * the canteen and north of A2. KTX B5 itself, the student garage, and
 * blocks B9, B14 and B16 are not in this blockout.
 * The gate and the A2 exterior follow the outdoor photos: a wide sign on
 * two beige piers, red letters, a blue-green guard roof, a fence on a
 * concrete plinth; a beige tower with a green glass center, a red hip roof,
 * a PTIT pediment, and a grey podium with a flat porch roof, four columns
 * and a short pink stair. The hall entrance has split pink stairs and a
 * cyan canopy. The skybridge is an amber arched walkway. Metres for the
 * gate are still an estimate. No interiors.
 */

const G = 4.5;
const TYP = 3.6;
/** A2 floor 2 = Hội trường A2 floor 2 = A1 floor 3, about 8 m above the court. */
const F2 = G + TYP;
/** Bridge deck is 0.5 m above that floor (two 0.25 m steps at each end). */
const DECK = F2 + 0.5;
/** Grey hall mass and grey A2 podium share this height. */
const GREY = F2 + TYP;
/**
 * Floor 1 of the hall and of the A2 lobby. One storey below floor 2.
 * Both entrance stairs land here.
 */
const FLOOR1 = G;

const A1 = { x: -48, z: 34, w: 66, d: 18 };
const TOWER = { x: 40.5, z: -17.5, w: 28, d: 30 };
const HALL = { x: -5, z: -15.5, w: 45.5, d: 35 };
const COURT = { x: 28.5, z: 30, w: 42, d: 39 };

const HALL_SOUTH = HALL.z + HALL.d;
const A1_NORTH = A1.z;
const A1_SOUTH = A1.z + A1.d;
const TOWER_SOUTH = TOWER.z + TOWER.d;

/** Walkable deck, about 3.4 m clear so two people fit side by side. */
const BR = { x0: -3.2, x1: 0.2, z0: HALL_SOUTH, z1: A1_NORTH };
const STEP = 0.25;
const STEP_RUN = 0.36;

const LOBBY_STEPS = 30;
const LOBBY_RISE = F2;
const LOBBY_RUN = 9.6;

export const CAMPUS_BOUNDS = { minX: -118, maxX: 96, minZ: -78, maxZ: 116 };
export const WALK_BOUNDS = {
  minX: CAMPUS_BOUNDS.minX + 0.8,
  maxX: CAMPUS_BOUNDS.maxX - 0.8,
  minZ: CAMPUS_BOUNDS.minZ + 0.8,
  maxZ: CAMPUS_BOUNDS.maxZ - 0.8,
};
/** Just inside the gate, facing Sân A2 and the A2 porch (-Z). */
export const SPAWN = { x: 52, z: 78, facing: Math.PI };

const C = {
  a1: 0xe4e0d6,
  a1Dark: 0xcfcabf,
  a1Louver: 0x5a6168,
  a1Glass: 0x9bb8c6,
  a1Column: 0xddd6c8,
  a2: 0xf3ead8,
  a2Podium: 0x8e949b,
  a2Column: 0xd5d8dc,
  a2Roof: 0xa33d3a,
  a2Glass: 0x1c8f82,
  a2Win: 0xa9d4d2,
  gatePillar: 0xd7c4a2,
  gateSign: 0x5c6973,
  gateRed: 0xc4322a,
  guard: 0xf4f2ec,
  guardRoof: 0x2f7f86,
  fence: 0xb9bec4,
  hall: 0xc4c1ba,
  hallStone: 0xb4b2ab,
  hallDark: 0x9a9790,
  hallGlass: 0x7f9c88,
  hallPink: 0xd29184,
  canopy: 0x2a9aaf,
  stairRed: 0xd08980,
  garage: 0x2a2e32,
  passage: 0x3a4044,
  beam: 0xd5d8dc,
  deck: 0xe0cba8,
  deckEdge: 0xefe2c8,
  arch: 0x3e3934,
  copper: 0xc4926a,
  rail: 0xd8dde2,
  concrete: 0xc5c2ba,
  line: 0xf4f2eb,
  path: 0xd4c6a6,
  road: 0x6a6e6c,
  roadLine: 0xd8d2b0,
  lobby: 0xc8c2b6,
  carGlass: 0xd5e2e8,
};

interface Aabb {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}
interface Plate {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
}
interface Stair {
  /** Bottom end (height 0) and top end (height `rise`) along `along`. */
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  steps: number;
  rise: number;
  along: "x" | "z";
}

const solids: Aabb[] = [];
const plates: Plate[] = [];

const A1_STAIR: Stair = {
  x0: -15.4,
  x1: -15.4 + LOBBY_RUN,
  z0: A1_NORTH,
  z1: A1_NORTH + 3.3,
  steps: LOBBY_STEPS,
  rise: LOBBY_RISE,
  along: "x",
};
const HALL_STAIR: Stair = {
  x0: 12.2,
  x1: 12.2 - LOBBY_RUN,
  z0: HALL_SOUTH - 3.2,
  z1: HALL_SOUTH,
  steps: LOBBY_STEPS,
  rise: LOBBY_RISE,
  along: "x",
};
/** Wide split pink stair up to the hall's floor 1. Same landing height as the A2 lobby. */
const HALL_ENTRY_L: Stair = {
  x0: 14.0,
  x1: 22.8,
  z0: HALL_SOUTH + 11.2,
  z1: HALL_SOUTH + 0.4,
  steps: 18,
  rise: FLOOR1,
  along: "z",
};
const HALL_ENTRY_R: Stair = {
  x0: 25.0,
  x1: 33.8,
  z0: HALL_SOUTH + 11.2,
  z1: HALL_SOUTH + 0.4,
  steps: 18,
  rise: FLOOR1,
  along: "z",
};
/**
 * Long stair from Sân A2 up to the A2 lobby. Lands on floor 1, the same
 * height as the hall entrance. The grey roof covers the whole flight.
 * z0 is the bottom, toward the court. Each step stays under 0.3 m.
 */
const PODIUM_STAIR: Stair = {
  x0: 52.2,
  x1: 59.8,
  z0: 44.2,
  z1: 30.2,
  steps: 18,
  rise: FLOOR1,
  along: "z",
};
/** Pink stair at the southeast corner of A1, up to the glass. */
const A1_CORNER_STAIR: Stair = {
  x0: 12.4,
  x1: 17.2,
  z0: 56.6,
  z1: 52.6,
  steps: 8,
  rise: 1.2,
  along: "z",
};
/** Short stair on the east face, from the lot up to the glass door. */
const A1_EAST_STAIR: Stair = {
  x0: 22.6,
  x1: 18.55,
  z0: 40.4,
  z1: 43.6,
  steps: 6,
  rise: 0.96,
  along: "x",
};
let group: THREE.Group;
const materials = new Map<string, THREE.MeshLambertMaterial>();

function mat(color: number, opacity = 1): THREE.MeshLambertMaterial {
  const key = `${color}-${opacity}`;
  let m = materials.get(key);
  if (!m) {
    m = new THREE.MeshLambertMaterial({
      color,
      flatShading: true,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity >= 1,
      side: opacity < 1 ? THREE.DoubleSide : THREE.FrontSide,
    });
    materials.set(key, m);
  }
  return m;
}

function geo(w: number, h: number, d: number, bevel: number): THREE.BufferGeometry {
  if (bevel <= 0.001) return new THREE.BoxGeometry(Math.max(w, 0.01), Math.max(h, 0.01), Math.max(d, 0.01));
  const r = Math.min(bevel, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
  return new RoundedBoxGeometry(w, h, d, 2, Math.max(0.01, r));
}

function pane(minX: number, minY: number, minZ: number, w: number, h: number, d: number, color: number, opacity: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opacity));
  mesh.position.set(minX + w / 2, minY + h / 2, minZ + d / 2);
  group.add(mesh);
}

function box(minX: number, minY: number, minZ: number, w: number, h: number, d: number, color: number, bevel = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(geo(w, h, d, bevel), mat(color));
  mesh.position.set(minX + w / 2, minY + h / 2, minZ + d / 2);
  group.add(mesh);
  return mesh;
}

function solid(minX: number, minY: number, minZ: number, w: number, h: number, d: number) {
  solids.push({ minX, minY, minZ, maxX: minX + w, maxY: minY + h, maxZ: minZ + d });
}

function wall(minX: number, minY: number, minZ: number, w: number, h: number, d: number, color: number, bevel = 0) {
  box(minX, minY, minZ, w, h, d, color, bevel);
  solid(minX, minY, minZ, w, h, d);
}

/** Hip roof over a rectangular plan. `x,z` is the southwest-min corner of the walls. */
function addHipRoof(x: number, y: number, z: number, w: number, d: number, rise: number, color: number, overhang = 0.55) {
  const x0 = x - overhang;
  const z0 = z - overhang;
  const x1 = x + w + overhang;
  const z1 = z + d + overhang;
  const W = x1 - x0;
  const D = z1 - z0;
  const inset = Math.min(W, D) / 2;
  const yc = y + rise;
  const positions: number[] = [];
  const tri = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };
  const trap = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number,
    dx: number, dy: number, dz: number,
  ) => {
    tri(ax, ay, az, bx, by, bz, cx, cy, cz);
    tri(ax, ay, az, cx, cy, cz, dx, dy, dz);
  };
  if (W >= D) {
    const rx0 = x0 + inset;
    const rx1 = x1 - inset;
    const rz = (z0 + z1) / 2;
    trap(x0, y, z1, x1, y, z1, rx1, yc, rz, rx0, yc, rz);
    trap(x1, y, z0, x0, y, z0, rx0, yc, rz, rx1, yc, rz);
    tri(x1, y, z1, x1, y, z0, rx1, yc, rz);
    tri(x0, y, z0, x0, y, z1, rx0, yc, rz);
  } else {
    const rz0 = z0 + inset;
    const rz1 = z1 - inset;
    const rx = (x0 + x1) / 2;
    trap(x1, y, z1, x1, y, z0, rx, yc, rz0, rx, yc, rz1);
    trap(x0, y, z0, x0, y, z1, rx, yc, rz1, rx, yc, rz0);
    tri(x0, y, z1, x1, y, z1, rx, yc, rz1);
    tri(x1, y, z0, x0, y, z0, rx, yc, rz0);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  const material = mat(color).clone();
  material.side = THREE.DoubleSide;
  group.add(new THREE.Mesh(geometry, material));
}

function plate(minX: number, maxX: number, minZ: number, maxZ: number, y: number) {
  plates.push({ minX, maxX, minZ, maxZ, y });
}

function stairHeight(s: Stair, x: number, z: number): number | null {
  const along = s.along === "x" ? x : z;
  const a0 = s.along === "x" ? s.x0 : s.z0;
  const a1 = s.along === "x" ? s.x1 : s.z1;
  const span = a1 - a0;
  const t = (along - a0) / span;
  if (t < 0 || t >= 1) return null;
  const cross = s.along === "x" ? z : x;
  const c0 = s.along === "x" ? s.z0 : s.x0;
  const c1 = s.along === "x" ? s.z1 : s.x1;
  if (cross < Math.min(c0, c1) || cross > Math.max(c0, c1)) return null;
  const i = Math.min(s.steps - 1, Math.floor(t * s.steps));
  return ((i + 1) / s.steps) * s.rise;
}

function addStair(s: Stair, color: number) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(color), s.steps);
  const dummy = new THREE.Object3D();
  const span = (s.along === "x" ? s.x1 - s.x0 : s.z1 - s.z0) / s.steps;
  const cross0 = s.along === "x" ? Math.min(s.z0, s.z1) : Math.min(s.x0, s.x1);
  const cross = s.along === "x" ? Math.abs(s.z1 - s.z0) : Math.abs(s.x1 - s.x0);
  for (let i = 0; i < s.steps; i++) {
    const h = ((i + 1) / s.steps) * s.rise;
    const a = (s.along === "x" ? s.x0 : s.z0) + span * i;
    if (s.along === "x") dummy.position.set(a + span / 2, h / 2, cross0 + cross / 2);
    else dummy.position.set(cross0 + cross / 2, h / 2, a + span / 2);
    dummy.scale.set(s.along === "x" ? Math.abs(span) : cross, h, s.along === "x" ? cross : Math.abs(span));
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  group.add(mesh);
}

function bridgeY(x: number, z: number): number | null {
  if (x < BR.x0 || x > BR.x1 || z < BR.z0 || z > BR.z1) return null;
  const up0 = BR.z0;
  const down1 = BR.z1;
  if (z < up0 + STEP_RUN) return F2 + STEP;
  if (z < up0 + STEP_RUN * 2) return DECK;
  if (z >= down1 - STEP_RUN) return F2;
  if (z >= down1 - STEP_RUN * 2) return F2 + STEP;
  return DECK;
}

function addLabel(text: string, x: number, y: number, z: number, worldHeight: number, temporary = false) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const font = "700 64px system-ui, sans-serif";
  ctx.font = font;
  const padX = 28;
  const padY = 18;
  const width = Math.ceil(ctx.measureText(text).width) + padX * 2;
  const height = 64 + padY * 2;
  canvas.width = width;
  canvas.height = height;
  ctx.font = font;
  ctx.fillStyle = temporary ? "rgba(92, 58, 24, 0.82)" : "rgba(20, 24, 32, 0.72)";
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, 26);
    ctx.fill();
  } else {
    ctx.fillRect(0, 0, width, height);
  }
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(worldHeight * (width / height), worldHeight, 1);
  sprite.position.set(x, y, z);
  sprite.renderOrder = 2;
  group.add(sprite);
}

function addA1() {
  const { x, z, w, d } = A1;
  const roof = G + 4 * TYP;
  const capY = G + 2 * TYP;
  // Top two floors are one mass so the bay below can stay open.
  wall(x, capY, z, w, roof - capY, d, C.a1, 0.18);
  // Flat white roof, the long bar seen from above along Trần Phú.
  box(x - 0.4, roof, z - 0.35, w + 0.8, 0.42, d + 0.7, 0xf4f6f8);
  // Floors 2–3, split around the north lobby bay.
  const bayX0 = -16.5;
  const bayX1 = 3;
  const bayZ1 = z + 7;
  wall(x, G, z, bayX0 - x, capY - G, d, C.a1);
  wall(bayX1, G, z, x + w - bayX1, capY - G, d, C.a1);
  wall(bayX0, G, bayZ1, bayX1 - bayX0, capY - G, z + d - bayZ1, C.a1);
  // Ground floor set back 1.6 m on the long sides (recessed colonnade).
  const inset = 1.6;
  const gz0 = z + inset;
  const gz1 = z + d - inset;
  wall(x, 0, gz0, bayX0 - x, G, gz1 - gz0, C.a1Dark);
  wall(bayX1, 0, gz0, x + w - bayX1, G, gz1 - gz0, C.a1Dark);
  wall(bayX0, 0, bayZ1, bayX1 - bayX0, G, gz1 - bayZ1, C.a1Dark);

  const cols = new THREE.InstancedMesh(geo(0.5, G, 0.5, 0.06), mat(C.a1Column), 40);
  const dummy = new THREE.Object3D();
  let n = 0;
  const placeCol = (cx: number, cz: number) => {
    dummy.position.set(cx, G / 2, cz);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    cols.setMatrixAt(n++, dummy.matrix);
    solid(cx - 0.25, 0, cz - 0.25, 0.5, G, 0.5);
  };
  for (let cx = x + 1.2; cx < x + w - 0.5; cx += 5.5) {
    // Keep the lobby bay clear: the stair and the bridge leave through it.
    if (cx < bayX0 - 0.4 || cx > bayX1 + 0.4) placeCol(cx, z + 0.45);
    placeCol(cx, z + d - 0.95);
  }
  cols.count = n;
  group.add(cols);

  const floors = [G, G + TYP, G + 2 * TYP, G + 3 * TYP];
  for (const y0 of floors) {
    strip(x + 0.4, y0 + 0.7, z + d + 0.06, w - 0.8, 1.35, 0.08, C.a1Glass);
    strip(x + 0.4, y0 + TYP - 0.45, z + d + 0.1, w - 0.8, 0.32, 0.08, C.a1Louver);
    strip(x + 0.4, y0 + 0.7, z - 0.08, bayX0 - x - 0.6, 1.35, 0.08, C.a1Glass);
    strip(bayX1 + 0.4, y0 + 0.7, z - 0.08, x + w - bayX1 - 0.8, 1.35, 0.08, C.a1Glass);
  }
  strip(x - 0.06, G + 1, z + 2, 0.08, 1.2, d - 4, C.a1Glass);
  strip(x + w + 0.06, G + 1, z + 2, 0.08, 1.2, d - 4, C.a1Glass);

  // Upper lobby floor, reached by the side stair, open onto the bridge.
  const landX0 = A1_STAIR.x1;
  const landX1 = bayX1;
  const landZ1 = bayZ1;
  box(landX0, F2 - 0.28, z, landX1 - landX0, 0.28, landZ1 - z, C.lobby);
  plate(landX0, landX1, z, landZ1, F2);
  // Rail along the open north edge, with a gap where the bridge leaves.
  wall(landX0, F2, z, BR.x0 - 0.15 - landX0, 1.15, 0.28, C.rail);
  wall(BR.x1 + 0.15, F2, z, landX1 - (BR.x1 + 0.15), 1.15, 0.28, C.rail);
  addStair(A1_STAIR, C.lobby);

  addLabel("A1", x + w / 2, roof + 2.4, z + d / 2, 2.4);
  addA1BackGarden();
  addA1FrontGarden();
  addA1EastCorner();
}

/** North side of A1, the back looking outward: glass, a porch roof, lawn, a brick path, benches and trees. */
function addA1BackGarden() {
  const zN = A1.z;
  const canopyY = 3.25;
  box(-47.4, canopyY, zN - 2.35, 42.6, 0.14, 2.5, 0x4e575e);
  box(1.5, canopyY, zN - 2.35, 15.8, 0.14, 2.5, 0x4e575e);
  for (const px of [-42, -30, -18, -8, 4, 10, 15.5]) {
    box(px, 0, zN - 2.2, 0.16, canopyY, 0.16, 0x6a7278);
  }
  strip(-47, 0.35, zN - 0.06, 42, 2.55, 0.08, C.a1Glass);
  strip(1.8, 0.35, zN - 0.06, 15.2, 2.55, 0.08, C.a1Glass);

  const brick = 0xc4a882;
  box(-46.2, 0.04, 28.6, 41, 0.05, 2.4, brick);
  box(2.2, 0.04, 28.6, 14.2, 0.05, 2.4, brick);
  for (const bx of [-34, -20, 5.5, 11]) {
    box(bx, 0.42, 27.15, 1.55, 0.08, 0.42, 0x2c3136);
    box(bx + 0.08, 0.2, 27.28, 0.08, 0.24, 0.08, 0x2c3136);
    box(bx + 1.38, 0.2, 27.28, 0.08, 0.24, 0.08, 0x2c3136);
  }
  box(-22, 0.04, 25.2, 7.5, 0.05, 3.4, brick);
  box(-14, 0.04, 23.4, 6.2, 0.05, 3.2, brick);
  for (const px of [-40, -30, -16, 8, 14]) {
    box(px, 0.12, 26.15, 1.35, 0.42, 1.15, 0xc4a882);
    box(px + 0.28, 0.5, 26.4, 0.78, 0.38, 0.65, 0x2f7a3a);
  }
  addGardenTree(-9.5, 26.4, 2.6);
  addGardenTree(8.2, 26.8, 2.2);
  addGardenTree(-30, 26.2, 2.4);
  addLovePtitSign(-18.5, 23.6);
  addLabel("Thượng Uyển", -16, 4.2, 21.5, 1.3);
  addYouthParkSign(-24, 28.4, 31.2);
  addA1DoorAndSign();
}

function addGardenTree(x: number, z: number, crown: number) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 4.2, 7), mat(0x6b4a32));
  trunk.position.set(x, 2.1, z);
  const leaves = new THREE.Mesh(new THREE.SphereGeometry(crown, 7, 5), mat(0x2a7a38));
  leaves.position.set(x, 4.6, z);
  group.add(trunk, leaves);
  solid(x - 0.4, 0, z - 0.4, 0.8, 3.2, 0.8);
}

/** Red I, heart, PTIT and a yellow star in the lawn. Simple shapes, not a copied logo. Faces north, into the garden. */
function addLovePtitSign(x: number, z: number) {
  const red = 0xd3262a;
  const g = new THREE.Group();
  const slab = (lx: number, ly: number, w: number, h: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.28), mat(red));
    mesh.position.set(lx, ly, 0);
    g.add(mesh);
  };
  slab(0, 1.15, 0.36, 1.55);
  const heart = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.2, 0.26), heartMaterial());
  heart.position.set(1.05, 1.2, 0);
  g.add(heart);
  slab(2.15, 1.15, 0.26, 1.55);
  slab(2.4, 1.75, 0.5, 0.22);
  slab(2.4, 1.15, 0.4, 0.2);
  slab(2.7, 1.42, 0.18, 0.66);
  slab(3.2, 1.8, 0.82, 0.22);
  slab(3.2, 1.05, 0.24, 1.3);
  slab(3.85, 1.15, 0.28, 1.55);
  slab(4.6, 1.8, 0.82, 0.22);
  slab(4.6, 1.05, 0.24, 1.3);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), mat(0xf2c14e));
  star.position.set(4.85, 2.25, 0.04);
  g.add(star);
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.2, 0.8), mat(0xe6e1d6));
  base.position.set(2.4, 0.22, 0);
  g.add(base);
  g.position.set(x, 0, z);
  g.rotation.y = Math.PI;
  group.add(g);
  solid(x - 5.6, 0, z - 0.35, 5.9, 2.2, 0.7);
}

/** Wood board over the brick path. Simple lettering, not a copied logo. */
function addYouthParkSign(x: number, z0: number, z1: number) {
  const post = 0x8a6844;
  const board = 0xd7c4a2;
  box(x, 0, z0, 0.16, 2.55, 0.16, post);
  box(x, 0, z1, 0.16, 2.55, 0.16, post);
  solid(x, 0, z0, 0.16, 2.2, 0.16);
  solid(x, 0, z1, 0.16, 2.2, 0.16);
  box(x - 1.85, 2.15, z0 - 0.08, 3.7, 0.85, z1 - z0 + 0.32, board);
  const midZ = (z0 + z1) / 2;
  const line1 = textPlane("CÔNG TRÌNH THANH NIÊN", "#3a2a1c", 2.55, 0.32, 52);
  const line2 = textPlane("Không gian xanh PTIT", "#3a2a1c", 2.45, 0.28, 48);
  line1.position.set(x - 1.9, 2.52, midZ);
  line2.position.set(x - 1.9, 2.22, midZ);
  line1.rotation.y = -Math.PI / 2;
  line2.rotation.y = -Math.PI / 2;
  group.add(line1, line2);
}

/** East end of A1: glass door, columns and a short stair over a concrete lot. */
function addA1DoorAndSign() {
  const faceX = A1.x + A1.w;
  const doorZ = 40.2;
  const doorY = A1_EAST_STAIR.rise;
  pane(faceX + 0.05, doorY, doorZ, 0.06, 2.5, 3.6, 0x9bb8c6, 0.78);
  plate(faceX + 0.1, A1_EAST_STAIR.x1, doorZ - 0.1, doorZ + 3.7, doorY);
  addStair(A1_EAST_STAIR, 0xd08a78);
  for (const cz of [doorZ - 0.15, doorZ + 3.75]) {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 3.5, 10), mat(C.a1Column));
    column.position.set(faceX + 1.15, doorY + 1.75, cz);
    group.add(column);
    solid(faceX + 0.85, doorY, cz - 0.32, 0.64, 3.5, 0.64);
  }
  box(faceX + 0.3, 0.03, 36.5, 14, 0.05, 16, C.concrete);
}

/** South face of A1, the garden seen from the gate: curved path, beds, white trunks, a blue sign. */
function addA1FrontGarden() {
  const zS = A1_SOUTH;
  box(-8.2, 5.15, zS + 0.08, 5.4, 0.85, 0.1, 0x1d4e89);
  const sign = textPlane("A1", "#f4f1ea", 2.6, 0.5);
  sign.position.set(-5.5, 5.55, zS + 0.22);
  group.add(sign);
  pane(12.6, A1_CORNER_STAIR.rise, zS + 0.08, 4.4, 2.6, 0.07, 0x9bb8c6, 0.78);
  plate(12.2, 17.4, zS + 0.05, A1_CORNER_STAIR.z1, A1_CORNER_STAIR.rise);
  addStair(A1_CORNER_STAIR, 0xd08a78);
  box(12.2, A1_CORNER_STAIR.rise + 2.55, zS + 0.2, 5.2, 0.1, 2.4, 0x8fd4ea);

  const path = 0xcfc6b4;
  const slabs: Array<[number, number, number, number]> = [
    [6, 74, 4.2, 7],
    [2, 68, 5, 7],
    [-3, 62, 5.2, 7],
    [-8, 57, 5, 6],
  ];
  for (const [px, pz, pw, pd] of slabs) box(px, 0.03, pz, pw, 0.04, pd, path);
  const beds: Array<[number, number, number]> = [
    [-22, 64, 0xd3262a],
    [-14, 70, 0xf2c14e],
    [0, 72, 0xd3262a],
    [-28, 58, 0xf2c14e],
  ];
  for (const [bx, bz, color] of beds) {
    box(bx, 0.04, bz, 4.2, 0.12, 2.4, 0x2f7a3a);
    box(bx + 0.6, 0.16, bz + 0.5, 0.7, 0.22, 0.7, color);
    box(bx + 2.4, 0.16, bz + 1.1, 0.6, 0.2, 0.6, color);
  }
  for (const [tx, tz] of [
    [-32, 66],
    [-18, 74],
    [-6, 66],
    [4, 70],
  ] as const) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 4.4, 8), mat(0xf4f1ea));
    trunk.position.set(tx, 2.2, tz);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.7, 6, 5), mat(0x2f7a3a));
    crown.position.set(tx, 5.2, tz);
    group.add(trunk, crown);
    solid(tx - 0.28, 0, tz - 0.28, 0.56, 3.4, 0.56);
  }
}

/** East end of A1: louvers, red A1 letters, a green strip, a small grey annex. */
function addA1EastCorner() {
  const faceX = A1.x + A1.w;
  for (let i = 0; i < 8; i++) {
    box(faceX + 0.04, 9.1 + i * 0.42, A1.z + 0.6, 0.1, 0.14, 15.5, 0xd8dce0);
  }
  const letters = textPlane("A1", "#d3262a", 3.4, 1.45);
  letters.rotation.y = Math.PI / 2;
  letters.position.set(faceX + 0.16, 13.6, A1.z + 7.2);
  group.add(letters);
  box(faceX - 0.2, 4.4, A1_SOUTH - 1.35, 0.45, 7.4, 1.2, 0x2e9b4a);
  wall(faceX + 0.15, 0, 45.8, 6.8, 6.6, 6.4, C.a2Podium);
  pane(faceX + 0.4, 1.15, 52.25, 4.6, 1.55, 0.08, 0x1c8f82, 0.78);
}

function heartMaterial(): THREE.Material {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const material = new THREE.MeshLambertMaterial({ color: 0xd3262a, transparent: true });
  if (!ctx) return material;
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = "#d3262a";
  ctx.beginPath();
  ctx.moveTo(128, 220);
  ctx.bezierCurveTo(8, 140, 28, 36, 128, 88);
  ctx.bezierCurveTo(228, 36, 248, 140, 128, 220);
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  material.map = texture;
  return material;
}

function textPlane(text: string, color: string, w: number, h: number, fontPx = 118): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  const material = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  if (!ctx) return mesh;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color;
  ctx.font = `700 ${fontPx}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  material.map = texture;
  return mesh;
}

function addTower() {
  const { x, z, w, d } = TOWER;
  const roofY = G + 10 * TYP;
  const podH = GREY;
  const podEast = 2.4;
  // Grey base, same height as the hall. South of the hall the mass continues
  // as the lobby wall; the roof overhang past that wall covers the grand stair.
  const podX = x - 0.15;
  const podZ = z - 0.15;
  const podW = w + 0.15 + podEast;
  const lobbyZ = 28;
  const lobbyX = 46;
  wall(podX, 0, podZ, podW, podH, HALL_SOUTH - podZ, C.a2Podium, 0.06);
  wall(lobbyX, 0, HALL_SOUTH, podX + podW - lobbyX, podH, lobbyZ - HALL_SOUTH, C.a2Podium, 0.06);
  wall(x + 0.4, podH, z + 0.4, w - 0.8, roofY - podH, d - 0.8, C.a2, 0.1);
  // Hip stops short of the south pediment so the PTIT gable stays in front.
  addHipRoof(x, roofY, z, w, d - 2.8, 7, C.a2Roof, 0.85);

  const south = z + d - 0.22;
  const glassW = 7.4;
  const gx = x + (w - glassW) / 2;
  box(gx, podH + 0.35, south, glassW, roofY - podH - 1.7, 0.14, C.a2Glass);
  const bands = Math.max(1, Math.floor((roofY - podH - 2.2) / 3.45));
  for (let i = 0; i < bands; i++) {
    const y0 = podH + 0.15 + i * 3.45;
    box(gx - 0.08, y0, south + 0.08, glassW + 0.16, 0.1, 0.06, C.a2);
    box(gx - 0.08, y0 + 1.7, south + 0.08, glassW + 0.16, 0.1, 0.06, C.a2);
  }
  for (let i = 1; i < 4; i++) {
    box(gx + (glassW / 4) * i - 0.04, podH + 0.35, south + 0.08, 0.08, roofY - podH - 1.7, 0.06, C.a2);
  }

  const wins: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();
  const punch = (px: number, py: number, pz: number, pw: number, ph: number, pd: number) => {
    dummy.position.set(px + pw / 2, py + ph / 2, pz + pd / 2);
    dummy.scale.set(pw, ph, pd);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    wins.push(dummy.matrix.clone());
  };
  for (let i = 0; i < bands; i++) {
    const y0 = podH + 0.7 + i * 3.45;
    for (let k = 0; k < 3; k++) {
      punch(x + 1.15 + k * 2.55, y0, south, 1.7, 1.45, 0.1);
      punch(gx + glassW + 0.7 + k * 2.55, y0, south, 1.7, 1.45, 0.1);
    }
    for (let k = 0; k < 4; k++) {
      const zz = z + 2.2 + k * 6.2;
      punch(x + w - 0.36, y0, zz, 0.1, 1.45, 2.4);
      punch(x + 0.32, y0, zz, 0.1, 1.45, 2.4);
    }
  }
  const glass = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(C.a2Win), wins.length);
  for (let i = 0; i < wins.length; i++) glass.setMatrixAt(i, wins[i]);
  group.add(glass);

  // Pediment on the south roof, with a plain PTIT mark (not a copied logo file).
  const pedX = x + w / 2 - 6.5;
  box(pedX, roofY - 0.05, z + d - 1.35, 13, 2.5, 1.15, C.a2, 0.06);
  box(pedX + 2.2, roofY + 2.35, z + d - 1.2, 8.6, 1.15, 0.95, C.a2, 0.05);
  const mark = textPlane("PTIT", "#d3262a", 5.4, 1.35);
  mark.position.set(x + w / 2, roofY + 1.15, z + d + 0.02);
  group.add(mark);
  // North face of the tower, toward A3. Plain letters, not a logo file.
  const northMark = textPlane("PTIT", "#d3262a", 4.4, 1.05);
  northMark.rotation.y = Math.PI;
  northMark.position.set(x + w / 2, podH + 2.6, z + 0.18);
  group.add(northMark);
  for (let row = 0; row < 4; row++) {
    const y0 = podH + 1.4 + row * 3.5;
    for (let col = 0; col < 4; col++) {
      box(x + 3.2 + col * 5.4, y0, z + 0.2, 2.4, 1.45, 0.1, C.a2Win);
    }
  }

  // Flat grey roof. It covers the porch and the long stair up to floor 1.
  const roofZ = lobbyZ - 0.15;
  const roofD = PODIUM_STAIR.z0 + 0.3 - roofZ;
  box(lobbyX, podH - 0.48, roofZ, podX + podW - lobbyX, 0.5, roofD, C.a2Podium);
  const lobbyY = PODIUM_STAIR.rise;
  plate(49.4, 63.0, lobbyZ + 0.12, PODIUM_STAIR.z1, lobbyY);
  box(49.4, lobbyY - 0.18, lobbyZ + 0.12, 13.6, 0.18, PODIUM_STAIR.z1 - lobbyZ - 0.12, C.a2Podium);
  const colH = podH - 0.48 - lobbyY;
  for (const cx of [53.2, 58.8]) {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, colH, 14), mat(C.a2Column));
    column.position.set(cx, lobbyY + colH / 2, lobbyZ + 1.35);
    group.add(column);
    solid(cx - 0.7, lobbyY, lobbyZ + 0.7, 1.4, colH, 1.3);
  }
  box(52.6, lobbyY + 0.12, lobbyZ + 0.02, 6.8, 2.7, 0.14, 0x1c3034);
  pane(52.9, lobbyY + 0.22, lobbyZ + 0.1, 2.9, 2.45, 0.05, 0x2f6f6c, 0.82);
  pane(56.1, lobbyY + 0.22, lobbyZ + 0.1, 2.9, 2.45, 0.05, 0x2f6f6c, 0.82);
  box(55.85, lobbyY + 0.18, lobbyZ + 0.14, 0.08, 2.55, 0.05, 0xd7dbdf);
  for (const y of [1.05, 6.15]) {
    for (let col = 0; col < 3; col++) {
      box(46.4 + col * 1.7, y, lobbyZ + 0.08, 1.15, 1.35, 0.08, C.a2Win);
      box(64.6 + col * 1.7, y, lobbyZ + 0.08, 1.15, 1.35, 0.08, C.a2Win);
    }
  }
  const a2mark = textPlane("A2", "#e06a1a", 2.2, 1.05);
  a2mark.position.set(47.6, 8.3, lobbyZ + 0.22);
  group.add(a2mark);
  for (let i = 0; i < 2; i++) {
    box(x + w + podEast - 0.08, 1.8 + i * 2.4, z + d + 1.2, 0.08, 1.2, 1.6, C.a2Win);
  }
  addStair(PODIUM_STAIR, 0xd08a78);

  addLabel("A2", x + w / 2, roofY + 8.6, z + d / 2, 2.6);
}

function addHall() {
  const { x, z, w, d } = HALL;
  const roofY = GREY;
  const bayX0 = -3.2;
  const bayX1 = 14;
  const bayZ0 = HALL_SOUTH - 6.4;
  // Grey mass matches the A2 podium. The join stays solid. The protruding
  // one-stop kiosk in front of this face was removed.
  const wingX1 = 34;
  const joinX = 46;
  const joinZ = 28;
  wall(x, 0, z, w, roofY, bayZ0 - z, C.a2Podium);
  wall(x, 0, bayZ0, bayX0 - x, roofY, HALL_SOUTH - bayZ0, C.a2Podium);
  wall(bayX1, 0, bayZ0, wingX1 - bayX1, roofY, HALL_SOUTH - bayZ0, C.a2Podium);
  const run = joinX - wingX1;
  const drop = joinZ - HALL_SOUTH;
  for (let i = 0; i < 6; i++) {
    const xa = wingX1 + (run * i) / 6;
    const zSouth = HALL_SOUTH + ((xa - wingX1) / run) * drop;
    wall(xa, 0, bayZ0, run / 6 + 0.08, roofY, Math.max(0.3, zSouth - bayZ0), C.a2Podium);
  }
  // Low weathered hip, under the tower's red hip. Grey walls stay at GREY.
  addHipRoof(x, roofY, z, w, d, 5, 0xb4623c, 0.45);

  // Upper lobby floor west of the stair, level with floor 2, open to the bridge.
  // The slab stops at the top of the stair so the stair is the way down.
  const hallDeckX0 = -2.95;
  box(hallDeckX0, F2 - 0.28, bayZ0, HALL_STAIR.x1 - hallDeckX0, 0.28, HALL_SOUTH - bayZ0, C.lobby);
  plate(hallDeckX0, HALL_STAIR.x1, bayZ0, HALL_SOUTH, F2);
  wall(hallDeckX0, F2, bayZ0, HALL_STAIR.x1 - hallDeckX0, 1.15, 0.28, C.rail);
  addStair(HALL_STAIR, C.lobby);

  strip(x + 1, G + 0.7, HALL_SOUTH + 0.08, 12, 1.7, 0.08, C.hallGlass);
  strip(x + 1, F2 + 0.55, HALL_SOUTH + 0.08, bayX0 - x - 0.5, 1.5, 0.08, C.hallGlass);
  strip(bayX1 + 0.4, F2 + 0.55, HALL_SOUTH + 0.08, wingX1 - bayX1 - 0.8, 1.5, 0.08, C.hallGlass);

  // Passages to the tower on both upper floors (visual; the buildings stay solid).
  box(30.2, G + 0.45, HALL_SOUTH + 0.05, 3.2, 2.3, 0.1, C.passage);
  box(30.2, F2 + 0.4, HALL_SOUTH + 0.05, 3.2, 2.2, 0.1, C.passage);

  // Garage door on the north face.
  box(x + w * 0.35, 0.12, z - 0.12, 9, 3.3, 0.14, C.garage);

  // Grey stone around the lobby, then the wide split pink stair, glass and cyan truss.
  box(13.6, 0, HALL_SOUTH - 0.08, 20.6, 8.6, 0.22, C.hallStone);
  addStair(HALL_ENTRY_L, C.hallPink);
  addStair(HALL_ENTRY_R, C.hallPink);
  const entryZ0 = Math.min(HALL_ENTRY_L.z0, HALL_ENTRY_L.z1);
  const entryZ1 = Math.max(HALL_ENTRY_L.z0, HALL_ENTRY_L.z1);
  wall(HALL_ENTRY_L.x0 - 0.28, 0, entryZ0, 0.28, FLOOR1 + 0.7, entryZ1 - entryZ0, C.hallPink);
  wall(HALL_ENTRY_R.x1, 0, entryZ0, 0.28, FLOOR1 + 0.7, entryZ1 - entryZ0, C.hallPink);
  const sill = HALL_ENTRY_L.rise;
  const doorX = 14.2;
  const doorW = 19.2;
  const glassH = 3.7;
  pane(doorX, sill, HALL_SOUTH + 0.12, doorW, glassH, 0.07, 0x9ed4d8, 0.78);
  for (let i = 0; i <= 6; i++) {
    box(doorX + (doorW / 6) * i - 0.04, sill, HALL_SOUTH + 0.16, 0.08, glassH, 0.05, 0xd5d8dc);
  }
  box(doorX, sill + glassH * 0.45, HALL_SOUTH + 0.16, doorW, 0.07, 0.05, 0xd5d8dc);
  const canopyY = sill + glassH - 0.15;
  const canopyD = 6.4;
  box(doorX - 0.45, canopyY, HALL_SOUTH + 0.15, doorW + 0.9, 0.1, canopyD, C.canopy);
  for (let i = 0; i <= 5; i++) {
    box(doorX - 0.45, canopyY - 0.28, HALL_SOUTH + 0.2 + (canopyD * i) / 5, doorW + 0.9, 0.07, 0.07, 0x1c7f90);
  }
  for (let i = 0; i <= 6; i++) {
    box(doorX + (doorW * i) / 6, canopyY - 0.28, HALL_SOUTH + 0.15, 0.07, 0.07, canopyD, 0x1c7f90);
  }
  pane(doorX, canopyY - 0.02, HALL_SOUTH + 0.35, doorW, 0.04, canopyD - 0.5, 0x8fd8e6, 0.45);

  // Dark roller shutter on the left of the split stair, clear of P Coffee.
  box(10.6, 0.15, HALL_SOUTH + 5.2, 2.8, 2.5, 0.12, 0x2a2e32);
  for (let i = 0; i < 6; i++) box(10.7, 0.32 + i * 0.36, HALL_SOUTH + 5.28, 2.6, 0.05, 0.04, 0x141618);

  addLabel("Hội trường A2", x + 8, roofY + 2.6, z + d * 0.45, 2.2);
}

function addBridge() {
  const xBeam0 = BR.x0 - 0.45;
  // Deck and the two 25 cm steps at each building. The first tread up is a
  // step; from there the deck itself is the 8.6 m walk surface.
  const bridgeFloor = 0xf4efe6;
  box(BR.x0, DECK - 0.3, BR.z0 + STEP_RUN, BR.x1 - BR.x0, 0.3, BR.z1 - BR.z0 - STEP_RUN * 3, bridgeFloor);
  box(BR.x0, F2 + STEP - 0.22, BR.z0, BR.x1 - BR.x0, 0.22, STEP_RUN, bridgeFloor);
  box(BR.x0, F2 - 0.16, BR.z1 - STEP_RUN, BR.x1 - BR.x0, 0.16, STEP_RUN, bridgeFloor);
  box(BR.x0, F2 + STEP - 0.22, BR.z1 - STEP_RUN * 2, BR.x1 - BR.x0, 0.22, STEP_RUN, bridgeFloor);
  // Side beams.
  box(xBeam0, DECK - 0.95, BR.z0, 0.42, 0.95, BR.z1 - BR.z0, C.beam);
  box(BR.x1 + 0.03, DECK - 0.95, BR.z0, 0.42, 0.95, BR.z1 - BR.z0, C.beam);
  // Glass rails. A low curb stays solid so the walk does not leave the deck.
  const railTop = 1.15;
  const spanZ = BR.z1 - BR.z0;
  wall(xBeam0, DECK, BR.z0, 0.16, 0.42, spanZ, C.rail);
  wall(BR.x1 + 0.16, DECK, BR.z0, 0.16, 0.42, spanZ, C.rail);
  pane(xBeam0 + 0.16, DECK + 0.18, BR.z0, 0.05, railTop - 0.18, spanZ, 0xd7f0ec, 0.32);
  pane(BR.x1 + 0.08, DECK + 0.18, BR.z0, 0.05, railTop - 0.18, spanZ, 0xd7f0ec, 0.32);
  box(xBeam0 + 0.1, DECK + railTop, BR.z0, 0.07, 0.07, spanZ, 0x9aa0a4);
  box(BR.x1 + 0.12, DECK + railTop, BR.z0, 0.07, 0.07, spanZ, 0x9aa0a4);

  // Amber barrel. Crown is about 3.4 m above the deck, clear of a 1.7 m head.
  const amber = mat(0xe09740, 0.55);
  const ribMat = mat(0x8e9498);
  const span = BR.z1 - STEP_RUN * 2 - (BR.z0 + STEP_RUN * 2);
  const zShell = BR.z0 + STEP_RUN * 2;
  const midX = (BR.x0 + BR.x1) / 2;
  const zMid = zShell + span / 2;
  const radius = 2.25;
  const lift = 1.2;
  const bands: number[] = [];
  for (let a = -0.76; a <= 0.761; a += 0.19) bands.push(a);
  for (const angle of bands) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.055, span), amber);
    panel.position.set(midX + Math.sin(angle) * radius, DECK + lift + Math.cos(angle) * radius, zMid);
    panel.rotation.z = angle;
    group.add(panel);
  }
  const halfW = (BR.x1 - BR.x0) / 2;
  for (let z = zShell + 0.4; z < zShell + span; z += 1.45) {
    const rib = new THREE.Group();
    for (const angle of bands) {
      const piece = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.05), ribMat);
      piece.position.set(midX + Math.sin(angle) * radius, DECK + lift + Math.cos(angle) * radius, z);
      piece.rotation.z = angle;
      rib.add(piece);
    }
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.4, 0.07), ribMat);
      post.position.set(midX + side * (halfW - 0.12), DECK + 1.75, z);
      rib.add(post);
    }
    group.add(rib);
  }

}

function addCoffee() {
  // Left foot of the hall, still part of the building. Two faces and corner
  // glass. The south face looks toward A1. No copied emblem, no interior.
  const x0 = 4.4;
  const z0 = HALL_SOUTH;
  const w = 8.2;
  const d = 3.4;
  const h = 3.7;
  const wood = 0x3d2c22;
  const slat = 0x2a2018;
  wall(x0, 0, z0, 0.22, h, d, wood);
  wall(x0, 0, z0 + d - 0.22, w, h, 0.22, wood);
  for (let x = x0 + 0.35; x < x0 + w - 0.4; x += 0.32) {
    box(x, 0.2, z0 + d, 0.06, h - 0.55, 0.08, slat);
  }
  for (let z = z0 + 0.3; z < z0 + d - 0.4; z += 0.32) {
    box(x0 - 0.08, 0.2, z, 0.08, h - 0.55, 0.06, slat);
  }
  pane(x0 + 0.45, 0.15, z0 + d + 0.06, 3.4, 2.55, 0.05, 0x163238, 0.82);
  pane(x0 - 0.06, 0.15, z0 + 0.35, 0.05, 2.55, 2.2, 0x163238, 0.82);
  box(x0 + 0.4, 0.12, z0 + d + 0.1, 0.07, 2.6, 0.05, 0xd7dbdf);
  box(x0 + 3.8, 0.12, z0 + d + 0.1, 0.07, 2.6, 0.05, 0xd7dbdf);
  const sign = textPlane("P.COFFEE", "#f4f1ea", 3.2, 0.55);
  sign.position.set(x0 + 5.4, 3.15, z0 + d + 0.16);
  group.add(sign);
  box(x0 + 1.1, 0, z0 + d + 0.7, 0.7, 0.55, 0.55, 0x2c6b3c);
  box(x0 - 1.1, 0, z0 + 1.2, 0.55, 0.6, 0.55, 0x2c6b3c);
  addLabel("P Coffee", x0 + w / 2, 5.1, z0 + d + 0.8, 1.15);
}

function addFence(x0: number, x1: number, z: number) {
  const height = 1.9;
  const run = x1 - x0;
  if (run < 0.5) return;
  box(x0, 0, z - 0.2, run, 0.42, 0.55, C.concrete);
  wall(x0, 0.42, z, run, height - 0.42, 0.12, C.fence);
  const count = Math.max(2, Math.floor(run / 2.3));
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(C.gatePillar), count);
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(C.fence), Math.floor(run / 0.22));
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const px = x0 + (run * i) / (count - 1);
    dummy.position.set(px, (height + 0.35) / 2, z + 0.06);
    dummy.scale.set(0.32, height + 0.35, 0.32);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    posts.setMatrixAt(i, dummy.matrix);
  }
  const barCount = Math.floor(run / 0.22);
  for (let i = 0; i < barCount; i++) {
    dummy.position.set(x0 + 0.12 + i * 0.22, height * 0.48, z + 0.16);
    dummy.scale.set(0.05, height * 0.82, 0.05);
    dummy.updateMatrix();
    bars.setMatrixAt(i, dummy.matrix);
  }
  group.add(posts);
  group.add(bars);
}

function addGate() {
  // Wide sign on two beige piers. Looking in from the street (-Z), the guard
  // house is on the left and the fence runs off to the right. Opening stays
  // 12 m — the photos have no measurement.
  const cx = SPAWN.x;
  const gz = 85.5;
  const pierW = 1.35;
  const open = 12;
  const left = cx - open / 2 - pierW;
  const pierH = 4.85;
  wall(left, 0, gz - 0.7, pierW, pierH, 1.45, C.gatePillar, 0.06);
  wall(cx + open / 2, 0, gz - 0.7, pierW, pierH, 1.45, C.gatePillar, 0.06);

  const spanX = left - 0.25;
  const spanW = open + pierW * 2 + 0.5;
  box(spanX, pierH - 0.15, gz - 0.85, spanW, 2.15, 1.7, C.gateSign, 0.05);
  box(spanX + 0.35, pierH + 0.15, gz - 0.95, spanW - 0.7, 0.38, 0.12, C.gateRed);
  box(left + pierW + 0.35, pierH - 0.85, gz - 0.7, open - 0.7, 0.55, 1.35, C.gateRed, 0.04);
  const word = textPlane("PTIT", "#c4322a", 6.2, 1.05);
  word.position.set(cx, pierH + 0.85, gz + 0.95);
  group.add(word);
  const flags = [0xf2c14e, 0xd3262a, 0x2a6fdb, 0x2e9b4a, 0xf4f1ea];
  for (let i = 0; i < flags.length; i++) {
    const fx = spanX + 1.1 + i * 2.2;
    box(fx, pierH + 2.05, gz - 0.15, 0.06, 1.15, 0.06, 0x6a6e72);
    box(fx + 0.06, pierH + 2.45, gz - 0.12, 0.85, 0.48, 0.04, flags[i]);
  }
  for (const [lx, lz] of [
    [left - 1.2, gz + 2.4],
    [cx + open / 2 + 4.2, gz + 2.6],
  ] as const) {
    box(lx, 0, lz, 0.12, 4.4, 0.12, 0x3a3e42);
    box(lx - 0.4, 4.25, lz - 0.2, 0.95, 0.14, 0.5, 0x2a2c2e);
  }

  // Guard house, left of the left pier when facing into the campus.
  const hx = left - 2.5 - 4.5;
  const hz = gz - 0.9;
  wall(hx, 0, hz, 4.5, 2.65, 3.5, C.guard, 0.05);
  box(hx - 0.05, 1.15, hz + 0.85, 0.08, 0.85, 1.25, C.a2Win);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.25, 4), mat(C.guardRoof));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(hx + 2.25, 2.65 + 0.6, hz + 1.75);
  group.add(roof);
  wall(hx - 5.4, 0, gz - 0.05, 5.2, 1.65, 0.28, C.gatePillar);

  addFence(cx + open / 2 + pierW + 0.3, cx + open / 2 + pierW + 18, gz + 0.15);
  addLabel("Cổng chính", cx, pierH + 3.4, gz - 2.2, 1.8);
}

function addCourt() {
  const x0 = COURT.x + 0.35;
  const x1 = COURT.x + COURT.w - 0.35;
  const z0 = COURT.z + 0.35;
  const z1 = COURT.z + COURT.d - 0.35;
  const lines: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();
  const alongZ = (x: number) => {
    dummy.position.set(x, 0.045, (z0 + z1) / 2);
    dummy.scale.set(0.08, 0.025, z1 - z0);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    lines.push(dummy.matrix.clone());
  };
  const alongX = (z: number) => {
    dummy.position.set((x0 + x1) / 2, 0.045, z);
    dummy.scale.set(x1 - x0, 0.025, 0.08);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    lines.push(dummy.matrix.clone());
  };
  for (let x = x0; x <= x1 + 0.01; x += 2.6) alongZ(x);
  for (let z = z0; z <= z1 + 0.01; z += 5.2) alongX(z);
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(C.line), lines.length);
  lines.forEach((m, i) => mesh.setMatrixAt(i, m));
  group.add(mesh);

  addLabel("Sân A2", COURT.x + COURT.w / 2, 4.2, COURT.z + 12, 1.8);
}

function strip(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
  if (w <= 0.05 || h <= 0 || d <= 0) return;
  box(x, y, z, w, h, d, color);
}

/**
 * Highest walk surface at this point that the avatar can step onto from
 * `feetY`, and whether a solid blocks the body there.
 */
export function sampleCampus(x: number, z: number, feetY: number): { floor: number; blocked: boolean } {
  let floor = 0;
  const consider = (y: number | null) => {
    if (y === null || y > feetY + MAX_STEP || y < floor) return;
    floor = y;
  };
  for (const p of plates) {
    if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) consider(p.y);
  }
  consider(bridgeY(x, z));
  consider(stairHeight(A1_STAIR, x, z));
  consider(stairHeight(HALL_STAIR, x, z));
  consider(stairHeight(HALL_ENTRY_L, x, z));
  consider(stairHeight(HALL_ENTRY_R, x, z));
  consider(stairHeight(PODIUM_STAIR, x, z));
  consider(stairHeight(A1_CORNER_STAIR, x, z));
  consider(stairHeight(A1_EAST_STAIR, x, z));
  const body0 = feetY + 0.25;
  const body1 = feetY + 1.55;
  const radius = 0.22;
  let blocked = false;
  for (const s of solids) {
    if (x < s.minX - radius || x > s.maxX + radius || z < s.minZ - radius || z > s.maxZ + radius) continue;
    if (body1 > s.minY && body0 < s.maxY && s.maxY > feetY + MAX_STEP) {
      blocked = true;
      break;
    }
  }
  return { floor, blocked };
}

/** Builds the blockout and registers walk surfaces / solids used by {@link sampleCampus}. */
export function createCampus(): THREE.Group {
  group = new THREE.Group();
  group.name = "campus";
  solids.length = 0;
  plates.length = 0;

  const flat: FlatRect[] = [];
  const pavements: FlatRect[] = [];
  const remember = (minX: number, minZ: number, w: number, d: number) => {
    const rect = { minX, maxX: minX + w, minZ, maxZ: minZ + d };
    flat.push(rect);
    pavements.push(rect);
  };
  // Approach from the gate onto Sân A2, forecourt under the bridge, A1's south pavement, a strip of Trần Phú.
  remember(44, 69, 16, 24);
  remember(A1.x, A1_SOUTH, A1.w, 7);
  remember(-10, HALL_SOUTH, 38.5, 30 - HALL_SOUTH);
  remember(-10, 30, 38.5, A1_NORTH - 30);
  remember(COURT.x, COURT.z, COURT.w, COURT.d);
  remember(CAMPUS_BOUNDS.minX, 94, CAMPUS_BOUNDS.maxX - CAMPUS_BOUNDS.minX, CAMPUS_BOUNDS.maxZ - 94);
  flat.push({ minX: -86, maxX: -56, minZ: -20, maxZ: 32 });
  flat.push({ minX: -36, maxX: -10, minZ: -37, maxZ: -20 });

  group.add(createGround(CAMPUS_BOUNDS, flat));
  for (const rect of pavements) {
    const color = rect.minZ >= 94 ? C.road : rect.minX === COURT.x && rect.minZ === COURT.z ? C.concrete : C.path;
    box(rect.minX, -0.02, rect.minZ, rect.maxX - rect.minX, 0.04, rect.maxZ - rect.minZ, color);
    plate(rect.minX, rect.maxX, rect.minZ, rect.maxZ, 0.02);
  }
  for (let x = -8; x < 64; x += 4.5) box(x, 0.03, 105.2, 2.2, 0.02, 0.16, C.roadLine);

  addCourt();
  addA1();
  addTower();
  addHall();
  addBridge();
  addCoffee();
  addGate();
  addHallA1();
  addWestCourts();
  addA3();
  return group;
}

/**
 * Hội trường A1, west of Hội trường A2 and north of A1.
 * The Open Day map and the campus sign agree on the side, not the metres.
 */
function addHallA1() {
  const x = -50;
  const z = 4;
  const w = 36;
  const d = 16;
  const h = 8.4;
  wall(x, 0, z, w, h, d, 0xd5d0c6, 0.08);
  box(x - 0.1, h, z - 0.1, w + 0.2, 0.28, d + 0.2, 0xc8c2b6);
  addLabel("HT A1", x + w / 2, h + 2.2, z + d / 2, 1.6);
}

/**
 * Courts from the satellite, metres estimated.
 * Basketball is east-west, south of the unbuilt KTX B5.
 * Football is north-south, south of the basketball court and west of A1.
 * Volleyball is east-west, south of the canteen and north of A2.
 */
function addWestCourts() {
  const vx = -32;
  const vz = -33;
  const vLen = 18;
  const vWid = 9;
  const rim = 1.2;
  box(vx - rim, 0.03, vz - rim, vLen + rim * 2, 0.04, vWid + rim * 2, 0x1f6fb8);
  box(vx, 0.055, vz, vLen, 0.035, vWid, 0x2f9a56);
  plate(vx - rim, vx + vLen + rim, vz - rim, vz + vWid + rim, 0.09);
  const lineY = 0.1;
  const lw = 0.08;
  box(vx, lineY, vz, vLen, 0.015, lw, C.line);
  box(vx, lineY, vz + vWid - lw, vLen, 0.015, lw, C.line);
  box(vx, lineY, vz, lw, 0.015, vWid, C.line);
  box(vx + vLen - lw, lineY, vz, lw, 0.015, vWid, C.line);
  const netX = vx + vLen / 2;
  box(netX - lw / 2, lineY, vz, lw, 0.015, vWid, C.line);
  box(netX - 3, lineY, vz + 0.45, lw, 0.015, vWid - 0.9, C.line);
  box(netX + 3 - lw, lineY, vz + 0.45, lw, 0.015, vWid - 0.9, C.line);
  const poleH = 2.55;
  for (const pz of [vz - 0.28, vz + vWid + 0.14]) {
    box(netX - 0.07, 0.08, pz, 0.14, poleH, 0.14, 0x2c3136);
  }
  pane(netX - 0.015, 1.15, vz + 0.08, 0.03, 1.05, vWid - 0.16, 0xf7f7f7, 0.42);
  box(netX - 0.05, 2.12, vz - 0.12, 0.1, 0.08, vWid + 0.24, 0xf4f1ea);
  for (let i = 0; i <= 8; i++) {
    box(netX - 0.01, 1.15, vz + (vWid * i) / 8, 0.02, 1.02, 0.02, 0xf7f7f7);
  }

  const cx = -34;
  const cz = -52;
  const cw = 26;
  const cd = 14;
  const ch = 4.2;
  wall(cx, 0, cz, cw, ch, cd, 0xe4e0d6);
  addHipRoof(cx, ch, cz, cw, cd, 1.7, 0xc5c8c2, 0.45);
  pane(cx + 7, 0.15, cz + cd - 0.02, 3.2, 2.4, 0.06, 0x163238, 0.86);
  const canteen = textPlane("NHÀ ĂN", "#d3262a", 3.4, 0.55, 64);
  canteen.position.set(cx + 9, 3.35, cz + cd + 0.08);
  group.add(canteen);
  addLabel("Nhà ăn", cx + cw / 2, ch + 3.4, cz + cd / 2, 1.2);

  const bx = -82;
  const bz = -16;
  const bw = 22;
  const bd = 11;
  box(bx, 0.04, bz, bw, 0.05, bd, 0xc47a3a);
  plate(bx, bx + bw, bz, bz + bd, 0.1);
  box(bx, 0.11, bz, bw, 0.015, 0.08, C.line);
  box(bx, 0.11, bz + bd - 0.08, bw, 0.015, 0.08, C.line);
  box(bx, 0.11, bz, 0.08, 0.015, bd, C.line);
  box(bx + bw - 0.08, 0.11, bz, 0.08, 0.015, bd, C.line);
  box(bx + bw / 2 - 0.04, 0.11, bz, 0.08, 0.015, bd, C.line);
  box(bx - 0.02, 0.1, bz + bd / 2 - 0.06, 0.12, 3.2, 0.12, 0x4a4e52);
  box(bx - 0.08, 3.05, bz + bd / 2 - 0.75, 0.08, 0.9, 1.5, C.line);
  addLabel("Sân bóng rổ", bx + bw / 2, 3.6, bz + bd / 2, 1.3);

  const fx = -78;
  const fz = -1;
  const fw = 16;
  const fd = 28;
  box(fx, 0.04, fz, fw, 0.045, fd, 0x2f8a45);
  plate(fx, fx + fw, fz, fz + fd, 0.09);
  const fy = 0.1;
  box(fx, fy, fz, fw, 0.015, 0.08, C.line);
  box(fx, fy, fz + fd - 0.08, fw, 0.015, 0.08, C.line);
  box(fx, fy, fz, 0.08, 0.015, fd, C.line);
  box(fx + fw - 0.08, fy, fz, 0.08, 0.015, fd, C.line);
  box(fx, fy, fz + fd / 2 - 0.04, fw, 0.015, 0.08, C.line);
  box(fx + 3, fy, fz + 4.4, fw - 6, 0.015, 0.08, C.line);
  box(fx + 3, fy, fz, 0.08, 0.015, 4.5, C.line);
  box(fx + fw - 3.08, fy, fz, 0.08, 0.015, 4.5, C.line);
  box(fx + 3, fy, fz + fd - 4.5, fw - 6, 0.015, 0.08, C.line);
  box(fx + 3, fy, fz + fd - 4.5, 0.08, 0.015, 4.5, C.line);
  box(fx + fw - 3.08, fy, fz + fd - 4.5, 0.08, 0.015, 4.5, C.line);
  const goal = (z: number) => {
    const gx = fx + fw / 2;
    box(gx - 2.15, 0.08, z, 0.1, 2.15, 0.1, 0xf4f1ea);
    box(gx + 2.05, 0.08, z, 0.1, 2.15, 0.1, 0xf4f1ea);
    box(gx - 2.15, 2.15, z, 4.3, 0.08, 0.1, 0xf4f1ea);
  };
  goal(fz - 0.12);
  goal(fz + fd - 0.08);
  addLabel("Sân bóng", fx + fw / 2, 3.4, fz + fd / 2, 1.4);
}

/**
 * A3 north of the A2 tower: a long plain block under a red hip, as on the
 * satellite. No facade photo, so the walls stay blank. B9, B14 and B16 are not built.
 */
function addA3() {
  const gap = 3;
  const a3w = 22;
  const a3d = 46;
  const a3h = 14.4;
  const a3x = TOWER.x + (TOWER.w - a3w) / 2;
  const a3z = TOWER.z - gap - a3d;

  wall(a3x, 0, a3z, a3w, a3h, a3d, 0xe7e2d6, 0.08);
  addHipRoof(a3x, a3h, a3z, a3w, a3d, 4.6, C.a2Roof, 0.7);
  addLabel("A3", a3x + a3w / 2, a3h + 6.2, a3z + a3d / 2, 1.8);
}
