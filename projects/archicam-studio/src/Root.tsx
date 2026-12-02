import React from 'react';
import { Composition } from 'remotion';
import { ArchiCamPresentation } from './ArchiCamPresentation';
import narrationData from './generated/narration.json';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ArchiCamPresentation"
      component={ArchiCamPresentation}
      durationInFrames={narrationData.totalFrames}
      fps={narrationData.fps}
      width={1920}
      height={1080}
    />
  );
};
