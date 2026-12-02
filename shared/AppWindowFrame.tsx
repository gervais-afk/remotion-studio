import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface AppWindowFrameProps {
  children: React.ReactNode;
  url?: string;
  title?: string;
  accentColor?: string;
  darkChrome?: boolean;
  tiltDeg?: number;
  enterDelay?: number;
  width?: string | number;
  height?: string | number;
}

/**
 * AppWindowFrame — Cadre navigateur / fenêtre applicative sobre (esprit Taste / Shotcraft)
 * conçu pour encadrer les vraies captures de l'éditeur, du cockpit 3D ou du portail client.
 */
export const AppWindowFrame: React.FC<AppWindowFrameProps> = ({
  children,
  url = 'localhost:8000/editor.html?project=villa-serena',
  title = 'ArchiCam Studio',
  accentColor = '#C89B3C',
  darkChrome = true,
  tiltDeg = 0,
  enterDelay = 0,
  width = '100%',
  height = '100%',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - enterDelay);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.7 },
  });
  const opacity = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const barBg = darkChrome ? '#14221C' : '#EFECE4';
  const barBorder = darkChrome ? 'rgba(200, 155, 60, 0.28)' : 'rgba(20, 34, 28, 0.14)';
  const urlBg = darkChrome ? 'rgba(255, 255, 255, 0.08)' : 'rgba(20, 34, 28, 0.06)';
  const urlText = darkChrome ? 'rgba(245, 242, 235, 0.86)' : '#2A3A32';

  return (
    <div
      style={{
        width,
        height,
        opacity,
        transform: `perspective(1600px) rotateY(${tiltDeg}deg) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
        borderRadius: 18,
        overflow: 'hidden',
        border: `1.5px solid ${barBorder}`,
        boxShadow: '0 28px 70px rgba(10, 18, 15, 0.42)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#0F1814',
      }}
    >
      <div
        style={{
          height: 44,
          backgroundColor: barBg,
          borderBottom: `1px solid ${barBorder}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 18px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#D96B52' }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: accentColor }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#5BA37A' }} />
        </div>
        <div
          style={{
            backgroundColor: urlBg,
            color: urlText,
            fontSize: 13,
            fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
            padding: '5px 18px',
            borderRadius: 8,
            maxWidth: '62%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {url}
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: accentColor,
          }}
        >
          {title}
        </div>
      </div>
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>{children}</div>
    </div>
  );
};
