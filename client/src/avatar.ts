import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Natural palette (not neon, not pastel), brighter and more saturated than the first pass.
const SKIN = 0xf2bf8f;
const HAIR = 0x553724;
const SHIRT = 0x4f74a6;
const JACKET = 0xcfad4f;
const PANTS = 0x3c4a64;
const SHOE = 0x3b2f29;
const FACE_DARK = 0x2b211c;

/** Forward step, in radians. Short chibi legs read a modest angle as a clear step. */
const WALK_LEG = 0.72;
const RUN_LEG = 0.95;
/** Arms swing both ways, opposite the same-side leg. */
const WALK_ARM = 0.8;
const RUN_ARM = 1.05;
/** Trailing foot only takes this fraction of the forward step, so it stays planted. */
const PLANT = 0.32;
/** Speed (m/s) at or above which the run swing amplitude is used. */
const RUN_SWING_FROM = 5;
/** A small hop: one knee forward, the other foot still trailing, arms a little back. */
const JUMP_LEG_FRONT = 0.42;
const JUMP_LEG_BACK = -0.22;
const JUMP_ARM = -0.55;
const JUMP_ARM_OUT = 0.16;
/** Full limb-swing cycles per metre travelled; short chibi legs step quickly. */
const CYCLES_PER_METRE = 0.8;
const LANDING_SQUASH = 0.14;
const LANDING_DURATION = 0.18;

/** Top of the hair, in metres. The head is roughly half of this. */
export const AVATAR_HEIGHT = 1.7;

export interface AvatarPose {
  /** Horizontal speed in m/s. */
  speed: number;
  /** Height of the feet above the ground in metres. */
  height: number;
  airborne: boolean;
}

export interface Avatar {
  /** Positioned on the ground (x/z) and rotated to face the movement direction. */
  root: THREE.Group;
  /** Moves up with jumps; attach things that should follow the head (e.g. the name tag). */
  lift: THREE.Group;
  animate(pose: AvatarPose, dt: number): void;
  /** Plays a short squash when the avatar touches down. */
  land(): void;
}

/**
 * Low-poly chibi avatar: a big beveled head (about half the total height), a
 * chunky boxy body and short limbs, flat-shaded with soft light and no outline.
 * The model faces +Z; rotate `root.rotation.y` to turn it. Arms and legs hang
 * from pivots at the shoulders and hips so they can swing.
 */
export function createAvatar(): Avatar {
  const root = new THREE.Group();
  const lift = new THREE.Group();
  const body = new THREE.Group();
  root.add(lift);
  lift.add(body);

  const materials = new Map<number, THREE.Material>();
  const mat = (color: number) => {
    let m = materials.get(color);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color, flatShading: true });
      materials.set(color, m);
    }
    return m;
  };
  /** Beveled low-poly block; `r` is the bevel radius. */
  const block = (w: number, h: number, d: number, color: number, r = 0.04) =>
    new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2, h / 2, d / 2)), mat(color));
  const flat = (w: number, h: number, d: number, color: number) =>
    new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));

  // Torso: grey-blue shirt with an olive jacket around it.
  const jacket = block(0.6, 0.46, 0.4, JACKET, 0.07);
  jacket.position.y = 0.6;
  body.add(jacket);
  const shirt = block(0.26, 0.44, 0.06, SHIRT, 0.02);
  shirt.position.set(0, 0.6, 0.18);
  body.add(shirt);
  const collar = block(0.34, 0.06, 0.34, SHIRT, 0.02);
  collar.position.y = 0.84;
  body.add(collar);

  // Head: about half the height, with a big simple face.
  const headY = 1.22;
  const head = block(0.74, 0.7, 0.68, SKIN, 0.12);
  head.position.y = headY;
  body.add(head);

  const hairTop = block(0.8, 0.22, 0.74, HAIR, 0.08);
  hairTop.position.set(0, headY + 0.32, -0.01);
  body.add(hairTop);
  const hairBack = block(0.78, 0.5, 0.18, HAIR, 0.06);
  hairBack.position.set(0, headY + 0.12, -0.3);
  body.add(hairBack);
  const fringe = block(0.7, 0.14, 0.12, HAIR, 0.04);
  fringe.position.set(0.02, headY + 0.22, 0.31);
  fringe.rotation.z = -0.06;
  body.add(fringe);
  for (const x of [-0.38, 0.38]) {
    const sideburn = block(0.08, 0.34, 0.4, HAIR, 0.03);
    sideburn.position.set(x, headY + 0.08, -0.06);
    body.add(sideburn);
  }

  const faceZ = 0.345;
  for (const side of [-1, 1]) {
    const eye = flat(0.07, 0.11, 0.02, FACE_DARK);
    eye.position.set(side * 0.15, headY + 0.02, faceZ);
    body.add(eye);
    const brow = flat(0.16, 0.045, 0.02, FACE_DARK);
    brow.position.set(side * 0.15, headY + 0.13, faceZ);
    brow.rotation.z = side * -0.12;
    body.add(brow);
  }
  const mouth = flat(0.11, 0.03, 0.02, 0x9c4a3a);
  mouth.position.set(0, headY - 0.17, faceZ);
  body.add(mouth);
  for (const side of [-1, 1]) {
    const ear = block(0.07, 0.14, 0.1, SKIN, 0.02);
    ear.position.set(side * 0.38, headY - 0.04, 0.04);
    body.add(ear);
  }

  const limb = (
    x: number,
    pivotY: number,
    w: number,
    h: number,
    d: number,
    color: number,
    end?: { color: number; h: number; dz: number },
  ) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, pivotY, 0);
    const part = block(w, h, d, color, 0.04);
    part.position.y = -h / 2;
    pivot.add(part);
    if (end) {
      const tip = block(w + 0.02, end.h, d + end.dz, end.color, 0.03);
      tip.position.set(0, -h - end.h / 2 + 0.03, end.dz / 2);
      pivot.add(tip);
    }
    body.add(pivot);
    return pivot;
  };

  const armL = limb(-0.38, 0.8, 0.15, 0.3, 0.17, JACKET, { color: SKIN, h: 0.12, dz: 0 });
  const armR = limb(0.38, 0.8, 0.15, 0.3, 0.17, JACKET, { color: SKIN, h: 0.12, dz: 0 });
  const legL = limb(-0.14, 0.4, 0.2, 0.3, 0.22, PANTS, { color: SHOE, h: 0.11, dz: 0.06 });
  const legR = limb(0.14, 0.4, 0.2, 0.3, 0.22, PANTS, { color: SHOE, h: 0.11, dz: 0.06 });

  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x1c2416,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const shadow = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.52, 28), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  let phase = 0;
  let swing = 0;
  let air = 0;
  let landTimer = 0;

  return {
    root,
    lift,
    land() {
      landTimer = LANDING_DURATION;
    },
    animate({ speed, height, airborne }, dt) {
      lift.position.y = height;

      // The ring stays on the ground under the feet. The body does not rise with it.
      shadowMat.opacity = airborne ? Math.max(0.2, 0.45 - height * 0.15) : 0.45;

      const running = speed >= RUN_SWING_FROM;
      const legAmp = speed < 0.01 ? 0 : running ? RUN_LEG : WALK_LEG;
      const armAmp = speed < 0.01 ? 0 : running ? RUN_ARM : WALK_ARM;
      const ease = Math.min(1, dt * 8);
      swing += ((airborne || speed < 0.01 ? 0 : 1) - swing) * ease;
      air += ((airborne ? 1 : 0) - air) * ease;
      if (speed >= 0.01) phase += speed * dt * CYCLES_PER_METRE * Math.PI * 2;
      const wave = Math.sin(phase);
      // Opposite arm and leg. The trailing foot only tips back a little, so it stays on the ground.
      const stride = (side: number, amp: number) => {
        const s = side * wave;
        return (Math.max(s, 0) + Math.min(s, 0) * PLANT) * amp * swing;
      };
      const walkLegL = stride(1, legAmp);
      const walkLegR = stride(-1, legAmp);
      const walkArmL = -wave * armAmp * swing;
      const walkArmR = wave * armAmp * swing;
      legL.rotation.x = walkLegL + (JUMP_LEG_FRONT - walkLegL) * air;
      legR.rotation.x = walkLegR + (JUMP_LEG_BACK - walkLegR) * air;
      armL.rotation.set(walkArmL + (JUMP_ARM - walkArmL) * air, 0, -JUMP_ARM_OUT * air);
      armR.rotation.set(walkArmR + (JUMP_ARM - walkArmR) * air, 0, JUMP_ARM_OUT * air);

      body.position.y = 0;

      if (landTimer > 0) {
        landTimer = Math.max(0, landTimer - dt);
        const t = Math.sin((landTimer / LANDING_DURATION) * Math.PI);
        body.scale.set(1 + LANDING_SQUASH * 0.5 * t, 1 - LANDING_SQUASH * t, 1 + LANDING_SQUASH * 0.5 * t);
      } else {
        body.scale.set(1, 1, 1);
      }
    },
  };
}
