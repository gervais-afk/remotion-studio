import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';

export interface CursorWaypoint {
  x: number;
  y: number;
  frame: number;
  click?: boolean;
  accentColor?: string;
}

export interface AnimatedCursorProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startFrame: number;
  durationInFrames: number;
  clickFrameOffset?: number;
  accentColor?: string;
  hideBeforeStart?: boolean;
  hideAfterDuration?: number;
}

function cubicBezier(p0: number, p1: number, p2: number, p3: number, t: number) {
  const oneMinusT = 1 - t;
  return (
    Math.pow(oneMinusT, 3) * p0 +
    3 * Math.pow(oneMinusT, 2) * t * p1 +
    3 * oneMinusT * Math.pow(t, 2) * p2 +
    Math.pow(t, 3) * p3
  );
}

export const AnimatedCursor: React.FC<AnimatedCursorProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  startFrame,
  durationInFrames,
  clickFrameOffset = 4,
  accentColor = '#C89B3C',
  hideBeforeStart = true,
  hideAfterDuration = 60,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const absoluteClickFrame = startFrame + durationInFrames + clickFrameOffset;
  const endFrame = absoluteClickFrame + hideAfterDuration;

  if (hideBeforeStart && frame < startFrame) return null;
  if (frame > endFrame) return null;

  const moveProgressRaw = interpolate(
    frame,
    [startFrame, startFrame + durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const easeProgress = interpolate(moveProgressRaw, [0, 1], [0, 1], {
    easing: Easing.bezier(0.25, 0.1, 0.25, 1.0),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const deltaX = toX - fromX;
  const cp1X = fromX + deltaX * 0.35;
  const cp1Y = fromY - 45;
  const cp2X = toX - deltaX * 0.15;
  const cp2Y = toY + 15;

  const currentX = cubicBezier(fromX, cp1X, cp2X, toX, easeProgress);
  const currentY = cubicBezier(fromY, cp1Y, cp2Y, toY, easeProgress);

  const isClicking = frame >= absoluteClickFrame;
  const clickSpring = spring({
    frame: Math.max(0, frame - absoluteClickFrame),
    fps,
    config: { damping: 10, stiffness: 220, mass: 0.4 },
  });

  const cursorScale = isClicking
    ? interpolate(clickSpring, [0, 1], [0.82, 1.0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1.0;

  const rippleProgress = interpolate(
    frame,
    [absoluteClickFrame, absoluteClickFrame + 14],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const rippleRadius = interpolate(rippleProgress, [0, 1], [0, 48]);
  const rippleOpacity = interpolate(rippleProgress, [0, 0.3, 1], [0.8, 0.6, 0]);

  const cursorOpacity = interpolate(
    frame,
    [endFrame - 10, endFrame],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 9999 }}>
      {frame >= absoluteClickFrame && rippleOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: toX,
            top: toY,
            width: `${rippleRadius * 2}px`,
            height: `${rippleRadius * 2}px`,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: `2px solid ${accentColor}`,
            boxShadow: `0 0 16px ${accentColor}, inset 0 0 10px ${accentColor}`,
            opacity: rippleOpacity,
          }}
        />
      )}

      <div
        style={{
          position: 'absolute',
          left: currentX,
          top: currentY,
          transform: `scale(${cursorScale})`,
          transformOrigin: 'top left',
          opacity: cursorOpacity,
          filter: 'drop-shadow(0px 6px 12px rgba(0, 0, 0, 0.55))',
        }}
      >
        <svg width="28" height="30" viewBox="0 0 26 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M2.5 2.5L10.2 24.1L14.8 15.2L23.5 13.8L2.5 2.5Z"
            fill="#090D16"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />
          <path d="M3.5 4.2L10.1 22.4L14.1 14.8L21.8 13.5L3.5 4.2Z" fill="#FFFFFF" />
          <circle cx="3.5" cy="4.2" r="2.2" fill={accentColor} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const MultiStepAnimatedCursor: React.FC<{
  steps: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    startFrame: number;
    durationInFrames: number;
    clickFrameOffset?: number;
    accentColor?: string;
  }[];
}> = ({ steps }) => {
  return (
    <>
      {steps.map((step, idx) => {
        const nextStep = steps[idx + 1];
        const hideAfterDuration = nextStep
          ? nextStep.startFrame - (step.startFrame + step.durationInFrames)
          : 40;

        return (
          <AnimatedCursor
            key={idx}
            fromX={step.fromX}
            fromY={step.fromY}
            toX={step.toX}
            toY={step.toY}
            startFrame={step.startFrame}
            durationInFrames={step.durationInFrames}
            clickFrameOffset={step.clickFrameOffset}
            accentColor={step.accentColor}
            hideAfterDuration={Math.max(10, hideAfterDuration)}
          />
        );
      })}
    </>
  );
};
