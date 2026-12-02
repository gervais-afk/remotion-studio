// Deterministic point formations for the persistent 3D "knowledge network".
// Every formation has N points; neighbouring indices stay spatially close so
// fixed index-based edges read as a coherent structure in each chapter.
import type {SceneId} from '../story';

export const N = 525; // K1 corpus size: the network literally is the corpus.
export const EDGE_OFFSETS = [1, 21];
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export const mulberry = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Static = Float32Array;
const make = (fill: (i: number, out: Float32Array) => void): Static => {
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) fill(i, out);
  return out;
};
const set = (out: Float32Array, i: number, x: number, y: number, z: number) => {
  out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
};

const fib = (i: number, count: number) => {
  const y = 1 - (i / (count - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const a = i * GOLDEN;
  return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
};

const scatterRand = mulberry(7);
const scatter = make((i, o) => {
  const [x, y, z] = fib(i, N);
  const d = 2.6 + scatterRand() * 2.2;
  set(o, i, x * d, y * d, z * d - 1.5);
});

const sphere = make((i, o) => { const [x, y, z] = fib(i, N); set(o, i, x, y, z); });

// Career helix: 4 turns along X, milestones at quarters.
export const MILESTONES = [40, 170, 300, 450];
const helix = make((i, o) => {
  const u = i / (N - 1);
  const a = u * TAU * 4;
  set(o, i, (u - 0.5) * 2.4, Math.cos(a) * 0.32, Math.sin(a) * 0.32);
});

// Three project clusters (K1 / Archi / Dataset).
const clusters = make((i, o) => {
  const c = Math.floor(i / 175), j = i % 175;
  const [x, y, z] = fib(j, 175);
  set(o, i, (c - 1) * 0.95 + x * 0.36, y * 0.36 + (c === 1 ? 0.12 : -0.06), z * 0.36);
});

// K1 graph: seven communities of documents, filled balls.
const k1Rand = mulberry(42);
const k1Centers = Array.from({length: 7}, (_, c) => {
  const a = c * GOLDEN * 2.1;
  return [Math.cos(a) * 0.62, ((c % 3) - 1) * 0.36, Math.sin(a) * 0.62] as const;
});
const k1 = make((i, o) => {
  const c = Math.floor((i / N) * 7), j = i - Math.floor((c * N) / 7), count = Math.ceil(N / 7);
  const [x, y, z] = fib(j % count, count);
  const r = 0.12 + Math.cbrt(k1Rand()) * 0.2;
  const [cx, cy, cz] = k1Centers[c];
  set(o, i, cx + x * r, cy + y * r, cz + z * r);
});

// Archi: wireframe building. Points walk along the edges of 3 stacked volumes.
const buildingEdges: [number[], number[]][] = [];
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  const c = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
  [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
    .forEach(([a, b]) => buildingEdges.push([c[a], c[b]]));
};
box(-0.8, 0.8, -0.7, -0.15, -0.45, 0.45);
box(-0.8, 0.25, -0.15, 0.4, -0.45, 0.45);
box(-0.8, -0.2, 0.4, 0.85, -0.45, 0.2);
const edgeLen = buildingEdges.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
const totalLen = edgeLen.reduce((s, l) => s + l, 0);
const building = make((i, o) => {
  let d = (i / N) * totalLen, e = 0;
  while (e < edgeLen.length - 1 && d > edgeLen[e]) d -= edgeLen[e++];
  const [a, b] = buildingEdges[e], t = d / edgeLen[e];
  set(o, i, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
});
// Same building flattened on the ground: the "plan" before extrusion.
const plan = make((i, o) => set(o, i, building[i * 3], -0.7, building[i * 3 + 2]));

// CV: ordered grid of 21 × 25 "cards".
const grid = make((i, o) => {
  const col = i % 21, row = Math.floor(i / 21);
  set(o, i, (col / 20 - 0.5) * 1.9, (row / 24 - 0.5) * 1.5, 0);
});

// Contact: a double ring, echo of the original instrument rings.
const ring = make((i, o) => {
  const u = i / N, a = u * TAU * 2;
  const r = 0.95 + 0.06 * Math.sin(u * TAU * 3);
  set(o, i, Math.cos(a) * r, Math.sin(a) * r, Math.sin(a * 3) * 0.06);
});

const pipeRand = mulberry(99);
const pipeJitter = Array.from({length: N}, () => [pipeRand() - 0.5, pipeRand() - 0.5, pipeRand()] as const);

/** Positions for a chapter at local time `t` (seconds inside the chapter). */
export function formation(id: SceneId | 'scatter', t: number, out: Float32Array): Float32Array {
  switch (id) {
    case 'scatter': out.set(scatter); break;
    case 'intro': out.set(sphere); break;
    case 'parcours': out.set(helix); break;
    case 'portfolio': out.set(clusters); break;
    case 'k1': out.set(k1); break;
    case 'archi': {
      // Plan on the ground, then extrusion floor by floor (0.6 s → 4 s).
      const k = Math.min(1, Math.max(0, (t - 0.6) / 3.4));
      const e = 1 - Math.pow(1 - k, 3);
      for (let i = 0; i < N * 3; i++) out[i] = plan[i] + (building[i] - plan[i]) * e;
      break;
    }
    case 'dataset': {
      // Data flowing through a pipeline: CSV → models → notebook.
      for (let i = 0; i < N; i++) {
        const [jx, jy, ph] = pipeJitter[i];
        const u = ((i / N) + t * 0.06 + ph * 0.02) % 1;
        const x = (u - 0.5) * 2.4;
        const squeeze = 0.35 + 0.65 * Math.abs(Math.cos(u * Math.PI * 2)); // narrows at the "model" stage
        const y = Math.sin(u * TAU) * 0.18 + jy * 0.3 * squeeze;
        const z = jx * 0.3 * squeeze;
        set(out, i, x, y, z);
      }
      break;
    }
    case 'cv': {
      for (let i = 0; i < N; i++) {
        const x = grid[i * 3], y = grid[i * 3 + 1];
        set(out, i, x, y, Math.sin(x * 3 + t * 1.4) * Math.cos(y * 2.5 + t * 0.9) * 0.12);
      }
      break;
    }
    case 'contacts': out.set(ring); break;
  }
  return out;
}

/** Fixed edge list (pairs of indices), shared by all formations. */
export const EDGES: [number, number][] = [];
for (let i = 0; i < N; i++) for (const k of EDGE_OFFSETS) if (i + k < N) EDGES.push([i, i + k]);
