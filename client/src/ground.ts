import * as THREE from "three";

// Natural grass, path and soil colours, kept brighter than the first pass (not neon, not pastel).
const GRASS = [0x7fb34f, 0x89bd57, 0x76a948, 0x93c460].map((c) => new THREE.Color(c));
const PATH = [0xd6c39b, 0xcdb990, 0xdccaa4].map((c) => new THREE.Color(c));
const SOIL = 0x8a6544;
/** Ground cells per metre side; 1 m facets read as low-poly from the follow camera. */
const CELL = 1;
/** Max random height of grass vertices, small enough that feet still look planted at y = 0. */
const BUMP = 0.06;
const PATH_HALF_WIDTH = 1.5;

/**
 * Flat-shaded low-poly ground: one mesh (one draw call) whose grass vertices
 * are nudged up slightly so each triangle catches the light differently. A
 * beveled soil slab underneath gives the map a chunky edge.
 */
export function createGround(size: number): THREE.Group {
  const group = new THREE.Group();
  const half = size / 2;
  const n = Math.round(size / CELL);

  const heightAt = (x: number, z: number) => {
    const onEdge = Math.abs(x) >= half - 0.001 || Math.abs(z) >= half - 0.001;
    if (onEdge || isPath(x, z)) return 0;
    return (hash(Math.round(x * 10), Math.round(z * 10)) % 1000) / 1000 * BUMP;
  };

  const positions: number[] = [];
  const colors: number[] = [];
  const tri = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number, color: THREE.Color) => {
    for (const [x, z] of [[ax, az], [bx, bz], [cx, cz]]) {
      positions.push(x, heightAt(x, z), z);
      colors.push(color.r, color.g, color.b);
    }
  };

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x0 = -half + i * CELL;
      const z0 = -half + j * CELL;
      const x1 = x0 + CELL;
      const z1 = z0 + CELL;
      const cx = x0 + CELL / 2;
      const cz = z0 + CELL / 2;
      const palette = isPath(cx, cz) ? PATH : GRASS;
      const h = hash(i, j);
      // Alternate the diagonal so the facets don't line up into stripes.
      if (h & 1) {
        tri(x0, z0, x0, z1, x1, z0, palette[h % palette.length]);
        tri(x1, z0, x0, z1, x1, z1, palette[(h >>> 3) % palette.length]);
      } else {
        tri(x0, z0, x0, z1, x1, z1, palette[h % palette.length]);
        tri(x0, z0, x1, z1, x1, z0, palette[(h >>> 3) % palette.length]);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const surface = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  group.add(surface);

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(size, 1.2, size),
    new THREE.MeshLambertMaterial({ color: SOIL, flatShading: true }),
  );
  // Kept just below y = 0 so its top doesn't z-fight with the flat path triangles.
  slab.position.y = -0.61;
  group.add(slab);

  return group;
}

function isPath(x: number, z: number) {
  return Math.abs(x) < PATH_HALF_WIDTH || Math.abs(z) < PATH_HALF_WIDTH;
}

function hash(x: number, z: number): number {
  let h = (x * 374761393 + z * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
