import * as THREE from "three";

// Natural grass and soil, same palette as the chibi ground (brighter, not neon, not pastel).
const GRASS = [0x7fb34f, 0x89bd57, 0x76a948, 0x93c460].map((c) => new THREE.Color(c));
const SOIL = 0x8a6544;
/** Target grass facet size. Low-poly, and coarse enough for a campus-sized mesh. */
const CELL = 2;
/** Max random height of grass vertices. Flat zones (paths, court, road) stay at 0. */
const BUMP = 0.05;

export interface GroundBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface FlatRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Low-poly grass over a rectangular zone: one flat-shaded mesh, plus a soil
 * slab so the edge reads as a chunk of ground. `flat` rectangles (pavement,
 * the court, the road) are left smooth so overlays don't fight the bumps.
 */
export function createGround(bounds: GroundBounds, flat: FlatRect[]): THREE.Group {
  const group = new THREE.Group();
  const sizeX = bounds.maxX - bounds.minX;
  const sizeZ = bounds.maxZ - bounds.minZ;
  const nx = Math.max(1, Math.round(sizeX / CELL));
  const nz = Math.max(1, Math.round(sizeZ / CELL));
  const cellX = sizeX / nx;
  const cellZ = sizeZ / nz;

  const smooth = (x: number, z: number) =>
    flat.some((r) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ);

  const heightAt = (x: number, z: number) => {
    const onEdge = x <= bounds.minX + 0.001 || x >= bounds.maxX - 0.001 || z <= bounds.minZ + 0.001 || z >= bounds.maxZ - 0.001;
    if (onEdge || smooth(x, z)) return 0;
    return (hash(Math.round(x * 10), Math.round(z * 10)) % 1000) / 1000 * BUMP;
  };

  const positions: number[] = [];
  const colors: number[] = [];
  const tri = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number, color: THREE.Color) => {
    for (const [x, z] of [
      [ax, az],
      [bx, bz],
      [cx, cz],
    ] as const) {
      positions.push(x, heightAt(x, z), z);
      colors.push(color.r, color.g, color.b);
    }
  };

  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const x0 = bounds.minX + i * cellX;
      const z0 = bounds.minZ + j * cellZ;
      const x1 = x0 + cellX;
      const z1 = z0 + cellZ;
      const h = hash(i, j);
      const color = GRASS[h % GRASS.length];
      const alt = GRASS[(h >>> 3) % GRASS.length];
      if (h & 1) {
        tri(x0, z0, x0, z1, x1, z0, color);
        tri(x1, z0, x0, z1, x1, z1, alt);
      } else {
        tri(x0, z0, x0, z1, x1, z1, color);
        tri(x0, z0, x1, z1, x1, z0, alt);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  group.add(new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(sizeX + 3, 1.3, sizeZ + 3),
    new THREE.MeshLambertMaterial({ color: SOIL, flatShading: true }),
  );
  slab.position.set((bounds.minX + bounds.maxX) / 2, -0.68, (bounds.minZ + bounds.maxZ) / 2);
  group.add(slab);

  return group;
}

function hash(x: number, z: number): number {
  let h = (x * 374761393 + z * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
