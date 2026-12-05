import * as THREE from "three";

const SKIN = 0xf2c9a0;
const SHIRT = 0x2f6fd6;
const PANTS = 0x2b2f3a;
const HAIR = 0x2a1d14;
const SHOE = 0x1a1a1a;

const WALK_SWING = 0.7;
const RUN_SWING = 1.05;
/** Speed (m/s) at or above which the run swing amplitude is used. */
const RUN_SWING_FROM = 5;
/** Full limb-swing cycles per metre travelled. */
const CYCLES_PER_METRE = 0.6;
const LANDING_SQUASH = 0.14;
const LANDING_DURATION = 0.18;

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
 * Blocky avatar about 1.7 m tall. The model faces +Z; rotate `root.rotation.y`
 * to turn it. Arms and legs hang from pivots at the shoulders and hips so they
 * can swing.
 */
export function createAvatar(): Avatar {
  const root = new THREE.Group();
  const lift = new THREE.Group();
  const body = new THREE.Group();
  root.add(lift);
  lift.add(body);

  const mat = (color: number) => new THREE.MeshLambertMaterial({ color });
  const box = (w: number, h: number, d: number, color: number) =>
    new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));

  const torso = box(0.5, 0.6, 0.28, SHIRT);
  torso.position.y = 1.1;
  body.add(torso);

  const head = box(0.4, 0.4, 0.4, SKIN);
  head.position.y = 1.62;
  body.add(head);

  const hair = box(0.42, 0.12, 0.42, HAIR);
  hair.position.y = 1.86;
  body.add(hair);

  for (const x of [-0.09, 0.09]) {
    const eye = box(0.06, 0.06, 0.02, 0x111111);
    eye.position.set(x, 1.64, 0.205);
    body.add(eye);
  }

  const limb = (x: number, pivotY: number, w: number, h: number, color: number, footColor?: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, pivotY, 0);
    const part = box(w, h, w, color);
    part.position.y = -h / 2;
    pivot.add(part);
    if (footColor !== undefined) {
      const foot = box(w + 0.02, 0.1, w + 0.08, footColor);
      foot.position.set(0, -h + 0.05, 0.04);
      pivot.add(foot);
    }
    body.add(pivot);
    return pivot;
  };

  const armL = limb(-0.33, 1.38, 0.16, 0.56, SKIN);
  const armR = limb(0.33, 1.38, 0.16, 0.56, SKIN);
  const legL = limb(-0.13, 0.8, 0.2, 0.8, PANTS, SHOE);
  const legR = limb(0.13, 0.8, 0.2, 0.8, PANTS, SHOE);

  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  root.add(shadow);

  let phase = 0;
  let swing = 0;
  let landTimer = 0;

  return {
    root,
    lift,
    land() {
      landTimer = LANDING_DURATION;
    },
    animate({ speed, height, airborne }, dt) {
      lift.position.y = height;

      // The shadow stays on the ground and shrinks/fades as the avatar rises.
      const k = 1 / (1 + height * 0.8);
      shadow.scale.setScalar(k);
      shadowMat.opacity = 0.25 * k;

      if (airborne) {
        swing = 0;
        legL.rotation.x = 0.35;
        legR.rotation.x = -0.25;
        armL.rotation.set(-0.4, 0, -0.5);
        armR.rotation.set(0.3, 0, 0.5);
      } else {
        const amp = speed < 0.01 ? 0 : speed >= RUN_SWING_FROM ? RUN_SWING : WALK_SWING;
        swing += (amp - swing) * Math.min(1, dt * 10);
        phase += speed * dt * CYCLES_PER_METRE * Math.PI * 2;
        const s = Math.sin(phase) * swing;
        legL.rotation.x = s;
        legR.rotation.x = -s;
        armL.rotation.set(-s, 0, 0);
        armR.rotation.set(s, 0, 0);
      }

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
