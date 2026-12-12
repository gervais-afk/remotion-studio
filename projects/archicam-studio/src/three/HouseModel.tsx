import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import houseData from '../generated/house.json';

/**
 * L6 — Maquette 3D paramétrique de la Résidence des Vérandas, construite
 * DIRECTEMENT depuis src/generated/house.json (généré par sync_house_model.mjs
 * depuis le project.json réel de l'atelier) :
 *   - murs en boîtes segmentées autour des ouvertures paramétrées (at/w/h/sill)
 *     — aucune librairie CSG, que de la géométrie exacte ;
 *   - arêtes en trait d'encre (esthétique blueprint) ;
 *   - vitrages translucides, sols par pièce (parquet/carrelage), colonnes,
 *     toitures de véranda depuis les sommets/faces indexés du projet ;
 *   - course solaire = la table NOAA de js/solarStudy.js (extraite du fichier
 *     source, échantillonnée dans house.json) — jamais une courbe inventée.
 *
 * Le rendu est 100 % déterministe : tout est fonction de useCurrentFrame().
 */

export interface HouseWall {
  level: number;
  type: string;
  thick: number;
  from: [number, number];
  to: [number, number];
  openings?: { type: string; at: number; w: number; h: number; sill: number }[];
}

export interface HouseFile {
  config: { wallHeight: number; floorHeight: number };
  levels: { id: number; name: string; elevation: number }[];
  walls: HouseWall[];
  rooms: {
    id: string;
    name: string;
    level: number;
    bounds: { xMin: number; xMax: number; zMin: number; zMax: number };
    floorType: string | null;
    habitable: boolean;
  }[];
  columns: { x: number; z: number; level: number; size: number; base: number; capital: number }[];
  canopies: {
    type: string;
    level: number;
    y: number;
    thick: number;
    vertices: [number, number, number][];
    faces: [number, number, number][];
    color: string;
  }[];
  sun: {
    hourFrom: number;
    hourTo: number;
    points: { hour: number; azimuth: number; altitude: number; warmth: number; dusk: number }[];
  };
}

const HOUSE: HouseFile = houseData as unknown as HouseFile;

const INK = '#14221C';
const PAPER = '#F5F2EB';
const PAPER_WARM = '#EDE8DC';
const GOLD = '#C89B3C';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpolation de la course solaire réelle (table SolarStudy de l'atelier). */
export const solarAt = (hour: number) => {
  const { hourFrom, hourTo, points } = HOUSE.sun;
  const h = Math.max(hourFrom, Math.min(hourTo, hour));
  const t = ((h - hourFrom) / (hourTo - hourFrom)) * (points.length - 1);
  const i = Math.min(points.length - 2, Math.max(0, Math.floor(t)));
  const f = t - i;
  const a = points[i];
  const b = points[i + 1];
  return {
    hour: h,
    azimuth: lerp(a.azimuth, b.azimuth, f),
    altitude: lerp(a.altitude, b.altitude, f),
    warmth: lerp(a.warmth, b.warmth, f),
    dusk: lerp(a.dusk, b.dusk, f),
  };
};

/** 8.5 → « 08H30 » */
export const formatHour = (hour: number): string => {
  const minutes = Math.round(hour * 60);
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return `${hh}H${mm}`;
};

/** Direction unitaire du soleil (azimut depuis le nord, sens horaire) — même
 * convention que js/scene.js (sunLight.position). */
const sunDirection = (azimuthDeg: number, altitudeDeg: number): THREE.Vector3 => {
  const az = (azimuthDeg * Math.PI) / 180;
  const alt = (altitudeDeg * Math.PI) / 180;
  return new THREE.Vector3(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt));
};

const floorColor = (floorType: string | null): string => {
  switch (floorType) {
    case 'parquet':
      return '#D8C49A';
    case 'tile':
      return '#DDDACF';
    case 'terrace':
      return '#CFC9B8';
    default:
      return floorType ? '#E3DECE' : '#E7E2D3';
  }
};

/** Un tronçon de mur (pleine hauteur, allège ou linteau). */
interface WallPiece {
  c: number;
  len: number;
  y0: number;
  y1: number;
}

/** Découpe un mur en boîtes autour de ses ouvertures (sans CSG). */
export const segmentWall = (wall: HouseWall, wallHeight: number): WallPiece[] => {
  const L = Math.hypot(wall.to[0] - wall.from[0], wall.to[1] - wall.from[1]);
  const pieces: WallPiece[] = [];
  const openings = [...(wall.openings ?? [])].sort((a, b) => a.at - b.at);
  let cursor = 0;
  const push = (a: number, b: number, y0: number, y1: number) => {
    if (b - a > 0.02 && y1 - y0 > 0.02) pieces.push({ c: (a + b) / 2, len: b - a, y0, y1 });
  };
  for (const op of openings) {
    const start = Math.max(cursor, Math.min(op.at, L));
    push(cursor, start, 0, wallHeight);
    const end = Math.min(L, start + op.w);
    if (op.sill > 0.02) push(start, end, 0, op.sill);
    const top = op.sill + op.h;
    if (top < wallHeight - 0.02) push(start, end, top, wallHeight);
    cursor = end;
  }
  push(cursor, L, 0, wallHeight);
  return pieces;
};

interface BuiltHouse {
  group: THREE.Group;
  wallGroups: THREE.Group[];
  glazings: THREE.Mesh[];
  roofGroups: THREE.Group[];
  sunDisc: THREE.Mesh;
  sunLight: THREE.DirectionalLight;
}

/** Construit toute la maquette en géométrie impérative (déterministe). */
const buildHouse = (): BuiltHouse => {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: PAPER_WARM, roughness: 0.95, metalness: 0 });
  const edgeMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.5 });
  const glazingMat = new THREE.MeshStandardMaterial({
    color: '#2C4237',
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.4,
  });

  const { wallHeight, floorHeight } = HOUSE.config;
  const wallGroups: THREE.Group[] = [];
  const glazings: THREE.Mesh[] = [];

  HOUSE.walls.forEach((wall, wIdx) => {
    const base = HOUSE.levels.find((l) => l.id === (wall.level ?? 0))?.elevation ?? 0;
    const wg = new THREE.Group();
    wg.position.y = base;
    wg.name = `wall-${wIdx}`;
    const dx = wall.to[0] - wall.from[0];
    const dz = wall.to[1] - wall.from[1];
    const L = Math.hypot(dx, dz);
    const angle = -Math.atan2(dz, dx);
    const ux = dx / L;
    const uz = dz / L;

    segmentWall(wall, wallHeight).forEach((p) => {
      const h = p.y1 - p.y0;
      const geo = new THREE.BoxGeometry(p.len, h, wall.thick);
      const mesh = new THREE.Mesh(geo, wallMat);
      mesh.position.set(wall.from[0] + ux * p.c, (p.y0 + p.y1) / 2, wall.from[1] + uz * p.c);
      mesh.rotation.y = angle;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      wg.add(mesh);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      edges.position.copy(mesh.position);
      edges.rotation.copy(mesh.rotation);
      wg.add(edges);
    });

    (wall.openings ?? []).forEach((op) => {
      if (op.type !== 'window') return;
      const c = op.at + op.w / 2;
      const geo = new THREE.BoxGeometry(op.w, op.h, 0.02);
      const mesh = new THREE.Mesh(geo, glazingMat);
      mesh.position.set(wall.from[0] + ux * c, op.sill + op.h / 2, wall.from[1] + uz * c);
      mesh.rotation.y = angle;
      wg.add(mesh);
      glazings.push(mesh);
    });

    group.add(wg);
    wallGroups.push(wg);
  });

  HOUSE.rooms.forEach((room) => {
    const base = HOUSE.levels.find((l) => l.id === (room.level ?? 0))?.elevation ?? 0;
    const w = room.bounds.xMax - room.bounds.xMin;
    const d = room.bounds.zMax - room.bounds.zMin;
    const geo = new THREE.BoxGeometry(w, 0.06, d);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: floorColor(room.floorType), roughness: 0.9 }),
    );
    mesh.position.set(
      (room.bounds.xMin + room.bounds.xMax) / 2,
      base + 0.03,
      (room.bounds.zMin + room.bounds.zMax) / 2,
    );
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  HOUSE.columns.forEach((col) => {
    const base = HOUSE.levels.find((l) => l.id === (col.level ?? 0))?.elevation ?? 0;
    const geo = new THREE.BoxGeometry(col.size, floorHeight, col.size);
    const mesh = new THREE.Mesh(geo, wallMat);
    mesh.position.set(col.x, base + floorHeight / 2, col.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
    edges.position.copy(mesh.position);
    group.add(edges);
  });

  const roofGroups: THREE.Group[] = [];
  HOUSE.canopies.forEach((canopy) => {
    const rg = new THREE.Group();
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(canopy.vertices.length * 3);
    canopy.vertices.forEach(([x, y, z], i) => {
      positions[i * 3] = x;
      positions[i * 3 + 1] = y + canopy.y;
      positions[i * 3 + 2] = z;
    });
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(canopy.faces.flat());
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: canopy.color ?? '#456754',
        roughness: 0.8,
        side: THREE.DoubleSide,
        flatShading: true,
      }),
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rg.add(mesh);
    group.add(rg);
    roofGroups.push(rg);
  });

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 24, 24),
    new THREE.MeshBasicMaterial({ color: GOLD }),
  );
  group.add(sunDisc);
  const sunLight = new THREE.DirectionalLight(0xfff2df, 1.15);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  const sc = sunLight.shadow.camera;
  sc.left = -18;
  sc.right = 18;
  sc.top = 18;
  sc.bottom = -18;
  sc.near = 0.5;
  sc.far = 90;
  sunLight.shadow.bias = -0.0005;
  group.add(sunLight);
  group.add(sunLight.target);

  return { group, wallGroups, glazings, roofGroups, sunDisc, sunLight };
};

export interface HouseSceneProps {
  /** heure solaire (8 → 19) — interpolée depuis la table réelle */
  hour?: number;
  /** progression d'extrusion des murs (0 → 1), 1 par défaut */
  elevationProgress?: number;
  /** caméra : étude solaire (¾ stable) ou révélation (grande orbite) */
  cameraMode?: 'sun' | 'reveal';
}

const SUN_RADIUS = 38;

/** Caméra + fond de ciel, mutés de façon déterministe à chaque frame. */
const SceneSync: React.FC<{ hour: number; cameraMode: 'sun' | 'reveal'; frame: number }> = ({
  hour,
  cameraMode,
  frame,
}) => {
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera as THREE.PerspectiveCamera);

  const sun = solarAt(hour);
  scene.background = new THREE.Color(PAPER).lerp(new THREE.Color('#E8D3AE'), sun.dusk * 0.85);

  if (cameraMode === 'sun') {
    const drift = Math.sin(frame / 140) * 1.6;
    camera.position.set(15.5 + drift, 10.5, 17.5 + drift * 0.5);
    camera.lookAt(0, 1.8, 1.5);
  } else {
    const t = clamp01(frame / 450);
    const az = lerp(-1.15, 0.55, t);
    const radius = lerp(21, 13.5, t);
    const height = lerp(5.5, 10.5, t);
    camera.position.set(Math.sin(az) * radius, height, Math.cos(az) * radius);
    camera.lookAt(0, 2.2, 1.5);
  }
  camera.updateProjectionMatrix();
  return null;
};

/** Contenu R3F — tout est piloté par useCurrentFrame (déterministe). */
const HouseSceneContent: React.FC<HouseSceneProps> = ({ hour = 13, elevationProgress = 1, cameraMode = 'sun' }) => {
  const frame = useCurrentFrame();
  const built = useMemo(buildHouse, []);

  const sun = solarAt(hour);
  const dir = sunDirection(sun.azimuth, sun.altitude).multiplyScalar(SUN_RADIUS);
  built.sunDisc.position.copy(dir);
  built.sunLight.position.copy(dir);
  built.sunLight.target.position.set(0, 0, 0);
  built.sunLight.color.copy(new THREE.Color('#FFF6E7').lerp(new THREE.Color('#FFB25E'), sun.warmth));
  built.sunLight.intensity = 0.35 + clamp01((sun.altitude + 2) / 14) * 1.05;
  (built.sunDisc.material as THREE.MeshBasicMaterial).color.copy(
    new THREE.Color('#FFE9C4').lerp(new THREE.Color(GOLD), sun.warmth),
  );

  built.wallGroups.forEach((wg, i) => {
    const stagger = clamp01((elevationProgress * 1.35 - i * 0.028) / 1);
    wg.scale.y = Math.max(0.001, stagger);
  });
  built.glazings.forEach((g) => {
    (g.material as THREE.MeshStandardMaterial).opacity = 0.4 * clamp01((elevationProgress - 0.75) / 0.25);
  });
  built.roofGroups.forEach((rg) => {
    rg.scale.setScalar(Math.max(0.001, clamp01((elevationProgress - 0.86) / 0.14)));
  });

  return (
    <>
      <primitive object={built.group} />
      <ambientLight intensity={0.55} color={'#F3EEE2'} />
      <hemisphereLight intensity={0.35} color={'#F5F2EB'} groundColor={'#C9C2AF'} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0.5]} receiveShadow>
        <circleGeometry args={[34, 48]} />
        <meshStandardMaterial color={PAPER} roughness={1} />
      </mesh>
      <SceneSync hour={hour} cameraMode={cameraMode} frame={frame} />
    </>
  );
};

/** Scène autonome prête à monter dans un ThreeCanvas. */
export const HouseThreeScene: React.FC<
  HouseSceneProps & { width: number; height: number; style?: React.CSSProperties }
> = ({ width, height, style, ...sceneProps }) => (
  <ThreeCanvas
    width={width}
    height={height}
    style={style}
    shadows
    gl={{ antialias: true }}
    camera={{ fov: 38, position: [15.5, 10.5, 17.5], near: 0.1, far: 140 }}
  >
    <HouseSceneContent {...sceneProps} />
  </ThreeCanvas>
);
