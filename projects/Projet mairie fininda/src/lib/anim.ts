import {spring, useCurrentFrame, useVideoConfig, type SpringConfig} from 'remotion';

export const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

/** Spring 0 → 1 démarrant après `delay` frames (relatif à la Sequence courante). */
export const useSpringIn = (
  delay = 0,
  config: Partial<SpringConfig> = {damping: 16, stiffness: 110, mass: 0.9},
) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config});
};

/** 21094 → « 21 094 » (espace fine insécable, style français). */
export const fmtInt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
