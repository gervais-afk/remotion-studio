import React from 'react';
import { Audio, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export interface SpeechSegment {
  startFrame: number;
  endFrame: number;
}

export interface AudioDuckingProps {
  musicSrc: string;
  speechSegments: SpeechSegment[];
  normalVolume?: number;
  duckedVolume?: number;
  fadeDurationInFrames?: number;
  loop?: boolean;
  fadeInOutFrames?: number;
}

export const BackgroundMusicWithDucking: React.FC<AudioDuckingProps> = ({
  musicSrc,
  speechSegments,
  normalVolume = 0.35,
  duckedVolume = 0.10,
  fadeDurationInFrames = 15,
  loop = true,
  fadeInOutFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const fade = fadeInOutFrames > 0 ? Math.max(0, Math.min(1, frame / fadeInOutFrames, (durationInFrames - frame) / fadeInOutFrames)) : 1;

  if (!speechSegments || speechSegments.length === 0) {
    return <Audio src={musicSrc} volume={normalVolume * fade} loop={loop} />;
  }

  const segmentVolumes = speechSegments.map((segment) => {
    const duckIn = interpolate(
      frame,
      [segment.startFrame - fadeDurationInFrames, segment.startFrame],
      [normalVolume, duckedVolume],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    const duckOut = interpolate(
      frame,
      [segment.endFrame, segment.endFrame + fadeDurationInFrames],
      [duckedVolume, normalVolume],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    if (frame < segment.startFrame) return duckIn;
    return duckOut;
  });

  const currentVolume = Math.min(...segmentVolumes);

  return <Audio src={musicSrc} volume={currentVolume * fade} loop={loop} />;
};
