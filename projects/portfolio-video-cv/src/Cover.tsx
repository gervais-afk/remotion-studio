// LinkedIn post image (4:5, 1080×1350): same visual system as the film —
// ivory paper, navy ink, teal accents, the 525-node knowledge network behind the portrait.
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, Img, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Color, Fog, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Vector2} from 'three';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import profile from './generated/profile.json';
import {EDGES, formation, N} from './three/morph';

const BG = new Color('#f5f2e9'), NAVY = new Color('#102e40'), TEAL = new Color('#17796e'), SOFT = new Color('#5f8f8a');

/** Static sphere of the 525-node network (the film's intro formation). */
const Sphere: React.FC<{width: number; height: number}> = ({width, height}) => {
  const pos = useMemo(() => formation('intro', 0, new Float32Array(N * 3)), []);
  const mesh = useMemo(() => {
    const m = new InstancedMesh(new IcosahedronGeometry(1, 1), new MeshStandardMaterial({roughness: 0.45, metalness: 0.15, flatShading: true}), N);
    const d = new Object3D();
    for (let i = 0; i < N; i++) {
      const accent = i % 9 === 0;
      d.position.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      d.scale.setScalar(accent ? 0.022 : 0.012);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, accent ? TEAL : i % 4 === 0 ? SOFT : NAVY);
    }
    return m;
  }, [pos]);
  const lines = useMemo(() => {
    const seg: number[] = [], col: number[] = [], tmp = new Color();
    EDGES.forEach(([a, b], k) => {
      // Same rule as the film: only short, local links are drawn.
      if (Math.hypot(pos[b * 3] - pos[a * 3], pos[b * 3 + 1] - pos[a * 3 + 1], pos[b * 3 + 2] - pos[a * 3 + 2]) > 0.22) return;
      seg.push(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2], pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]);
      tmp.copy(BG).lerp(k % 5 === 0 ? TEAL : NAVY, 0.55);
      col.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
    });
    const g = new LineSegmentsGeometry();
    g.setPositions(seg); g.setColors(col);
    const m = new LineMaterial({vertexColors: true, linewidth: 2, transparent: true, depthWrite: false});
    m.resolution = new Vector2(width, height);
    const l = new LineSegments2(g, m);
    l.renderOrder = -1;
    return l;
  }, [pos, width, height]);
  useLayoutEffect(() => { mesh.instanceMatrix.needsUpdate = true; }, [mesh]);
  return <group position={[0, -0.42, 0]} scale={1.58} rotation={[0.28, 0.9, -0.1]}>
    <primitive object={lines}/><primitive object={mesh}/>
  </group>;
};

export const Cover: React.FC = () => {
  const width = 1080, height = 1350;
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Polices de la vignette'));
  useEffect(() => {
    Promise.all([document.fonts.load('600 40px Manrope'), document.fonts.load('italic 400 60px Newsreader')])
      .then(() => setReady(true)).catch(cancelRender);
  }, []);
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  const fog = useMemo(() => new Fog(BG, 8.6, 14), []);
  return <AbsoluteFill className="cover">
    <style>{`
      @font-face {font-family: Manrope; src: url('${staticFile('fonts/manrope-latin.woff2')}') format('woff2'); font-weight: 200 800; font-style: normal; font-display: block;}
      @font-face {font-family: Newsreader; src: url('${staticFile('fonts/newsreader-latin-italic.woff2')}') format('woff2'); font-weight: 200 800; font-style: italic; font-display: block;}
    `}</style>
    <div className="cover-ring"/>
    {ready && <ThreeCanvas width={width} height={height} dpr={1}
      camera={{position: [0, 0, 10], fov: 32, near: 0.1, far: 50}}
      gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}
      onCreated={({gl, scene}) => { gl.setClearColor(0x000000, 0); scene.fog = fog; }}
      style={{position: 'absolute', inset: 0}}>
      <ambientLight intensity={0.9}/>
      <directionalLight position={[-3, 5, 6]} intensity={2}/>
      <directionalLight position={[4, -2, 3]} color="#9fd3cb" intensity={1.2}/>
      <Sphere width={width} height={height}/>
    </ThreeCanvas>}

    <header className="cover-top">
      <div className="cover-brand"><b>KG</b><span>KOA GERVAIS / IA & DATA</span></div>
      <div className="cover-play"><i/>CV ANIMÉ · 53 s</div>
    </header>

    <section className="cover-title">
      <div className="cover-eyebrow">IA APPLIQUÉE / DATA / CAMEROUN</div>
      <h1>Des données aux<br/><em>solutions utiles.</em></h1>
    </section>

    <figure className="cover-portrait">
      <Img src={staticFile('images/cv_portrait.jpg')}/>
      <figcaption><strong>{profile.identity.name}</strong><span>{profile.cv.fr.title}</span></figcaption>
    </figure>

    <section className="cover-projects">
      {[['01', 'K1-MathInfo', 'Recherche documentaire'], ['02', 'Archi Cam AI', 'IA × génie civil'], ['03', 'Dataset Automator', 'Automatisation data']]
        .map(([n, name, what]) => <div key={n}><span>{n}</span><strong>{name}</strong><small>{what}</small></div>)}
    </section>

    <footer className="cover-foot"><span>portfolio-gervais.vercel.app</span><span>Opportunités · missions · collaborations</span></footer>
  </AbsoluteFill>;
};
