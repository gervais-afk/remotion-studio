import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

export interface BlueprintSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w?: number;
}

export interface BlueprintRevealProps {
  /** Durée de tracé des murs et cotes (en frames) */
  durationInFrames?: number;
  backgroundColor?: string;
  transparentBg?: boolean;
  showGrid?: boolean;
  lineColor?: string;
  accentColor?: string;
  label?: string;
  widthLabel?: string;
  heightLabel?: string;
  segments?: BlueprintSegment[];
  dimBox?: { xMin: number; yMin: number; xMax: number; yMax: number };
}

const DEFAULT_SEGMENTS: BlueprintSegment[] = [
  // Périmètre Villa (format schématique normalisé sur 1920x1080)
  { x1: 560, y1: 220, x2: 1360, y2: 220, w: 6 },
  { x1: 1360, y1: 220, x2: 1360, y2: 800, w: 6 },
  { x1: 1360, y1: 800, x2: 1060, y2: 800, w: 6 },
  { x1: 1060, y1: 800, x2: 1060, y2: 740, w: 6 },
  { x1: 1060, y1: 740, x2: 740, y2: 740, w: 6 },
  { x1: 740, y1: 740, x2: 740, y2: 680, w: 6 },
  { x1: 740, y1: 680, x2: 560, y2: 680, w: 6 },
  { x1: 560, y1: 680, x2: 560, y2: 220, w: 6 },
  // Cloisons intérieures
  { x1: 780, y1: 220, x2: 780, y2: 500, w: 3 },
  { x1: 1040, y1: 220, x2: 1040, y2: 430, w: 3 },
  { x1: 780, y1: 430, x2: 1360, y2: 430, w: 3 },
  { x1: 1060, y1: 430, x2: 1060, y2: 740, w: 3 },
  { x1: 560, y1: 500, x2: 780, y2: 500, w: 3 },
];

/**
 * BlueprintReveal — Transition / séquence d'ouverture inspirée de lemo-opuscar :
 * grille d'architecte (optionnelle), tracé animé des murs à l'encre et cotes métriques.
 */
export const BlueprintReveal: React.FC<BlueprintRevealProps> = ({
  durationInFrames = 60,
  backgroundColor = '#F5F2EB',
  transparentBg = false,
  showGrid = true,
  lineColor = '#14221C',
  accentColor = '#C89B3C',
  label = 'RELEVÉ 2D CALIBRÉ · 11,60 × 11,60 M',
  widthLabel = '11,60 m',
  heightLabel = '11,60 m',
  segments = DEFAULT_SEGMENTS,
  dimBox = { xMin: 560, yMin: 220, xMax: 1360, yMax: 800 },
}) => {
  const frame = useCurrentFrame();
  const drawProgress = interpolate(frame, [0, durationInFrames * 0.72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dimsOpacity = interpolate(frame, [durationInFrames * 0.48, durationInFrames * 0.85], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cx = (dimBox.xMin + dimBox.xMax) / 2;
  const cy = (dimBox.yMin + dimBox.yMax) / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? 'transparent' : backgroundColor, overflow: 'hidden' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <pattern id="archiGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(20,34,28,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        {showGrid && <rect width="1920" height="1080" fill="url(#archiGrid)" />}

        {segments.map((seg, idx) => {
          const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
          const staggerStart = (idx / segments.length) * 0.45;
          const segProgress = interpolate(drawProgress, [staggerStart, Math.min(1, staggerStart + 0.55)], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <line
              key={idx}
              x1={seg.x1}
              y1={seg.y1}
              x2={seg.x2}
              y2={seg.y2}
              stroke={lineColor}
              strokeWidth={seg.w ?? 4}
              strokeLinecap="square"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - segProgress)}
            />
          );
        })}

        <g opacity={dimsOpacity}>
          <line x1={dimBox.xMin} y1={dimBox.yMin - 34} x2={dimBox.xMax} y2={dimBox.yMin - 34} stroke={accentColor} strokeWidth={2.5} />
          <line x1={dimBox.xMin} y1={dimBox.yMin - 44} x2={dimBox.xMin} y2={dimBox.yMin - 24} stroke={accentColor} strokeWidth={2.5} />
          <line x1={dimBox.xMax} y1={dimBox.yMin - 44} x2={dimBox.xMax} y2={dimBox.yMin - 24} stroke={accentColor} strokeWidth={2.5} />
          <rect x={cx - 72} y={dimBox.yMin - 66} width={144} height={28} rx={4} fill="#14221C" />
          <text
            x={cx}
            y={dimBox.yMin - 46}
            textAnchor="middle"
            fill="#F5F2EB"
            fontSize={18}
            fontWeight={700}
            fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace"
          >
            {widthLabel}
          </text>

          <line x1={dimBox.xMax + 42} y1={dimBox.yMin} x2={dimBox.xMax + 42} y2={dimBox.yMax} stroke={accentColor} strokeWidth={2.5} />
          <line x1={dimBox.xMax + 32} y1={dimBox.yMin} x2={dimBox.xMax + 52} y2={dimBox.yMin} stroke={accentColor} strokeWidth={2.5} />
          <line x1={dimBox.xMax + 32} y1={dimBox.yMax} x2={dimBox.xMax + 52} y2={dimBox.yMax} stroke={accentColor} strokeWidth={2.5} />
          <rect x={dimBox.xMax + 56} y={cy - 14} width={140} height={28} rx={4} fill="#14221C" />
          <text
            x={dimBox.xMax + 126}
            y={cy + 6}
            textAnchor="middle"
            fill="#F5F2EB"
            fontSize={18}
            fontWeight={700}
            fontFamily="ui-monospace, SFMono-Regular, Consolas, monospace"
          >
            {heightLabel}
          </text>
        </g>
      </svg>

      {label && (
        <div
          style={{
            position: 'absolute',
            top: 44,
            left: '50%',
            transform: 'translateX(-50%)',
            opacity: dimsOpacity,
            padding: '6px 16px',
            borderRadius: 4,
            backgroundColor: '#14221C',
            color: accentColor,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.2em',
            fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      )}
    </AbsoluteFill>
  );
};
