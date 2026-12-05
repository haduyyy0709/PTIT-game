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
 * P Coffee (west of the hall) and the A1 north gallery (17 m east of the
 * bridge) are labeled placeholders — side and length are not confirmed.
 * The gate and the A2 exterior follow the outdoor photos: a wide sign on
 * two beige piers, a guard house and a fence; a beige tower with a green
 * glass center, a PTIT pediment and a grey columned podium. Metres for the
 * gate are still an estimate. No interiors.
 */

const G = 4.5;
const TYP = 3.6;
/** A2 floor 2 = Hội trường A2 floor 2 = A1 floor 3, about 8 m above the court. */
const F2 = G + TYP;
/** Bridge deck is 0.5 m above that floor (two 0.25 m steps at each end). */
const DECK = F2 + 0.5;

const A1 = { x: -48, z: 34, w: 66, d: 18 };
const TOWER = { x: 40.5, z: -17.5, w: 28, d: 30 };
const HALL = { x: -5, z: -15.5, w: 45.5, d: 35 };
const COURT = { x: 28.5, z: 30, w: 42, d: 39 };

const HALL_SOUTH = HALL.z + HALL.d;
const A1_NORTH = A1.z;
const A1_SOUTH = A1.z + A1.d;
const TOWER_SOUTH = TOWER.z + TOWER.d;

/** Walkable width of the bridge, centred on the span between A1 and the hall. */
const BR = { x0: -2.85, x1: -0.15, z0: HALL_SOUTH, z1: A1_NORTH };
const STEP = 0.25;
const STEP_RUN = 0.36;

const LOBBY_STEPS = 30;
const LOBBY_RISE = F2;
const LOBBY_RUN = 9.6;

export const CAMPUS_BOUNDS = { minX: -66, maxX: 96, minZ: -42, maxZ: 116 };
export const WALK_BOUNDS = {
  minX: CAMPUS_BOUNDS.minX + 0.8,
  maxX: CAMPUS_BOUNDS.maxX - 0.8,
  minZ: CAMPUS_BOUNDS.minZ + 0.8,
  maxZ: CAMPUS_BOUNDS.maxZ - 0.8,
};
/** Just inside the gate, facing into the campus (-Z). */
export const SPAWN = { x: 20.6, z: 78, facing: Math.PI };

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
  guardRoof: 0xe3dfd6,
  fence: 0xb9bec4,
  hall: 0xc4c1ba,
  hallDark: 0x9a9790,
  hallGlass: 0x7f9c88,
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
  coffee: 0x6e4630,
  coffeeGlass: 0x243038,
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
const RED_STAIR: Stair = {
  x0: 18,
  x1: 34,
  z0: HALL_SOUTH + 6.6,
  z1: HALL_SOUTH,
  steps: 18,
  rise: G,
  along: "z",
};
/** Outdoor steps between the two A2 columns. The door behind them stays solid. */
const PODIUM_STAIR: Stair = {
  x0: 51.5,
  x1: 57.5,
  z0: 23.4,
  z1: 19.55,
  steps: 8,
  rise: 1.28,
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
}

function signBoard(text: string, ink: string, bg: string, w: number, h: number): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 180;
  const ctx = canvas.getContext("2d");
  const material = new THREE.MeshLambertMaterial();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  if (!ctx) return mesh;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = ink;
  ctx.font = "700 68px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  material.map = texture;
  return mesh;
}

function textPlane(text: string, color: string, w: number, h: number): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  const material = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  if (!ctx) return mesh;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color;
  ctx.font = "700 118px system-ui, sans-serif";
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
  const podH = 8.1;
  const podSouth = 5.4;
  const podEast = 2.4;
  // Grey podium, wider than the shaft, with the entrance facing Sân A2.
  wall(x - 0.15, 0, z - 0.15, w + 0.15 + podEast, podH, d + 0.15 + podSouth, C.a2Podium, 0.06);
  wall(x + 0.4, podH, z + 0.4, w - 0.8, roofY - podH, d - 0.8, C.a2, 0.1);
  box(x + 1.1, roofY, z + 1.1, w - 2.2, 0.55, d - 3.4, C.a2Roof, 0.05);

  const south = z + d - 0.22;
  const glassW = 7.4;
  const gx = x + (w - glassW) / 2;
  box(gx, podH + 0.35, south, glassW, roofY - podH - 1.7, 0.14, C.a2Glass);
  for (let i = 0; i < 9; i++) {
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
  for (let i = 0; i < 9; i++) {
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

  // Two round columns flank the entrance stair. The door behind them stays closed.
  const faceZ = z + d + podSouth;
  const colY = 7.55;
  for (const cx of [50.35, 58.65]) {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, colY, 10), mat(C.a2Column));
    column.position.set(cx, colY / 2, faceZ + 0.55);
    group.add(column);
    solid(cx - 0.54, 0, faceZ + 0.02, 1.08, colY, 1.08);
  }
  box(49.5, colY, faceZ + 0.08, 9.9, 0.42, 1.35, C.a2Podium);
  box(52.3, 1.15, faceZ + 0.04, 4.4, 4.3, 0.08, 0x163c44);
  const samsung = signBoard("SAMSUNG LAB", "#1d4e89", "#f7f5f0", 6.4, 0.95);
  samsung.position.set(44.6, 5.15, faceZ + 0.08);
  group.add(samsung);
  const fpt = signBoard("FPT Telecom Lab", "#243044", "#f0c84a", 6.4, 0.9);
  fpt.position.set(44.6, 3.55, faceZ + 0.08);
  group.add(fpt);
  for (let i = 0; i < 2; i++) {
    box(x + w + podEast - 0.08, 1.8 + i * 2.4, z + d + 1.2, 0.08, 1.2, 1.6, C.a2Win);
  }
  addStair(PODIUM_STAIR, 0xb5523e);

  addLabel("A2", x + w / 2, roofY + 5.2, z + d / 2, 2.6);
}

function addHall() {
  const { x, z, w, d } = HALL;
  const roofY = F2 + TYP;
  const bayX0 = -3.2;
  const bayX1 = 14;
  const bayZ0 = HALL_SOUTH - 6.4;
  wall(x, 0, z, w, roofY, bayZ0 - z, C.hall);
  wall(x, 0, bayZ0, bayX0 - x, roofY, HALL_SOUTH - bayZ0, C.hall);
  wall(bayX1, 0, bayZ0, x + w - bayX1, roofY, HALL_SOUTH - bayZ0, C.hall);
  box(x - 0.12, roofY, z - 0.12, w + 0.24, 0.7, d + 0.28, C.hallDark, 0.06);

  // Upper lobby floor west of the stair, level with floor 2, open to the bridge.
  // The slab stops at the top of the stair so the stair is the way down.
  const hallDeckX0 = -2.95;
  box(hallDeckX0, F2 - 0.28, bayZ0, HALL_STAIR.x1 - hallDeckX0, 0.28, HALL_SOUTH - bayZ0, C.lobby);
  plate(hallDeckX0, HALL_STAIR.x1, bayZ0, HALL_SOUTH, F2);
  wall(hallDeckX0, F2, bayZ0, HALL_STAIR.x1 - hallDeckX0, 1.15, 0.28, C.rail);
  addStair(HALL_STAIR, C.lobby);

  strip(x + 1, G + 0.7, HALL_SOUTH + 0.08, 14, 1.7, 0.08, C.hallGlass);
  strip(16, G + 0.7, HALL_SOUTH + 0.08, 22, 1.7, 0.08, C.hallGlass);
  strip(x + 1, F2 + 0.55, HALL_SOUTH + 0.08, bayX0 - x - 0.5, 1.5, 0.08, C.hallGlass);
  strip(bayX1 + 0.4, F2 + 0.55, HALL_SOUTH + 0.08, x + w - bayX1 - 1, 1.5, 0.08, C.hallGlass);

  // Passages to the tower on both upper floors (visual; the buildings stay solid).
  box(x + w - 4.2, G + 0.45, HALL_SOUTH + 0.05, 3.4, 2.3, 0.1, C.passage);
  box(x + w - 4.2, F2 + 0.4, HALL_SOUTH + 0.05, 3.4, 2.2, 0.1, C.passage);

  // Garage door on the north face, toward the canteen.
  box(x + w * 0.35, 0.12, z - 0.12, 9, 3.3, 0.14, C.garage);

  addStair(RED_STAIR, C.stairRed);
  const rx0 = Math.min(RED_STAIR.x0, RED_STAIR.x1);
  const rx1 = Math.max(RED_STAIR.x0, RED_STAIR.x1);
  const rz0 = Math.min(RED_STAIR.z0, RED_STAIR.z1);
  const rz1 = Math.max(RED_STAIR.z0, RED_STAIR.z1);
  wall(rx0 - 0.35, 0, rz0, 0.3, G + 1.05, rz1 - rz0, C.stairRed);
  wall(rx1, 0, rz0, 0.3, G + 1.05, rz1 - rz0, C.stairRed);

  addLabel("Hội trường A2", x + 8, roofY + 2.6, z + d * 0.45, 2.2);
}

function addBridge() {
  const xBeam0 = BR.x0 - 0.45;
  const width = BR.x1 + 0.45 - xBeam0;
  // Deck and the two 25 cm steps at each building. The first tread up is a
  // step; from there the deck itself is the 8.6 m walk surface.
  box(BR.x0, DECK - 0.3, BR.z0 + STEP_RUN, BR.x1 - BR.x0, 0.3, BR.z1 - BR.z0 - STEP_RUN * 3, C.deck);
  box(BR.x0, F2 + STEP - 0.22, BR.z0, BR.x1 - BR.x0, 0.22, STEP_RUN, C.deckEdge);
  box(BR.x0, F2 - 0.16, BR.z1 - STEP_RUN, BR.x1 - BR.x0, 0.16, STEP_RUN, C.deckEdge);
  box(BR.x0, F2 + STEP - 0.22, BR.z1 - STEP_RUN * 2, BR.x1 - BR.x0, 0.22, STEP_RUN, C.deckEdge);
  // Side beams.
  box(xBeam0, DECK - 0.95, BR.z0, 0.42, 0.95, BR.z1 - BR.z0, C.beam);
  box(BR.x1 + 0.03, DECK - 0.95, BR.z0, 0.42, 0.95, BR.z1 - BR.z0, C.beam);
  // Rails. The east rail stops where the temporary gallery continues.
  const galleryZ = 30.9;
  wall(xBeam0, DECK, BR.z0, 0.22, 1.15, BR.z1 - BR.z0, C.rail);
  wall(BR.x1 + 0.12, DECK, BR.z0, 0.22, 1.15, galleryZ - BR.z0, C.rail);
  pane(xBeam0 + 0.22, DECK + 0.15, BR.z0, 0.05, 0.95, BR.z1 - BR.z0, 0xc5ddd8, 0.28);
  pane(BR.x1 + 0.02, DECK + 0.15, BR.z0, 0.05, 0.95, galleryZ - BR.z0, 0xc5ddd8, 0.28);

  const archMat = mat(C.arch);
  const shellMat = mat(C.copper, 0.42);
  const span = BR.z1 - STEP_RUN * 2 - (BR.z0 + STEP_RUN * 2);
  const zShell = BR.z0 + STEP_RUN * 2;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.08, span), shellMat);
  shell.position.set((xBeam0 + BR.x1 + 0.45) / 2, DECK + 2.55, zShell + span / 2);
  group.add(shell);
  const slopeL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, span), shellMat);
  slopeL.position.set(-2.55, DECK + 1.85, zShell + span / 2);
  slopeL.rotation.z = 0.45;
  group.add(slopeL);
  const slopeR = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, span), shellMat);
  slopeR.position.set(-0.45, DECK + 1.85, zShell + span / 2);
  slopeR.rotation.z = -0.45;
  group.add(slopeR);

  for (let z = zShell + 0.6; z < zShell + span; z += 1.75) {
    const rib = new THREE.Group();
    const leg = (px: number, rz: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.55, 0.1), archMat);
      m.position.set(px, DECK + 1.7, z);
      m.rotation.z = rz;
      rib.add(m);
    };
    leg(-2.35, 0.5);
    leg(-0.65, -0.5);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.1), archMat);
    top.position.set(-1.5, DECK + 2.55, z);
    rib.add(top);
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
  // Separate kiosk, 1.4 m off the hall's west wall. Side is not confirmed.
  const x = HALL.x - 1.4 - 4.8;
  const z = 7.2;
  const w = 4.8;
  const d = 8.6;
  const h = 4.3;
  wall(x, 0, z, w, h, d, C.coffee, 0.1);
  box(x - 0.06, 1.3, z + 1.4, 0.08, 2.1, d - 2.8, C.coffeeGlass);
  addLabel("P Coffee (tạm)", x + w / 2, h + 1.8, z + d / 2, 1.45, true);
}

function addFence(x0: number, x1: number, z: number) {
  const height = 1.9;
  const run = x1 - x0;
  if (run < 0.5) return;
  wall(x0, 0, z, run, height, 0.12, C.fence);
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
  const word = textPlane("PTIT", "#f4f1ea", 6.2, 1.05);
  word.position.set(cx, pierH + 0.85, gz + 0.95);
  group.add(word);

  // Guard house, left of the left pier when facing into the campus.
  const hx = left - 2.5 - 4.5;
  const hz = gz - 0.9;
  wall(hx, 0, hz, 4.5, 2.65, 3.5, C.guard, 0.05);
  box(hx - 0.05, 1.15, hz + 0.85, 0.08, 0.85, 1.25, C.a2Win);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.25, 4), mat(C.guardRoof));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(hx + 2.25, 2.65 + 0.6, hz + 1.75);
  group.add(roof);
  wall(1.2, 0, gz - 0.05, hx - 1.4, 1.65, 0.28, C.gatePillar);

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
    { x: 34, z: 33.2, color: 0xb5524a },
    { x: 42, z: 33.2, color: 0xd9d5cc },
    { x: 56, z: 33.2, color: 0x3e5880 },
    { x: 37, z: 64.6, color: 0x3f6a4a },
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
  consider(stairHeight(RED_STAIR, x, z));
  consider(stairHeight(PODIUM_STAIR, x, z));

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
  // Approach from the gate, forecourt under the bridge, A1's south pavement, a strip of Trần Phú.
  remember(11, 69, 20, 23);
  remember(12, 59, 10, 10);
  remember(A1.x, A1_SOUTH, A1.w, 7);
  remember(-10, HALL_SOUTH, 38.5, 30 - HALL_SOUTH);
  remember(-10, 30, 38.5, A1_NORTH - 30);
  remember(COURT.x, COURT.z, COURT.w, COURT.d);
  remember(CAMPUS_BOUNDS.minX, 94, CAMPUS_BOUNDS.maxX - CAMPUS_BOUNDS.minX, CAMPUS_BOUNDS.maxZ - 94);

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
  return group;
}
