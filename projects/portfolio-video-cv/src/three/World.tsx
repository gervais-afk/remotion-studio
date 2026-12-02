// Persistent 3D layer: ONE WebGL context for the whole film. A 525-node
// "knowledge network" morphs from chapter to chapter, driven only by the frame,
// opens by spelling the name, and pulses with the voice and the kick drum.
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {cancelRender, continueRender, delayRender, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Color, Fog, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Vector2} from 'three';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {FPS, type SceneId} from '../story';
import {envAt, HOOK_FRAMES, type Timeline} from '../timeline';
import {EDGES, formation, MILESTONES, N} from './morph';
import {Instrument} from '../Scene3D';

const BG = new Color('#f5f2e9');
const NAVY = new Color('#102e40');
const TEAL = new Color('#17796e');
const SOFT = new Color('#5f8f8a');
export const TRANSITION_LEAD = 14; // frames: morph starts slightly before the cut

type Anchor = {x: number; y: number; s: number; tilt: number; spin: number; edges: number; alpha: number};
// x/y in normalized screen space (-1..1, y up), s = radius as a fraction of the half-height.
const ANCHORS: Record<SceneId, {mobile: Anchor; desktop: Anchor}> = {
  // Mobile: halo behind the portrait, then the free band between the notes and the subtitle card.
  intro: {mobile: {x: 0, y: -0.15, s: 0.36, tilt: 0.25, spin: 0.12, edges: 0.75, alpha: 1},
    desktop: {x: 0.5, y: 0.04, s: 0.52, tilt: 0.25, spin: 0.12, edges: 0.75, alpha: 1}},
  parcours: {mobile: {x: 0.1, y: -0.6, s: 0.3, tilt: 0.35, spin: 0.05, edges: 0.7, alpha: 1},
    desktop: {x: -0.55, y: -0.62, s: 0.36, tilt: 0.3, spin: 0.05, edges: 0.7, alpha: 0.95}},
  portfolio: {mobile: {x: 0, y: -0.12, s: 0.46, tilt: 0.2, spin: 0.08, edges: 0.6, alpha: 0.85},
    desktop: {x: 0.22, y: 0.0, s: 0.62, tilt: 0.2, spin: 0.08, edges: 0.6, alpha: 0.8}},
  k1: {mobile: {x: 0.05, y: -0.6, s: 0.22, tilt: 0.3, spin: 0.1, edges: 0.85, alpha: 0.95},
    desktop: {x: 0.12, y: 0.0, s: 0.46, tilt: 0.3, spin: 0.1, edges: 0.85, alpha: 0.85}},
  archi: {mobile: {x: 0.05, y: -0.6, s: 0.22, tilt: 0.42, spin: 0.09, edges: 1, alpha: 0.95},
    desktop: {x: 0.12, y: -0.02, s: 0.46, tilt: 0.42, spin: 0.09, edges: 1, alpha: 0.85}},
  dataset: {mobile: {x: 0.02, y: -0.6, s: 0.26, tilt: 0.25, spin: 0.03, edges: 0.4, alpha: 0.95},
    desktop: {x: -0.56, y: -0.66, s: 0.3, tilt: 0.25, spin: 0.03, edges: 0.4, alpha: 0.95}},
  cv: {mobile: {x: 0, y: -0.42, s: 0.5, tilt: 0.55, spin: 0.02, edges: 0.55, alpha: 0.7},
    desktop: {x: 0.56, y: -0.02, s: 0.6, tilt: 0.55, spin: 0.02, edges: 0.55, alpha: 0.7}},
  contacts: {mobile: {x: 0.44, y: -0.55, s: 0.15, tilt: 0.3, spin: 0.15, edges: 0.8, alpha: 1},
    desktop: {x: 0.12, y: -0.1, s: 0.34, tilt: 0.3, spin: 0.15, edges: 0.8, alpha: 1}},
};
// The name is spelled flat and centred, across most of the frame width.
const HOOK_ANCHOR: Record<'mobile' | 'desktop', Anchor> = {
  mobile: {x: 0, y: 0, s: 0.46, tilt: 0, spin: 0, edges: 0.1, alpha: 1},
  desktop: {x: 0, y: 0, s: 0.62, tilt: 0, spin: 0, edges: 0.1, alpha: 1},
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixAnchor = (a: Anchor, b: Anchor, t: number): Anchor => ({
  x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t), tilt: lerp(a.tilt, b.tilt, t),
  spin: lerp(a.spin, b.spin, t), edges: lerp(a.edges, b.edges, t), alpha: lerp(a.alpha, b.alpha, t),
});

/** Which chapter we are in, how far the morph into it is, and the local time. */
export function chapterState(frame: number, fps: number, scenes: Timeline['scenes']) {
  const starts = scenes.map((s) => Math.round(s.start * FPS) - TRANSITION_LEAD);
  let index = 0;
  for (let i = 0; i < starts.length; i++) if (frame >= starts[i]) index = i;
  const local = frame - starts[index];
  const progress = spring({frame: local, fps, config: {damping: 200, mass: 1.1, stiffness: 70}, durationInFrames: 42});
  // Bell curve centred on the cut: drives the "fly-through" between chapters.
  const cut = index === 0 ? -999 : starts[index] + TRANSITION_LEAD;
  const bridge = Math.exp(-Math.pow((frame - cut) / 10, 2));
  return {index, local, progress, bridge};
}

/** Opening hook: a tight core bursts into the name (slight overshoot), then relaxes into the intro sphere. */
function hookState(frame: number, fps: number) {
  const form = spring({frame: frame - 4, fps, config: {damping: 13, stiffness: 90, mass: 0.9}});
  const release = spring({frame: frame - (HOOK_FRAMES - 6), fps, config: {damping: 200, stiffness: 80}, durationInFrames: 34});
  return {form, release};
}

/** Samples N points on the rendered word (Manrope ExtraBold), normalized to x ∈ [-1, 1]. */
function sampleWord(word: string): Float32Array {
  const W = 1600, H = 420, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 300px Manrope';
  g.fillText(word, W / 2, H / 2);
  const data = g.getImageData(0, 0, W, H).data;
  const pts: [number, number][] = [];
  // Column-major scan keeps consecutive indices spatially close, so index edges trace the letters.
  // Outline pixels only: 525 points read as crisp letterforms, a filled sampling reads as noise.
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] > 140;
  for (let x = 0; x < W; x += 2) for (let y = 0; y < H; y += 2) {
    if (on(x, y) && (!on(x - 4, y) || !on(x + 4, y) || !on(x, y - 4) || !on(x, y + 4))) pts.push([x, y]);
  }
  let minX = W, maxX = 0;
  for (const [x] of pts) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  const cx = (minX + maxX) / 2, half = (maxX - minX) / 2;
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const [x, y] = pts[Math.floor((i * pts.length) / N)];
    out[i * 3] = (x - cx) / half;
    out[i * 3 + 1] = -(y - H / 2) / half;
    out[i * 3 + 2] = Math.sin(i * 12.9898) * 0.03;
  }
  return out;
}

type NetworkProps = {mobile: boolean; width: number; height: number; timeline: Timeline; word: Float32Array | null};
const Network: React.FC<NetworkProps> = ({mobile, width, height, timeline, word}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scenes = timeline.scenes;
  const {index, local, progress, bridge} = chapterState(frame, fps, scenes);
  const cur = scenes[index];
  const prevId: SceneId | 'scatter' = index === 0 ? 'scatter' : scenes[index - 1].id;
  const level = envAt(timeline.voiceEnv, frame);
  const beat = envAt(timeline.beatEnv, frame);

  const buffers = useMemo(() => ({a: new Float32Array(N * 3), b: new Float32Array(N * 3), p: new Float32Array(N * 3),
    seg: new Float32Array(EDGES.length * 6), col: new Float32Array(EDGES.length * 6)}), []);
  const dummy = useMemo(() => new Object3D(), []);
  const geometry = useMemo(() => new IcosahedronGeometry(1, 1), []);
  const material = useMemo(() => new MeshStandardMaterial({roughness: 0.45, metalness: 0.15, flatShading: true}), []);
  // Built imperatively so instanceColor exists before the shader first compiles.
  const instanced = useMemo(() => {
    const m = new InstancedMesh(geometry, material, N);
    for (let i = 0; i < N; i++) m.setColorAt(i, NAVY);
    m.frustumCulled = false;
    return m;
  }, [geometry, material]);
  const lines = useMemo(() => {
    const g = new LineSegmentsGeometry();
    const m = new LineMaterial({vertexColors: true, linewidth: mobile ? 2.2 : 1.8, transparent: true, depthWrite: false});
    m.resolution = new Vector2(width, height);
    const l = new LineSegments2(g, m);
    l.renderOrder = -1;
    return l;
  }, [mobile, width, height]);

  const orient = mobile ? 'mobile' : 'desktop';
  const p = buffers.p;
  const tCur = local / fps;
  let anchor: Anchor;
  let hookWeight = 0;
  if (index === 0 && word) {
    const {form, release} = hookState(frame, fps);
    formation('scatter', 0, buffers.a);
    formation('intro', tCur, buffers.b);
    for (let i = 0; i < N * 3; i++) {
      const core = buffers.a[i] * 0.08;
      const named = core + (word[i] - core) * form;
      p[i] = named + (buffers.b[i] - named) * release;
    }
    anchor = mixAnchor(HOOK_ANCHOR[orient], ANCHORS.intro[orient], release);
    hookWeight = 1 - release;
  } else {
    // Chapter-local time for the formation functions (previous chapter keeps flowing during the morph).
    const prevStart = index === 0 ? 0 : Math.round(scenes[index - 1].start * FPS);
    formation(prevId, (frame - prevStart) / fps, buffers.a);
    formation(cur.id, tCur, buffers.b);
    for (let i = 0; i < N * 3; i++) p[i] = buffers.a[i] + (buffers.b[i] - buffers.a[i]) * progress;
    const anchorPrev = ANCHORS[index === 0 ? 'intro' : scenes[index - 1].id][orient];
    anchor = mixAnchor(anchorPrev, ANCHORS[cur.id][orient], progress);
  }

  // Camera: fov 32°, distance 10. Convert screen anchor into world units at z = 0.
  const halfH = 10 * Math.tan((32 / 2) * Math.PI / 180);
  const halfW = halfH * (width / height);
  const seconds = frame / fps;
  const scale = anchor.s * halfH * (1 + bridge * 0.55) * (1 + level * 0.03 + beat * 0.035);

  useLayoutEffect(() => {
    const m = instanced;
    const tealSet = new Set(MILESTONES);
    for (let i = 0; i < N; i++) {
      const milestone = cur.id === 'parcours' && tealSet.has(i);
      const accent = i % 9 === 0;
      const base = (accent ? 0.019 : 0.011) * (milestone ? 2.6 : 1) * (1 - 0.4 * hookWeight);
      const pulse = 1 + level * (accent ? 0.6 : 0.2) + beat * (accent ? 0.55 : 0.18);
      dummy.position.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      dummy.scale.setScalar(base * pulse);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, milestone || accent ? TEAL : i % 4 === 0 ? SOFT : NAVY);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;

    // Edges: fade long segments into the background so only local structure reads.
    const tmp = new Color();
    EDGES.forEach(([a, b], k) => {
      const ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2];
      const bx = p[b * 3], by = p[b * 3 + 1], bz = p[b * 3 + 2];
      const len = Math.hypot(bx - ax, by - ay, bz - az);
      const vis = Math.max(0, Math.min(1, 1 - (len - 0.1) / 0.14)) * anchor.edges * (0.75 + level * 0.4 + beat * 0.3) * (1 - hookWeight);
      // LineMaterial has no per-segment alpha: hidden edges collapse to a point instead.
      if (vis < 0.04) buffers.seg.set([ax, ay, az, ax, ay, az], k * 6);
      else buffers.seg.set([ax, ay, az, bx, by, bz], k * 6);
      tmp.copy(BG).lerp(k % 5 === 0 ? TEAL : NAVY, Math.min(1, 0.25 + vis * 0.55));
      buffers.col.set([tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b], k * 6);
    });
    (lines.geometry as LineSegmentsGeometry).setPositions(buffers.seg);
    (lines.geometry as LineSegmentsGeometry).setColors(buffers.col);
  });

  // Wobble scales with the anchor so the flat name stays readable during the hook.
  return <group position={[anchor.x * halfW, anchor.y * halfH, 0]} scale={scale}
    rotation={[anchor.tilt + Math.sin(seconds * 0.23) * 0.05 * (anchor.tilt > 0 ? 1 : 0.2) + bridge * 0.5,
      seconds * anchor.spin + index * 0.7 + bridge * 1.2,
      Math.sin(seconds * 0.17) * 0.04 * (anchor.tilt > 0 ? 1 : 0.2)]}>
    <primitive object={lines}/>
    <primitive object={instanced}/>
    {cur.id === 'contacts' && <group scale={0.46} rotation={[-0.2, 0, 0]}>
      <Instrument seconds={tCur} entrance={progress} bridge={false} dark/>
    </group>}
  </group>;
};

export const World: React.FC<{mobile: boolean; timeline: Timeline}> = ({mobile, timeline}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const scenes = timeline.scenes;
  const {index, progress, bridge} = chapterState(frame, fps, scenes);
  // The hook word needs the real Manrope face: wait for it before any frame is captured.
  const [word, setWord] = useState<Float32Array | null>(null);
  const [handle] = useState(() => delayRender('Points du mot GERVAIS'));
  useEffect(() => {
    document.fonts.load('800 300px Manrope').then(() => setWord(sampleWord('GERVAIS'))).catch(cancelRender);
  }, []);
  // Released only once the canvas below is mounted with the word (it then holds its own render delay).
  useEffect(() => { if (word) continueRender(handle); }, [word, handle]);
  const orient = mobile ? 'mobile' : 'desktop';
  const prev = ANCHORS[index === 0 ? 'intro' : scenes[index - 1].id][orient];
  const alpha = lerp(prev.alpha, ANCHORS[scenes[index].id][orient].alpha, progress);
  const intro = Math.min(1, (frame + 1) / 4);
  const outro = Math.min(1, Math.max(0, (scenes[scenes.length - 1].end * FPS - frame) / 20));
  const fog = useMemo(() => new Fog(BG, 8.6, 14), []);
  // During a cut the network passes in front of the chapter veil (z 4), then returns behind the content.
  return <div aria-hidden className="world-layer" style={{opacity: alpha * intro * outro, zIndex: bridge > 0.15 ? 5 : 0}}>
    {word && <ThreeCanvas width={width} height={height} dpr={1}
      camera={{position: [0, 0, 10], fov: 32, near: 0.1, far: 50}}
      gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}
      onCreated={({gl, scene}) => { gl.setClearColor(0x000000, 0); scene.fog = fog; }}
      style={{position: 'absolute', inset: 0, background: 'transparent'}}>
      <ambientLight intensity={0.9}/>
      <directionalLight position={[-3, 5, 6]} intensity={2}/>
      <directionalLight position={[4, -2, 3]} color="#9fd3cb" intensity={1.2}/>
      <Network mobile={mobile} width={width} height={height} timeline={timeline} word={word}/>
    </ThreeCanvas>}
  </div>;
};
