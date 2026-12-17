import React from 'react';
import {Composition} from 'remotion';
import {Capsule9x16, CAPSULE_DURATION, type CapsuleProps} from './compositions/Capsule9x16';
import {
  CapsuleConclusion,
  CapsuleEauSante,
  CapsuleEmploiLittoral,
  CapsuleNumBagyeli,
  CapsuleProximite,
  WHATSAPP_DURATION,
} from './compositions/CapsulesWhatsApp';
import {Master16x9, MASTER_DURATION, type MasterProps} from './compositions/Master16x9';
import {FPS} from './theme';

const whatsapp = {
  width: 1080,
  height: 1920,
  fps: FPS,
  durationInFrames: WHATSAPP_DURATION,
  defaultProps: {lang: 'fr'} satisfies CapsuleProps,
};

/**
 * Racine Remotion — Commune de Lokoundjé · Mairie de Fifinda · S.O.S 2027–2032
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 1920×1080 · 30 fps · 160 s (4800 frames) */}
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
      {/* Capsules thématiques WhatsApp · 30 s (900 frames) */}
      <Composition id="CapsuleEauSante" component={CapsuleEauSante} {...whatsapp} />
      <Composition id="CapsuleNumBagyeli" component={CapsuleNumBagyeli} {...whatsapp} />
      <Composition id="CapsuleEmploiLittoral" component={CapsuleEmploiLittoral} {...whatsapp} />
      <Composition id="CapsuleProximite" component={CapsuleProximite} {...whatsapp} />
      <Composition id="CapsuleConclusion" component={CapsuleConclusion} {...whatsapp} />
    </>
  );
};
