import type { MoveInput } from "./input";

export const WALK_SPEED = 3.5;
export const RUN_SPEED = 7;
/** Initial upward speed of a jump (m/s); with GRAVITY this gives a jump about 1 m high. */
export const JUMP_VELOCITY = 6.5;
export const GRAVITY = 22;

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

/**
 * Moves relative to the camera: "forward" points away from the camera.
 * `cameraYaw` is the camera's azimuth around the target (0 = camera on +Z,
 * looking toward -Z). The result is clamped to ±`halfSize` on both axes.
 */
export function stepMovement(position: Vec2, input: Pick<MoveInput, "x" | "y" | "run">, cameraYaw: number, dt: number, halfSize: number): MoveResult {
  let { x: ix, y: iy } = input;
  const len = Math.hypot(ix, iy);
  if (len < 0.05) return { position, heading: null, speed: 0 };
  if (len > 1) {
    ix /= len;
    iy /= len;
  }

  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  const dx = ix * cos - iy * sin;
  const dz = -ix * sin - iy * cos;
  const speed = (input.run ? RUN_SPEED : WALK_SPEED) * Math.min(len, 1);

  return {
    position: {
      x: clamp(position.x + dx * speed * dt, -halfSize, halfSize),
      z: clamp(position.z + dz * speed * dt, -halfSize, halfSize),
    },
    heading: Math.atan2(dx, dz),
    speed,
  };
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

export interface VerticalState {
  /** Height of the feet above the ground. */
  height: number;
  velocity: number;
  grounded: boolean;
}

/**
 * Simple gravity jump on flat ground. Returns the new state and whether the
 * avatar touched down during this step.
 */
export function stepVertical(state: VerticalState, jump: boolean, dt: number): { state: VerticalState; landed: boolean } {
  let { height, velocity, grounded } = state;
  if (jump && grounded) {
    velocity = JUMP_VELOCITY;
    grounded = false;
  }
  if (grounded) return { state: { height: 0, velocity: 0, grounded: true }, landed: false };

  velocity -= GRAVITY * dt;
  height += velocity * dt;
  if (height <= 0) return { state: { height: 0, velocity: 0, grounded: true }, landed: true };
  return { state: { height, velocity, grounded: false }, landed: false };
}
