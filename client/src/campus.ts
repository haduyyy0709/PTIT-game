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
 * south face toward A1. The one-stop office is a ground-floor kiosk on the
 * court side of the A2 porch, not a diagonal glass wall.
 * The A1 north gallery (17 m east of the bridge) is still a placeholder.
 * The gate opens onto Sân A2, which sits in front of the A2 tower. A1 is
 * west of the hall; the hall meets the tower. A simple grass pitch sits
 * west of A1 (sightline only, no stands). Volleyball and basketball courts
 * and a low canteen sit north of A2. The student garage stays out.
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
/** Wide split pink stair up to the hall glass. Two flights, gap in the middle. */
const HALL_ENTRY_L: Stair = {
  x0: 14.0,
  x1: 22.8,
  z0: HALL_SOUTH + 9.2,
  z1: HALL_SOUTH + 0.4,
  steps: 20,
  rise: 3.6,
  along: "z",
};
const HALL_ENTRY_R: Stair = {
  x0: 25.0,
  x1: 33.8,
  z0: HALL_SOUTH + 9.2,
  z1: HALL_SOUTH + 0.4,
  steps: 20,
  rise: 3.6,
  along: "z",
};
/**
 * Pink stair in front of the grey podium, up to the porch lobby.
 * z0 is the bottom, toward the court. Each step stays under 0.3 m.
 */
const PODIUM_STAIR: Stair = {
  x0: 52.2,
  x1: 59.8,
  z0: 35.4,
  z1: 30.2,
  steps: 10,
  rise: 1.6,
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
/** Short stair on the one-stop office front, between the chamfer and the counter. */
const OFFICE_STAIR: Stair = {
  x0: 43.8,
  x1: 46.2,
  z0: 34.4,
  z1: 32.85,
  steps: 4,
  rise: 0.64,
  along: "z",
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
  for (const [tx, tz] of [
    [-28, 26.2],
    [-14, 26.8],
    [8.5, 26.4],
  ] as const) {
    box(tx, 0, tz, 0.4, 3.4, 0.4, 0x6b4a32);
    solid(tx, 0, tz, 0.4, 2.2, 0.4);
    box(tx - 1.05, 2.7, tz - 1.05, 2.5, 1.35, 2.5, 0x3d7a45);
  }
  addYouthParkSign(-24, 28.4, 31.2);
  addA1DoorAndSign();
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

/**
 * East end of A1: the door looks out over a concrete lot.
 * Red block letters I, a heart, PTIT, and a yellow star stand in front of it.
 */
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
  addLovePtitSign(faceX + 8.4, doorZ + 8.2);
  box(faceX + 0.3, 0.03, 36.5, 14, 0.05, 16, C.concrete);
  addCar(faceX + 9, 41, 0xd9d5cc);
  addCar(faceX + 11, 47.5, 0x3e5880);
  addCar(faceX + 7.5, 51, 0xb5524a);
}

function addLovePtitSign(x: number, z: number) {
  const red = 0xd3262a;
  const g = new THREE.Group();
  const slab = (lx: number, ly: number, w: number, h: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.32), mat(red));
    mesh.position.set(lx, ly, 0);
    g.add(mesh);
  };
  slab(0, 1.2, 0.4, 1.65);
  const heart = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.3), heartMaterial());
  heart.position.set(1.15, 1.25, 0);
  g.add(heart);
  slab(2.35, 1.2, 0.28, 1.65);
  slab(2.62, 1.82, 0.55, 0.26);
  slab(2.62, 1.2, 0.42, 0.22);
  slab(2.95, 1.5, 0.2, 0.72);
  slab(3.45, 1.9, 0.9, 0.24);
  slab(3.45, 1.1, 0.26, 1.4);
  slab(4.15, 1.2, 0.3, 1.65);
  slab(4.95, 1.9, 0.9, 0.24);
  slab(4.95, 1.1, 0.26, 1.4);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), mat(0xf2c14e));
  star.position.set(5.2, 2.35, 0.05);
  g.add(star);
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.22, 0.9), mat(0xe6e1d6));
  base.position.set(2.7, 0.28, 0);
  g.add(base);
  g.position.set(x, 0, z);
  g.rotation.y = Math.PI / 2;
  group.add(g);
  solid(x - 0.2, 0, z - 6.2, 0.7, 2.3, 6.3);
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
  box(x + 1.1, roofY, z + 1.1, w - 2.2, 0.55, d - 3.4, C.a2Roof, 0.05);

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
  const hip = new THREE.Mesh(new THREE.ConeGeometry(15.2, 7.2, 4), mat(C.a2Roof));
  hip.rotation.y = Math.PI / 4;
  hip.position.set(x + w / 2, roofY + 3.7, z + d / 2 - 0.4);
  group.add(hip);

  // North face, seen from the volleyball court. Plain letters, not a logo file.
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

  // Flat grey roof. It covers the porch and the top of the short pink stair.
  box(lobbyX, podH - 0.48, lobbyZ - 0.15, podX + podW - lobbyX, 0.5, 6.2, C.a2Podium);
  const lobbyY = PODIUM_STAIR.rise;
  plate(49.4, 63.0, lobbyZ + 0.12, PODIUM_STAIR.z1, lobbyY);
  box(49.4, lobbyY - 0.18, lobbyZ + 0.12, 13.6, 0.18, PODIUM_STAIR.z1 - lobbyZ - 0.12, C.a2Podium);
  const colH = podH - 0.48 - lobbyY;
  for (const cx of [50.0, 51.6, 60.4, 62.8]) {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, colH, 12), mat(C.a2Column));
    column.position.set(cx, lobbyY + colH / 2, lobbyZ + 1.25);
    group.add(column);
    solid(cx - 0.48, lobbyY, lobbyZ + 0.75, 0.96, colH, 0.96);
  }
  box(52.4, lobbyY + 0.12, lobbyZ + 0.02, 7.2, 2.7, 0.14, 0x1c3034);
  pane(52.6, lobbyY + 0.22, lobbyZ + 0.1, 3.2, 2.45, 0.05, 0x2f6f6c, 0.82);
  pane(56.0, lobbyY + 0.22, lobbyZ + 0.1, 3.2, 2.45, 0.05, 0x2f6f6c, 0.82);
  for (const mx of [52.5, 55.9, 59.3]) box(mx, lobbyY + 0.18, lobbyZ + 0.14, 0.08, 2.55, 0.05, 0xd7dbdf);
  pane(65.2, 0.3, lobbyZ + 0.06, 4.2, 2.45, 0.06, 0x1c8f82, 0.78);
  box(65.1, 0.22, lobbyZ + 0.1, 0.08, 2.6, 0.05, 0xd7dbdf);
  box(69.3, 0.22, lobbyZ + 0.1, 0.08, 2.6, 0.05, 0xd7dbdf);
  const a2mark = textPlane("A2", "#e06a1a", 2.2, 1.05);
  a2mark.position.set(47.6, 7.1, lobbyZ + 0.22);
  group.add(a2mark);
  for (let i = 0; i < 2; i++) {
    box(x + w + podEast - 0.08, 1.8 + i * 2.4, z + d + 1.2, 0.08, 1.2, 1.6, C.a2Win);
  }
  addStair(PODIUM_STAIR, 0xd08a78);

  addLabel("A2", x + w / 2, roofY + 5.2, z + d / 2, 2.6);
}

function addHall() {
  const { x, z, w, d } = HALL;
  const roofY = GREY;
  const bayX0 = -3.2;
  const bayX1 = 14;
  const bayZ0 = HALL_SOUTH - 6.4;
  // Grey mass matches the A2 podium. The join stays solid. The one-stop office
  // is a ground-floor kiosk that sticks out toward the court, not this wall.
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
  addOfficeKiosk();
  box(x - 0.12, roofY, z - 0.12, w + 0.24, 0.7, d + 0.28, C.hallDark, 0.06);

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

  // Garage door on the north face, toward the canteen.
  box(x + w * 0.35, 0.12, z - 0.12, 9, 3.3, 0.14, C.garage);

  // Grey stone around the lobby, then the wide split pink stair, glass and cyan truss.
  box(13.6, 0, HALL_SOUTH - 0.08, 20.6, 8.6, 0.22, C.hallStone);
  addStair(HALL_ENTRY_L, C.hallPink);
  addStair(HALL_ENTRY_R, C.hallPink);
  const entryZ0 = Math.min(HALL_ENTRY_L.z0, HALL_ENTRY_L.z1);
  const entryZ1 = Math.max(HALL_ENTRY_L.z0, HALL_ENTRY_L.z1);
  wall(HALL_ENTRY_L.x0 - 0.28, 0, entryZ0, 0.28, 4.5, entryZ1 - entryZ0, C.hallPink);
  wall(HALL_ENTRY_R.x1, 0, entryZ0, 0.28, 4.5, entryZ1 - entryZ0, C.hallPink);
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

  // Dark roller shutter on the grey mass to the right of the hall stairs.
  box(36.2, 0.2, 22.2, 4.6, 2.8, 0.12, 0x2a2e32);
  for (let i = 0; i < 7; i++) box(36.3, 0.38 + i * 0.36, 22.34, 4.4, 0.05, 0.04, 0x141618);

  addLabel("Hội trường A2", x + 8, roofY + 2.6, z + d * 0.45, 2.2);
}

/**
 * One-stop office, from the 2025 plan's public edge only.
 * Looking from the court: a door and one step on the left, a chamfer,
 * a short stair, then the counter front. Interior rooms are not built.
 */
function addOfficeKiosk() {
  const h = 3.5;
  const xL = 37.6;
  const xChamfer = 41.6;
  const xStair = 43.8;
  const xCounter = 46.2;
  const xR = 48.8;
  const zBack = 26.2;
  const zDoor = 30.8;
  const zFront = 32.8;

  wall(xL, 0, zBack, 0.24, h, zDoor - zBack, C.a2Podium);
  wall(xL, 0, zBack, xR - xL, h, 0.24, C.a2Podium);
  wall(xR - 0.24, 0, zBack, 0.24, h, zFront - zBack, C.a2Podium);
  solid(xL + 0.24, 0, zDoor - 0.2, xChamfer - xL - 0.24, h, 0.2);
  pane(xL + 0.4, 0.12, zDoor, 1.45, 2.55, 0.06, 0x102e34, 0.9);
  pane(xL + 2.05, 0.18, zDoor, xChamfer - xL - 2.3, 2.45, 0.05, 0x1a3c40, 0.8);
  box(xL + 0.35, 0, zDoor + 0.02, 2.5, 0.16, 0.8, 0xd08a78);
  plate(xL + 0.35, xL + 2.85, zDoor + 0.02, zDoor + 0.82, 0.16);

  const dx = xStair - xChamfer;
  const dz = zFront - zDoor;
  const chamfer = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx, dz), h, 0.28), mat(C.a2Podium));
  chamfer.position.set(xChamfer + dx / 2, h / 2, zDoor + dz / 2);
  chamfer.rotation.y = -Math.atan2(dz, dx);
  group.add(chamfer);
  solid(xChamfer - 0.15, 0, zDoor - 0.15, dx + 0.3, h, dz + 0.3);

  addStair(OFFICE_STAIR, 0xd08a78);
  plate(xStair, xCounter, zFront - 0.15, OFFICE_STAIR.z1, OFFICE_STAIR.rise);

  solid(xCounter, 0, zFront - 0.16, xR - xCounter - 0.24, h, 0.16);
  pane(xCounter + 0.1, 0.15, zFront, xR - xCounter - 0.4, 2.5, 0.05, 0x1a3c40, 0.8);
  box(xCounter + 0.25, 0.95, zFront - 0.55, xR - xCounter - 0.7, 0.08, 0.42, 0xd7c4a2);
  for (const mx of [xCounter + 0.05, xCounter + 1.2, xR - 0.35]) {
    box(mx, 0.12, zFront + 0.04, 0.07, 2.6, 0.05, 0xd7dbdf);
  }

  box(xL - 0.12, h, zBack - 0.1, xR - xL + 0.24, 0.2, zFront - zBack + 0.28, C.a2Podium);
  addLabel("Văn phòng một cửa", (xL + xR) / 2, h + 1.35, zFront + 1.1, 1.15);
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
  // The east rail stops where the temporary gallery continues.
  const galleryZ = 30.9;
  const railTop = 1.15;
  wall(xBeam0, DECK, BR.z0, 0.16, 0.42, BR.z1 - BR.z0, C.rail);
  wall(BR.x1 + 0.16, DECK, BR.z0, 0.16, 0.42, galleryZ - BR.z0, C.rail);
  pane(xBeam0 + 0.16, DECK + 0.18, BR.z0, 0.05, railTop - 0.18, BR.z1 - BR.z0, 0xd7f0ec, 0.32);
  pane(BR.x1 + 0.08, DECK + 0.18, BR.z0, 0.05, railTop - 0.18, galleryZ - BR.z0, 0xd7f0ec, 0.32);
  box(xBeam0 + 0.1, DECK + railTop, BR.z0, 0.07, 0.07, BR.z1 - BR.z0, 0x9aa0a4);
  box(BR.x1 + 0.12, DECK + railTop, BR.z0, 0.07, 0.07, galleryZ - BR.z0, 0x9aa0a4);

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

  // Temporary covered gallery along A1's north face, running east about 17 m.
  const gX0 = BR.x1;
  const gX1 = gX0 + 17;
  const gZ0 = 30.85;
  const gZ1 = A1_NORTH - 0.45;
  box(gX0, DECK - 0.22, gZ0, gX1 - gX0, 0.22, gZ1 - gZ0, C.deck);
  plate(gX0, gX1, gZ0, gZ1, DECK);
  wall(gX0, DECK, gZ0 - 0.2, gX1 - gX0, 1.1, 0.22, C.rail);
  wall(gX0 + 0.5, DECK, gZ1, gX1 - gX0 - 0.5, 1.1, 0.22, C.rail);
  wall(gX1, DECK, gZ0, 0.22, 1.1, gZ1 - gZ0, C.rail);
  box(gX0, DECK + 3.35, gZ0 - 0.15, gX1 - gX0 + 0.2, 0.16, gZ1 - gZ0 + 0.4, C.arch);
  for (let x = gX0 + 0.4; x < gX1; x += 4) {
    box(x, DECK, gZ0 - 0.05, 0.16, 3.35, 0.16, C.arch);
  }
  addLabel("Hành lang bắc A1 (tạm)", (gX0 + gX1) / 2, DECK + 4.4, (gZ0 + gZ1) / 2, 1.35, true);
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

  const cars = [
    { x: 36, z: 42, color: 0x2c2c2c },
    { x: 44, z: 48, color: 0xd9d5cc },
    { x: 66, z: 46, color: 0x3e5880 },
    { x: 58, z: 54, color: 0x1a1a1a },
    { x: 38, z: 58, color: 0xb5524a },
    { x: 68, z: 60, color: 0xc8c8c8 },
  ];
  for (const car of cars) addCar(car.x, car.z, car.color);
  addLabel("Sân A2", COURT.x + COURT.w / 2, 4.2, COURT.z + 12, 1.8);
}

function addCar(x: number, z: number, color: number) {
  const body = new THREE.Mesh(geo(1.85, 1.05, 4.15, 0.12), mat(color));
  body.position.set(x, 0.72, z);
  const cabin = new THREE.Mesh(geo(1.6, 0.75, 2.05, 0.1), mat(C.carGlass));
  cabin.position.set(x, 1.5, z - 0.15);
  group.add(body, cabin);
  solid(x - 0.95, 0.2, z - 2.15, 1.9, 1.5, 4.3);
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
  consider(stairHeight(OFFICE_STAIR, x, z));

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
  flat.push({ minX: -114, maxX: -56, minZ: 38, maxZ: 76 });
  flat.push({ minX: 40, maxX: 94, minZ: -74, maxZ: 8 });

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
  addPitch();
  addNorthCourts();
  return group;
}

/** Grass pitch west of A1, for the sightline only. No stands. */
function addPitch() {
  const x = -114;
  const z = 38;
  const w = 58;
  const d = 38;
  box(x, 0.04, z, w, 0.06, d, 0x3c8f46);
  plate(x, x + w, z, z + d, 0.1);
  box(x + 0.5, 0.12, z + 0.4, w - 1, 0.02, 0.1, C.line);
  box(x + 0.5, 0.12, z + d - 0.5, w - 1, 0.02, 0.1, C.line);
  box(x + 0.4, 0.12, z + 0.4, 0.1, 0.02, d - 0.8, C.line);
  box(x + w - 0.5, 0.12, z + 0.4, 0.1, 0.02, d - 0.8, C.line);
  box(x + 0.4, 0.12, z + d / 2, w - 0.8, 0.02, 0.1, C.line);
  const mid = x + w / 2;
  for (const gz of [z + 0.7, z + d - 0.9]) {
    box(mid - 3.4, 0.1, gz, 0.12, 2.2, 0.12, C.line);
    box(mid + 3.2, 0.1, gz, 0.12, 2.2, 0.12, C.line);
    box(mid - 3.4, 2.2, gz, 6.7, 0.1, 0.1, C.line);
  }
  addLabel("Sân bóng", mid, 3.4, z + d / 2, 1.6);
}

/** Volleyball just north of A2, a canteen door beside it, basketball further north. */
function addNorthCourts() {
  // Long axis runs south, toward the A2 tower. The net crosses that axis.
  const vx = 48.2;
  const vz = -40.2;
  const vWid = 9;
  const vLen = 18;
  const rim = 1.35;
  box(vx - rim, 0.03, vz - rim, vWid + rim * 2, 0.04, vLen + rim * 2, 0x1f6fb8);
  box(vx, 0.055, vz, vWid, 0.035, vLen, 0x2f9a56);
  plate(vx - rim, vx + vWid + rim, vz - rim, vz + vLen + rim, 0.09);
  const lineY = 0.1;
  const lw = 0.08;
  box(vx, lineY, vz, lw, 0.015, vLen, C.line);
  box(vx + vWid - lw, lineY, vz, lw, 0.015, vLen, C.line);
  box(vx, lineY, vz, vWid, 0.015, lw, C.line);
  box(vx, lineY, vz + vLen - lw, vWid, 0.015, lw, C.line);
  box(vx, lineY, vz + vLen / 2 - lw / 2, vWid, 0.015, lw, C.line);
  box(vx + 0.5, lineY, vz + vLen / 2 - 3, vWid - 1, 0.015, lw, C.line);
  box(vx + 0.5, lineY, vz + vLen / 2 + 3 - lw, vWid - 1, 0.015, lw, C.line);
  const poleH = 2.55;
  const netZ = vz + vLen / 2;
  for (const px of [vx - 0.42, vx + vWid + 0.26]) {
    box(px, 0.08, netZ - 0.07, 0.14, poleH, 0.14, 0x2c3136);
  }
  pane(vx + 0.05, 1.15, netZ - 0.015, vWid - 0.1, 1.05, 0.03, 0xf7f7f7, 0.42);
  box(vx - 0.15, 2.12, netZ - 0.05, vWid + 0.3, 0.08, 0.1, 0xf4f1ea);
  for (let i = 0; i <= 8; i++) {
    box(vx + (vWid * i) / 8, 1.15, netZ - 0.02, 0.02, 1.02, 0.02, 0xf7f7f7);
  }

  const cx = 68.5;
  const cz = -44;
  wall(cx, 0, cz, 16, 4.2, 12, 0xe4e0d6);
  box(cx - 0.2, 4.15, cz - 0.15, 16.4, 0.18, 12.3, 0xcfcabf);
  pane(cx - 0.02, 0.15, -37.2, 0.06, 2.4, 1.7, 0x163238, 0.86);
  const canteen = textPlane("NHÀ ĂN", "#d3262a", 3.4, 0.55, 64);
  canteen.rotation.y = -Math.PI / 2;
  canteen.position.set(cx - 0.08, 3.35, -34.8);
  group.add(canteen);
  addLabel("Nhà ăn", cx + 8, 5.6, cz + 6, 1.2);

  const bx = 44;
  const bz = -64;
  box(bx, 0.04, bz, 16, 0.05, 14, 0xc47a3a);
  plate(bx, bx + 16, bz, bz + 14, 0.1);
  box(bx + 7.9, 0.1, bz - 0.1, 0.12, 3.2, 0.12, 0x4a4e52);
  box(bx + 6.6, 3.05, bz - 0.15, 1.5, 0.9, 0.08, C.line);
  addLabel("Sân bóng rổ", bx + 8, 3.6, bz + 7, 1.3);
  addA3Passage();
}

/**
 * From the volleyball court, a narrow concrete passage between the grey A2
 * mass and a plain A3 block. The shutter closes the end of the passage.
 * A3 is only enough to read the gap. No interior.
 */
function addA3Passage() {
  const greyEast = 70.9;
  const gap = 4.2;
  const a3x = greyEast + gap;
  const a3z = -16.8;
  const a3w = 16;
  const a3d = 20;
  const a3h = 16.2;

  box(62.5, 0.03, -28.4, a3x + 2 - 62.5, 0.05, 10.8, C.concrete);
  plate(62.5, a3x + 2, -28.4, -17.6, 0.08);
  plate(greyEast + 0.15, a3x - 0.1, -17.6, 4, 0.08);

  box(a3x, 0.2, -16.2, 0.1, 2.7, 3.6, 0x2a2e32);
  for (let i = 0; i < 7; i++) box(a3x + 0.08, 0.35 + i * 0.36, -16.1, 0.04, 0.05, 3.4, 0x141618);

  wall(a3x, 0, a3z, a3w, a3h, a3d, 0xe7e2d6, 0.08);
  box(a3x - 0.08, a3h, a3z - 0.1, a3w + 0.2, 0.35, a3d + 0.2, 0xd5d0c4);
  for (let row = 0; row < 3; row++) {
    const y0 = 4.4 + row * 3.4;
    for (let col = 0; col < 3; col++) {
      box(a3x - 0.06, y0, a3z + 2.2 + col * 4.6, 0.08, 1.5, 2.2, C.a2Win);
    }
  }
  pane(a3x - 0.04, 0.15, a3z + 1.2, 0.06, 2.6, 2.4, 0x9bb8c6, 0.78);
  addLabel("A3", a3x + a3w / 2, a3h + 2.2, a3z + a3d / 2, 1.8);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 4.8, 7), mat(0x6b4a32));
  trunk.position.set(54.6, 2.4, -20.4);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(2.1, 6, 5), mat(0x2f7a3a));
  crown.position.set(54.6, 5.4, -20.4);
  group.add(trunk, crown);
  solid(54.3, 0, -20.7, 0.6, 3.2, 0.6);
  box(64.2, 0.42, -24.2, 1.7, 0.08, 0.42, 0xd7c4a2);
  box(64.35, 0.2, -24.1, 0.08, 0.24, 0.08, 0x8a6844);
  box(65.7, 0.2, -24.1, 0.08, 0.24, 0.08, 0x8a6844);
}
