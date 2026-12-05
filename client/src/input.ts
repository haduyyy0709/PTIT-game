export interface MoveInput {
  /** Strafe axis, -1 (left) to 1 (right). */
  x: number;
  /** Forward axis, -1 (back) to 1 (forward). */
  y: number;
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

const JOYSTICK_RADIUS = 50;

/** Combines keyboard (WASD / arrows) and an on-screen joystick for touch devices. */
export function createInput(showJoystick: boolean): { read(): MoveInput } {
  const held = new Set<string>();
  addEventListener("keydown", (e) => {
    if (e.code in KEYS) {
      held.add(e.code);
      e.preventDefault();
    }
  });
  addEventListener("keyup", (e) => held.delete(e.code));
  addEventListener("blur", () => held.clear());

  const stick = { x: 0, y: 0 };
  if (showJoystick) mountJoystick(stick);

  return {
    read() {
      let x = stick.x;
      let y = stick.y;
      for (const code of held) {
        x += KEYS[code][0];
        y += KEYS[code][1];
      }
      return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
    },
  };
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
  };
  const release = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    stick.x = 0;
    stick.y = 0;
    knob.style.transform = "";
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
