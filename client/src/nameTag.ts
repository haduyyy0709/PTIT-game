import * as THREE from "three";

/** Shown until the player has a client session. */
export const PLACEHOLDER_NAME = "Người chơi";

export interface NameInfo {
  displayName: string;
  /** Mã SV; only set for PTIT students. */
  studentId?: string;
}

/**
 * Text shown above a player. Per GAME_DESIGN.md the student ID is appended
 * ("Tên - MSV") only when the viewer is also a PTIT student.
 */
export function formatName(info: NameInfo, viewerIsStudent: boolean): string {
  const name = info.displayName.trim() || PLACEHOLDER_NAME;
  return info.studentId && viewerIsStudent ? `${name} - ${info.studentId}` : name;
}

const FONT_PX = 40;
const PAD_X = 18;
const PAD_Y = 10;
/** Label height in world units when the camera is close. */
const BASE_HEIGHT = 0.32;
/** Beyond this camera distance the label grows so it stays readable on screen. */
const GROW_FROM = 9;
const MAX_GROW = 2.2;

export interface NameTag {
  sprite: THREE.Sprite;
  setText(text: string): void;
  /** Call each frame to keep the label a readable size. */
  update(camera: THREE.Camera): void;
  dispose(): void;
}

/**
 * Camera-facing label drawn once to a small canvas texture (one sprite, one
 * draw call); it is redrawn only when the text changes.
 */
export function createNameTag(text: string): NameTag {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.center.set(0.5, 0);
  sprite.renderOrder = 10;

  let aspect = 1;
  const worldPos = new THREE.Vector3();

  function setText(value: string) {
    const font = `600 ${FONT_PX}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.font = font;
    const width = Math.ceil(ctx.measureText(value).width) + PAD_X * 2;
    const height = FONT_PX + PAD_Y * 2;
    canvas.width = width;
    canvas.height = height;

    ctx.font = font;
    ctx.fillStyle = "rgba(15, 20, 30, 0.6)";
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(0, 0, width, height, height / 2);
      ctx.fill();
    } else {
      ctx.fillRect(0, 0, width, height);
    }
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(value, width / 2, height / 2 + 2);

    texture.dispose();
    texture.image = canvas;
    texture.needsUpdate = true;
    aspect = width / height;
  }

  setText(text);

  return {
    sprite,
    setText,
    update(camera) {
      sprite.getWorldPosition(worldPos);
      const dist = worldPos.distanceTo(camera.position);
      const grow = Math.min(MAX_GROW, Math.max(1, dist / GROW_FROM));
      const h = BASE_HEIGHT * grow;
      sprite.scale.set(h * aspect, h, 1);
    },
    dispose() {
      texture.dispose();
      material.dispose();
    },
  };
}
