import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';

export const SfxCue: React.FC<{ from: number; file: 'whoosh' | 'impact' | 'tick'; volume?: number }> = ({
  from,
  file,
  volume = 0.24,
}) => (
  <Sequence from={from} durationInFrames={36} layout="none">
    <Audio src={staticFile(`audio/sfx/${file}.wav`)} volume={volume} />
  </Sequence>
);
