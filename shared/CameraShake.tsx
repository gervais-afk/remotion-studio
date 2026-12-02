import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

interface CameraShakeProps {
  children: React.ReactNode;
  triggerFrames?: number[];
  intensity?: number;
  durationInFrames?: number;
}

export const CameraShake: React.FC<CameraShakeProps> = ({
  children,
  triggerFrames = [],
  intensity = 2.5,
  durationInFrames = 10,
}) => {
  const frame = useCurrentFrame();

  let offsetX = 0;
  let offsetY = 0;

  for (const trigger of triggerFrames) {
    if (frame >= trigger && frame < trigger + durationInFrames) {
      const elapsed = frame - trigger;
      const decay = interpolate(elapsed, [0, durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      offsetX += Math.sin(elapsed * 1.8) * intensity * decay;
      offsetY += Math.cos(elapsed * 2.2) * (intensity * 0.7) * decay;
    }
  }

  return (
    <div style={{ width: '100%', height: '100%', transform: `translate(${offsetX}px, ${offsetY}px)` }}>
      {children}
    </div>
  );
};
