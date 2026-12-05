export interface MoveInput {
  /** Strafe axis, -1 (left) to 1 (right). */
  x: number;
  /** Forward axis, -1 (back) to 1 (forward). */
  y: number;
  run: boolean;
  /** True once per press; cleared after it is read. */
  jump: boolean;
}

const KEYS: Record<string, [number, number]> = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
const RUN_KEYS = new Set(["ShiftLeft", "ShiftRight"]);
const JUMP_KEY = "Space";

const JOYSTICK_RADIUS = 50;
/** Pushing the joystick this far (0–1) toward its edge switches from walking to running. */
export const JOYSTICK_RUN_THRESHOLD = 0.85;

/**
 * Keyboard (WASD / arrows, Shift to run, Space to jump) plus, on touch
 * devices, an on-screen joystick and jump button.
 */
export function createInput(touchControls: boolean): { read(): MoveInput } {
  const held = new Set<string>();
  let jumpQueued = false;

  addEventListener("keydown", (e) => {
    // Typing in the login window must not move the avatar or eat the letter.
    if (isFormEvent(e)) return;
    if (e.code in KEYS || RUN_KEYS.has(e.code)) {
      held.add(e.code);
      e.preventDefault();
    } else if (e.code === JUMP_KEY) {
      if (!e.repeat) jumpQueued = true;
      e.preventDefault();
    }
  });
  addEventListener("keyup", (e) => held.delete(e.code));
  addEventListener("blur", () => held.clear());

  const stick = { x: 0, y: 0 };
  if (touchControls) {
    mountJoystick(stick);
    mountJumpButton(() => (jumpQueued = true));
  }

  return {
    read() {
      let x = stick.x;
      let y = stick.y;
      for (const code of held) {
        if (code in KEYS) {
          x += KEYS[code][0];
          y += KEYS[code][1];
        }
      }
      const keyRun = held.has("ShiftLeft") || held.has("ShiftRight");
      const stickRun = Math.hypot(stick.x, stick.y) >= JOYSTICK_RUN_THRESHOLD;
      const jump = jumpQueued;
      jumpQueued = false;
      return {
        x: Math.max(-1, Math.min(1, x)),
        y: Math.max(-1, Math.min(1, y)),
        run: keyRun || stickRun,
        jump,
      };
    },
  };
}

function isFormEvent(e: Event): boolean {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return false;
  const field = target.closest("input, textarea, select");
  return field instanceof HTMLElement && !field.closest(".login-backdrop[hidden]");
}

function mountJoystick(stick: { x: number; y: number }) {
  const base = document.createElement("div");
  base.className = "joystick";
  const knob = document.createElement("div");
  knob.className = "joystick-knob";
  base.appendChild(knob);
  document.body.appendChild(base);

  let pointerId: number | null = null;
  let cx = 0;
  let cy = 0;

  const move = (e: PointerEvent) => {
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > JOYSTICK_RADIUS) {
      dx = (dx / len) * JOYSTICK_RADIUS;
      dy = (dy / len) * JOYSTICK_RADIUS;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    stick.x = dx / JOYSTICK_RADIUS;
    stick.y = -dy / JOYSTICK_RADIUS;
    base.classList.toggle("running", Math.hypot(stick.x, stick.y) >= JOYSTICK_RUN_THRESHOLD);
  };
  const release = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    stick.x = 0;
    stick.y = 0;
    knob.style.transform = "";
    base.classList.remove("running");
  };

  base.addEventListener("pointerdown", (e) => {
    if (pointerId !== null) return;
    pointerId = e.pointerId;
    base.setPointerCapture(e.pointerId);
    const r = base.getBoundingClientRect();
    cx = r.left + r.width / 2;
    cy = r.top + r.height / 2;
    move(e);
    e.preventDefault();
  });
  base.addEventListener("pointermove", (e) => {
    if (e.pointerId === pointerId) move(e);
  });
  base.addEventListener("pointerup", release);
  base.addEventListener("pointercancel", release);
}

function mountJumpButton(onJump: () => void) {
  const button = document.createElement("button");
  button.className = "jump-button";
  button.type = "button";
  button.textContent = "Nhảy";
  button.setAttribute("aria-label", "Nhảy");
  button.addEventListener("pointerdown", (e) => {
    onJump();
    e.preventDefault();
  });
  document.body.appendChild(button);
}
