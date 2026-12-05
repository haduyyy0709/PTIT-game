import * as THREE from "three";

const SKIN = 0xf2c9a0;
const SHIRT = 0x2f6fd6;
const PANTS = 0x2b2f3a;
const HAIR = 0x2a1d14;
const SHOE = 0x1a1a1a;

const MAX_SWING = 0.7;
/** Full limb-swing cycles per metre walked. */
const CYCLES_PER_METRE = 0.6;

export interface Avatar {
  root: THREE.Group;
  /** Advances the walk cycle; `speed` is metres per second. */
  animate(speed: number, dt: number): void;
}

/**
 * Blocky avatar about 1.7 m tall. The model faces +Z; rotate `root.rotation.y`
 * to turn it. Arms and legs hang from pivots at the shoulders and hips so they
 * can swing.
 */
export function createAvatar(): Avatar {
  const root = new THREE.Group();
  const mat = (color: number) => new THREE.MeshLambertMaterial({ color });
  const box = (w: number, h: number, d: number, color: number) =>
    new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));

  const torso = box(0.5, 0.6, 0.28, SHIRT);
  torso.position.y = 1.1;
  root.add(torso);

  const head = box(0.4, 0.4, 0.4, SKIN);
  head.position.y = 1.62;
  root.add(head);

  const hair = box(0.42, 0.12, 0.42, HAIR);
  hair.position.y = 1.86;
  root.add(hair);

  const eyes = new THREE.Group();
  for (const x of [-0.09, 0.09]) {
    const eye = box(0.06, 0.06, 0.02, 0x111111);
    eye.position.set(x, 1.64, 0.205);
    eyes.add(eye);
  }
  root.add(eyes);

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
    root.add(pivot);
    return pivot;
  };

  const armL = limb(-0.33, 1.38, 0.16, 0.56, SKIN);
  const armR = limb(0.33, 1.38, 0.16, 0.56, SKIN);
  const legL = limb(-0.13, 0.8, 0.2, 0.8, PANTS, SHOE);
  const legR = limb(0.13, 0.8, 0.2, 0.8, PANTS, SHOE);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  root.add(shadow);

  let phase = 0;
  let swing = 0;

  return {
    root,
    animate(speed, dt) {
      const target = speed > 0.01 ? MAX_SWING : 0;
      swing += (target - swing) * Math.min(1, dt * 10);
      phase += speed * dt * CYCLES_PER_METRE * Math.PI * 2;
      const s = Math.sin(phase) * swing;
      legL.rotation.x = s;
      legR.rotation.x = -s;
      armL.rotation.x = -s;
      armR.rotation.x = s;
    },
  };
}
