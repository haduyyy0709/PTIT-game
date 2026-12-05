import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createAvatar } from "./avatar";
import { SPAWN, WALK_BOUNDS, createCampus, sampleCampus } from "./campus";
import { createInput } from "./input";
import { stepMovement, stepVertical, type VerticalState } from "./movement";
import { PLACEHOLDER_NAME, createNameTag, formatName } from "./nameTag";
const CAMERA_TARGET_HEIGHT = 1.3;
/** Seconds after a manual camera drag before the camera swings back behind the avatar. */
const AUTO_FOLLOW_DELAY = 1.5;
const AUTO_FOLLOW_RATE = 2.5;
const TURN_RATE = 12;
const NAME_TAG_HEIGHT = 1.88;
/** Fraction of the jump height the camera follows, and how fast it catches up (per second). */
const CAMERA_JUMP_FOLLOW = 0.5;
const CAMERA_JUMP_SMOOTHING = 6;
const SKY = 0x9ed4f5;
const isTouch = matchMedia("(pointer: coarse)").matches;

const renderer = new THREE.WebGLRenderer({ antialias: !isTouch, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouch ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(SKY);
// Same sky and lights as the chibi client. Fog starts further out so the
// campus blockout (about 150 m across) stays readable.
scene.fog = new THREE.Fog(SKY, 150, 380);

scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a5a, 2.2));
const sun = new THREE.DirectionalLight(0xffe8c4, 1.9);
sun.position.set(20, 30, 12);
scene.add(sun);

scene.add(createCampus());

const avatar = createAvatar();
avatar.root.position.set(SPAWN.x, 0, SPAWN.z);
avatar.root.rotation.y = SPAWN.facing;
scene.add(avatar.root);

const nameTag = createNameTag(formatName({ displayName: PLACEHOLDER_NAME }, false));
nameTag.sprite.position.y = NAME_TAG_HEIGHT;
avatar.lift.add(nameTag.sprite);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(SPAWN.x, CAMERA_TARGET_HEIGHT + 4.2, SPAWN.z + 9);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(SPAWN.x, CAMERA_TARGET_HEIGHT, SPAWN.z);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 4;
controls.maxDistance = 90;
controls.minPolarAngle = Math.PI * 0.15;
controls.maxPolarAngle = Math.PI * 0.47;
controls.update();

// OrbitControls turns a left-drag into a pan while Shift/Ctrl/Meta is held, and panning is
// disabled, so holding Shift to run would block camera rotation. Swapping the left button to
// PAN for modified presses makes OrbitControls invert it back to rotate. Capture phase runs
// before OrbitControls' own pointerdown listener.
renderer.domElement.addEventListener(
  "pointerdown",
  (e) => {
    const modified = e.shiftKey || e.ctrlKey || e.metaKey;
    controls.mouseButtons.LEFT = modified ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
  },
  { capture: true },
);

let dragging = false;
let sinceDrag = Infinity;
controls.addEventListener("start", () => (dragging = true));
controls.addEventListener("end", () => {
  dragging = false;
  sinceDrag = 0;
});

const input = createInput(isTouch);

let vertical: VerticalState = { height: 0, velocity: 0, grounded: true };
let cameraLift = 0;

const offset = new THREE.Vector3();
const yAxis = new THREE.Vector3(0, 1, 0);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (dt <= 0) return;
  sinceDrag += dt;

  const move = input.read();
  const pos = avatar.root.position;
  const result = stepMovement({ x: pos.x, z: pos.z }, move, controls.getAzimuthalAngle(), dt, WALK_BOUNDS);
  let nx = result.position.x;
  let nz = result.position.z;
  let probe = sampleCampus(nx, nz, vertical.height);
  if (probe.blocked) {
    const alongX = sampleCampus(nx, pos.z, vertical.height);
    const alongZ = sampleCampus(pos.x, nz, vertical.height);
    if (!alongX.blocked) nz = pos.z;
    else if (!alongZ.blocked) nx = pos.x;
    else {
      nx = pos.x;
      nz = pos.z;
    }
    probe = sampleCampus(nx, nz, vertical.height);
  }
  const dx = nx - pos.x;
  const dz = nz - pos.z;
  pos.x = nx;
  pos.z = nz;

  if (result.heading !== null) {
    avatar.root.rotation.y = turnToward(avatar.root.rotation.y, result.heading, TURN_RATE * dt);
  }

  const v = stepVertical(vertical, move.jump, dt, probe.floor);
  vertical = v.state;
  if (v.landed) avatar.land();
  const above = Math.max(0, vertical.height - probe.floor);
  pos.y = probe.floor;
  avatar.animate({ speed: Math.hypot(dx, dz) / dt, height: above, airborne: !vertical.grounded }, dt);

  const desiredLift = probe.floor + above * (vertical.grounded ? 1 : CAMERA_JUMP_FOLLOW);
  const lift = (desiredLift - cameraLift) * Math.min(1, CAMERA_JUMP_SMOOTHING * dt);
  cameraLift += lift;
  camera.position.x += dx;
  camera.position.y += lift;
  camera.position.z += dz;
  controls.target.set(pos.x, CAMERA_TARGET_HEIGHT + cameraLift, pos.z);

  // Swing the camera behind the avatar while walking forward, unless the player recently dragged it.
  if (move.y > 0.1 && !dragging && sinceDrag > AUTO_FOLLOW_DELAY) {
    const behind = avatar.root.rotation.y + Math.PI;
    const delta = wrapAngle(behind - controls.getAzimuthalAngle()) * Math.min(1, AUTO_FOLLOW_RATE * dt);
    offset.subVectors(camera.position, controls.target).applyAxisAngle(yAxis, delta);
    camera.position.copy(controls.target).add(offset);
  }

  controls.update();
  nameTag.update(camera);
  renderer.render(scene, camera);
});

function wrapAngle(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function turnToward(current: number, target: number, maxStep: number) {
  const diff = wrapAngle(target - current);
  return current + Math.sign(diff) * Math.min(Math.abs(diff), maxStep);
}
