import * as THREE from "three";

const GRASS = [0x6abe4a, 0x62b443, 0x72c552, 0x5daa3f].map((c) => new THREE.Color(c));
const PATH = [0xc9b48a, 0xc2ad82].map((c) => new THREE.Color(c));
const DIRT = new THREE.Color(0x7a5534);

/**
 * Flat voxel ground: one 1×1 m block per tile, drawn as a single InstancedMesh
 * (one draw call) so it stays cheap on mobile GPUs.
 */
export function createGround(size: number): THREE.Group {
  const group = new THREE.Group();
  const half = size / 2;
  const count = size * size;

  const top = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshLambertMaterial(),
    count,
  );
  const matrix = new THREE.Matrix4();
  let i = 0;
  for (let gx = 0; gx < size; gx++) {
    for (let gz = 0; gz < size; gz++) {
      const x = gx - half + 0.5;
      const z = gz - half + 0.5;
      matrix.setPosition(x, -0.5, z);
      top.setMatrixAt(i, matrix);
      top.setColorAt(i, pickColor(x, z, gx, gz));
      i++;
    }
  }
  top.instanceMatrix.needsUpdate = true;
  if (top.instanceColor) top.instanceColor.needsUpdate = true;
  group.add(top);

  // Dirt slab under the grass so the map edge reads as a chunky voxel block.
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(size, 2, size),
    new THREE.MeshLambertMaterial({ color: DIRT }),
  );
  base.position.y = -2;
  group.add(base);

  return group;
}

function pickColor(x: number, z: number, gx: number, gz: number): THREE.Color {
  const onPath = Math.abs(x) < 1.5 || Math.abs(z) < 1.5;
  const h = hash(gx, gz);
  if (onPath) return PATH[h % PATH.length];
  return GRASS[h % GRASS.length];
}

function hash(x: number, z: number): number {
  let h = (x * 374761393 + z * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
