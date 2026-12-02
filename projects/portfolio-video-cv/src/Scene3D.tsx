import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {DoubleSide} from 'three';

export type Scene3DProps = {
  variant: 'intro' | 'bridge' | 'contact';
  mobile?: boolean;
  /** Overall layer opacity. Mount before the text; the parent controls its lifetime. */
  opacity?: number;
};

const LIGHT = '#f2eddf';
const INK = '#1d4a5c';
const TEAL = '#428f89';
const NAVY = '#102e40';
const TAU = Math.PI * 2;

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// WebGL 1 GLSL: a restrained cosine palette, not a full-spectrum rainbow.
const fragmentShader = `
  precision highp float;
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float radius = length(p);
    float wave = 0.5 + 0.5 * cos(6.2831853 *
      (radius * 1.25 - uTime * 0.045 + p.x * 0.12));
    vec3 navy = vec3(0.063, 0.180, 0.251);
    vec3 teal = vec3(0.259, 0.561, 0.537);
    vec3 ivory = vec3(0.949, 0.929, 0.875);
    vec3 color = mix(navy, teal, 0.32 + wave * 0.50);
    color = mix(color, ivory, pow(wave, 5.0) * 0.26);
    float halo = exp(-5.0 * pow(radius - 0.42, 2.0));
    float feather = 1.0 - smoothstep(0.45, 0.98, radius);
    float alpha = feather * (0.035 + halo * 0.11) * uStrength;
    gl_FragColor = vec4(color, alpha);
  }
`;

// Fixed spherical construction: no random seeds, clocks, textures or network assets.
const nodes = Array.from({length: 18}, (_, index) => {
  const y = 1 - (index / 17) * 2;
  const radius = Math.sqrt(1 - y * y);
  const angle = index * Math.PI * (3 - Math.sqrt(5));
  return [
    Math.cos(angle) * radius * 1.48,
    y * 1.48,
    Math.sin(angle) * radius * 1.48,
  ] as [number, number, number];
});

const connections = new Float32Array(
  nodes.flatMap((point, index) => {
    const next = nodes[(index + 5) % nodes.length];
    return [...point, ...next];
  }),
);

export const Instrument: React.FC<{seconds: number; entrance: number; bridge: boolean; dark?: boolean}> = ({
  seconds, entrance, bridge, dark = false,
}) => {
  // On the ivory film background, ivory strokes vanish: the dark variant swaps them for ink.
  const IVORY = dark ? INK : LIGHT;
  return (
  <group
    rotation={[
      0.22 + Math.sin(seconds * 0.21) * 0.09,
      seconds * (bridge ? 0.28 : 0.09) + (1 - entrance) * 0.5,
      -0.18 + Math.sin(seconds * 0.17) * 0.06,
    ]}
    scale={0.88 + entrance * 0.12}
  >
    <mesh rotation={[Math.PI / 2.5, 0.18, 0]}>
      <torusGeometry args={[1.94, 0.013, 6, 128]}/>
      <meshBasicMaterial color={IVORY} transparent opacity={0.8}/>
    </mesh>
    <mesh rotation={[0.18, Math.PI / 2.8, 0.6]}>
      <torusGeometry args={[1.78, 0.009, 6, 128]}/>
      <meshBasicMaterial color={TEAL} transparent opacity={0.8}/>
    </mesh>
    <mesh rotation={[0.7, -0.4, -0.5]}>
      <torusGeometry args={[2.15, 0.007, 6, 128, TAU * 0.83]}/>
      <meshBasicMaterial color={IVORY} transparent opacity={0.42}/>
    </mesh>
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[connections, 3]}/>
      </bufferGeometry>
      <lineBasicMaterial color={TEAL} transparent opacity={0.25} depthWrite={false}/>
    </lineSegments>
    {nodes.map((point, index) => (
      <mesh key={index} position={point}>
        <sphereGeometry args={[index % 4 === 0 ? 0.045 : 0.026, 10, 8]}/>
        <meshBasicMaterial color={index % 4 === 0 ? IVORY : TEAL}/>
      </mesh>
    ))}
    <mesh rotation={[0.36, seconds * -0.15, 0.2]}>
      <octahedronGeometry args={[0.76, 0]}/>
      <meshStandardMaterial
        color={NAVY} roughness={0.48} metalness={0.32}
        transparent opacity={0.72} flatShading
      />
    </mesh>
    <mesh rotation={[0.36, seconds * -0.15, 0.2]} scale={1.015}>
      <octahedronGeometry args={[0.76, 0]}/>
      <meshBasicMaterial color={IVORY} wireframe transparent opacity={0.46}/>
    </mesh>
    {Array.from({length: 24}, (_, index) => {
      const angle = (index / 24) * TAU;
      return (
        <mesh
          key={index}
          position={[Math.cos(angle) * 2.3, Math.sin(angle) * 2.3, 0]}
          rotation={[0, 0, angle]}
        >
          <boxGeometry args={[index % 6 === 0 ? 0.12 : 0.045, 0.009, 0.009]}/>
          <meshBasicMaterial color={IVORY} transparent opacity={index % 6 === 0 ? 0.6 : 0.22}/>
        </mesh>
      );
    })}
  </group>
  );
};

/**
 * Transparent decorative layer, sized to the current Remotion composition.
 * All motion uses the local Sequence frame, including on nonsequential renders.
 * For a <= 1s bridge, wrap this in a Sequence and animate its parent wipe/opacity.
 */
const IVORY = LIGHT;
export const Scene3D: React.FC<Scene3DProps> = ({variant, mobile = false, opacity}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const seconds = frame / fps;
  const bridge = variant === 'bridge';
  const progress = Math.max(0, Math.min(1, seconds / (bridge ? 0.75 : 1.1)));
  const entrance = 1 - Math.pow(1 - progress, 3);
  const aspect = width / height;
  const visibleWidth = 8 * aspect;
  const x = bridge ? 0 : mobile ? visibleWidth * 0.16 : visibleWidth * 0.26;
  const y = bridge ? 0 : mobile ? (variant === 'contact' ? 1.4 : -0.65) : 0;
  const scale = bridge ? (mobile ? 0.76 : 1.18) : mobile ? 0.68 : 1.02;
  const layerOpacity = opacity ?? (bridge ? 0.85 : variant === 'intro' ? 0.34 : 0.24);
  const uniforms = useMemo(() => ({
    uTime: {value: 0},
    uStrength: {value: 1},
  }), []);
  uniforms.uTime.value = seconds;
  uniforms.uStrength.value = bridge ? 1 : 0.75;

  return (
    <div aria-hidden style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden',
      opacity: layerOpacity,
    }}>
      <ThreeCanvas
        width={width}
        height={height}
        orthographic
        camera={{position: [0, 0, 12], zoom: height / 8, near: 0.1, far: 50}}
        dpr={1}
        gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}
        onCreated={({gl}) => gl.setClearColor(0x000000, 0)}
        style={{position: 'absolute', inset: 0, background: 'transparent', pointerEvents: 'none'}}
      >
        <ambientLight intensity={1.1}/>
        <directionalLight position={[-3, 5, 6]} color={IVORY} intensity={2.2}/>
        <directionalLight position={[4, -2, 3]} color={TEAL} intensity={1.4}/>
        <group position={[x, y, 0]} scale={scale}>
          <mesh position={[0, 0, -3]}>
            <planeGeometry args={[8, 8]}/>
            <shaderMaterial
              uniforms={uniforms}
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              transparent depthWrite={false} side={DoubleSide} toneMapped={false}
            />
          </mesh>
          <Instrument seconds={seconds} entrance={entrance} bridge={bridge}/>
        </group>
      </ThreeCanvas>
    </div>
  );
};
