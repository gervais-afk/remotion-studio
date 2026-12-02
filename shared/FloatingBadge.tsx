import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface FloatingBadgeProps {
  label: string;
  sublabel?: string;
  accentColor?: string;
  delayInFrames?: number;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  offsetX?: number;
  offsetY?: number;
}

export const FloatingBadge: React.FC<FloatingBadgeProps> = ({
  label,
  sublabel = 'REMOTION STUDIO',
  accentColor = '#C89B3C',
  delayInFrames = 0,
  position = 'top-right',
  offsetX = 40,
  offsetY = 35,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const adjustedFrame = Math.max(0, frame - delayInFrames);
  const springProgress = spring({
    frame: adjustedFrame,
    fps,
    config: { damping: 12, mass: 0.5, stiffness: 110 },
  });

  const opacity = interpolate(adjustedFrame, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const floatOffset = Math.sin((frame / fps) * Math.PI * 1.5) * 5;
  const pulseFactor = (Math.sin((frame / fps) * Math.PI * 2) + 1) / 2;
  const glowRadius = interpolate(pulseFactor, [0, 1], [8, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const borderOpacity = interpolate(pulseFactor, [0, 1], [0.25, 0.65], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (frame < delayInFrames) return null;

  const posStyle: React.CSSProperties = { position: 'absolute', zIndex: 85, pointerEvents: 'none' };
  if (position === 'top-left') { posStyle.top = offsetY; posStyle.left = offsetX; }
  else if (position === 'top-right') { posStyle.top = offsetY; posStyle.right = offsetX; }
  else if (position === 'bottom-left') { posStyle.bottom = offsetY; posStyle.left = offsetX; }
  else { posStyle.bottom = offsetY; posStyle.right = offsetX; }

  return (
    <div
      style={{
        ...posStyle,
        opacity,
        transform: `scale(${springProgress}) translateY(${floatOffset}px)`,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 20px',
        borderRadius: '16px',
        backgroundColor: 'rgba(15, 25, 21, 0.84)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        borderTop: `1.5px solid rgba(255, 255, 255, ${borderOpacity})`,
        boxShadow: `0 12px 32px rgba(0,0,0,0.45), 0 0 ${glowRadius}px ${accentColor}44`,
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 700, letterSpacing: '0.02em' }}>
          {label}
        </span>
        <span style={{ color: accentColor, fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '2px' }}>
          {sublabel}
        </span>
      </div>
      <div
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: accentColor,
          boxShadow: `0 0 8px ${accentColor}`,
          marginLeft: '4px',
          transform: `scale(${1 + 0.25 * Math.sin(frame * 0.2)})`,
        }}
      />
    </div>
  );
};
