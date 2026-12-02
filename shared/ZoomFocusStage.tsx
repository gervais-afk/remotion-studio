import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

export interface ZoomFocusStageProps {
  children: React.ReactNode;
  startFrame: number;
  holdEndFrame: number;
  exitEndFrame: number;
  targetScale?: number;
  /** Pourcentage horizontal (0–100) du point à zoomer */
  focusX?: number;
  /** Pourcentage vertical (0–100) du point à zoomer */
  focusY?: number;
  /** Assombrissement périphérique subtil pendant le zoom (0–0.6) */
  spotlightDim?: number;
}

/**
 * ZoomFocusStage — Primitive inspirée de video-shotcraft :
 * zoome de façon fluide vers une zone précise de l'interface (panneau Cotes, 2D+3D, bouton APS…)
 * avec focalisation lumineuse, puis revient proprement en plan large.
 */
export const ZoomFocusStage: React.FC<ZoomFocusStageProps> = ({
  children,
  startFrame,
  holdEndFrame,
  exitEndFrame,
  targetScale = 1.65,
  focusX = 50,
  focusY = 50,
  spotlightDim = 0.28,
}) => {
  const frame = useCurrentFrame();
  const zoomInEnd = Math.min(holdEndFrame, startFrame + 24);

  let progress = 0;
  if (frame >= startFrame && frame < zoomInEnd) {
    progress = interpolate(frame, [startFrame, zoomInEnd], [0, 1], {
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  } else if (frame >= zoomInEnd && frame <= holdEndFrame) {
    progress = 1;
  } else if (frame > holdEndFrame && frame < exitEndFrame) {
    progress = interpolate(frame, [holdEndFrame, exitEndFrame], [1, 0], {
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  const scale = interpolate(progress, [0, 1], [1, targetScale]);
  const dimOpacity = interpolate(progress, [0, 1], [0, spotlightDim]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transformOrigin: `${focusX}% ${focusY}%`,
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
      {dimOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `radial-gradient(circle at ${focusX}% ${focusY}%, transparent 22%, rgba(10, 18, 15, ${dimOpacity}) 74%)`,
          }}
        />
      )}
    </div>
  );
};
