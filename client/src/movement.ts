import type { MoveInput } from "./input";

export const WALK_SPEED = 3.5;
export const RUN_SPEED = 7;
/** Initial upward speed of a jump (m/s); with GRAVITY this gives a jump about 1 m high. */
export const JUMP_VELOCITY = 6.5;
export const GRAVITY = 22;
/** Highest rise the avatar can walk up in one step (the bridge steps are 0.25 m). */
export const MAX_STEP = 0.3;

export interface Vec2 {
  x: number;
  z: number;
}

export interface MoveResult {
  position: Vec2;
  /** Facing angle around Y (0 = +Z), or null when standing still. */
  heading: number | null;
  speed: number;
}

export interface Bounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Moves relative to the camera: "forward" points away from the camera.
 * `cameraYaw` is the camera's azimuth around the target (0 = camera on +Z,
 * looking toward -Z). The result is clamped to `bounds`.
 */
export function stepMovement(position: Vec2, input: Pick<MoveInput, "x" | "y" | "run">, cameraYaw: number, dt: number, bounds: Bounds): MoveResult {
  let { x: ix, y: iy } = input;
  const len = Math.hypot(ix, iy);
  if (len < 0.05) return { position, heading: null, speed: 0 };
  if (len > 1) {
    ix /= len;
    iy /= len;
  }

  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  // Camera-relative, so W+A, W+D, S+A and S+D are the four diagonals.
  // Diagonal length is normalized back to 1 so those directions are not faster.
  const dx = ix * cos - iy * sin;
  const dz = -ix * sin - iy * cos;
  const speed = (input.run ? RUN_SPEED : WALK_SPEED) * Math.min(len, 1);

  return {
    position: {
      x: clamp(position.x + dx * speed * dt, bounds.minX, bounds.maxX),
      z: clamp(position.z + dz * speed * dt, bounds.minZ, bounds.maxZ),
    },
    heading: Math.atan2(dx, dz),
    speed,
  };
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

export interface VerticalState {
  /** Absolute Y of the feet, in metres. */
  height: number;
  velocity: number;
  grounded: boolean;
}

/**
 * Gravity jump over a sampled floor. `floorY` is the walk surface under the
 * avatar. A rise of at most {@link MAX_STEP} is a step; a drop is a fall.
 * Returns the new state and whether the avatar touched down during this step.
 */
export function stepVertical(state: VerticalState, jump: boolean, dt: number, floorY: number): { state: VerticalState; landed: boolean } {
  let { height: feet, velocity, grounded } = state;
  if (jump && grounded) {
    velocity = JUMP_VELOCITY;
    grounded = false;
  }
  if (grounded) {
    if (floorY < feet - 0.08) {
      grounded = false;
    } else if (floorY > feet + MAX_STEP) {
      return { state, landed: false };
    } else {
      return { state: { height: floorY, velocity: 0, grounded: true }, landed: false };
    }
  }

  velocity -= GRAVITY * dt;
  feet += velocity * dt;
  if (feet <= floorY) return { state: { height: floorY, velocity: 0, grounded: true }, landed: true };
  return { state: { height: feet, velocity, grounded: false }, landed: false };
}
