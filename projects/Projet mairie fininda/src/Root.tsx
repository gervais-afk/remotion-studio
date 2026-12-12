import React from 'react';
import {Composition} from 'remotion';
import {Capsule9x16, CAPSULE_DURATION, type CapsuleProps} from './compositions/Capsule9x16';
import {Master16x9, MASTER_DURATION, type MasterProps} from './compositions/Master16x9';
import {FPS} from './theme';

/**
 * Racine Remotion — Commune de Lokoundjé · Mairie de Fifinda · S.O.S 2027–2032
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 1920×1080 · 30 fps · 135 s (4050 frames) */}
      <Composition
        id="Master16x9"
        component={Master16x9}
        durationInFrames={MASTER_DURATION}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{lang: 'fr'} satisfies MasterProps}
      />
      {/* 1080×1920 · 30 fps · 45 s (1350 frames) — WhatsApp / Reels */}
      <Composition
        id="Capsule9x16"
        component={Capsule9x16}
        durationInFrames={CAPSULE_DURATION}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{lang: 'fr'} satisfies CapsuleProps}
      />
    </>
  );
};
