import React from 'react';
import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion';
import {TopProgress} from '../components/Common';
import {AudioTrack} from '../components/AudioTrack';
import {DynamicSubtitles} from '../components/DynamicSubtitles';
import {MapJourney} from '../components/MapJourney';
import type {WhatsAppTrack} from '../data/subtitles';
import {ASSETS} from '../lib/assets';
import {CapsuleFinale, CapsuleHook, PillarCapsule} from '../sequences/CapsuleScenes';
import {COLORS, FONT_STACK, sec, tr, type Lang} from '../theme';

export type CapsuleProps = {lang: Lang};

export const CAPSULE_DURATION = sec(45); // 1350 frames

/** Habillage commun aux formats verticaux, hors des séquences de plans. */
export const CapsuleFrame: React.FC<React.PropsWithChildren<CapsuleProps & {
  track?: WhatsAppTrack;
}>> = ({lang, track, children}) => {
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: COLORS.ink, fontFamily: FONT_STACK}}>
      <AudioTrack lang={lang} capsule={track} />
      {children}
      <TopProgress total={durationInFrames} height={10} />
      <DynamicSubtitles lang={lang} track={track ?? 'capsule'} bottom={250} fontSize={44} maxWidth={980} />
    </AbsoluteFill>
  );
};

/** Capsule verticale 45 s pour WhatsApp / Reels. */
export const Capsule9x16: React.FC<CapsuleProps> = ({lang = 'fr'}) => (
  <CapsuleFrame lang={lang}>
    <Sequence from={0} durationInFrames={sec(4)} name="Accroche">
      <CapsuleHook lang={lang} dur={sec(4)} />
    </Sequence>

    <Sequence from={sec(4)} durationInFrames={sec(10)} name="Zoom cartographique">
      <MapJourney lang={lang} dur={sec(10)} />
    </Sequence>

    <Sequence from={sec(14)} durationInFrames={sec(8)} name="Pilier 1">
      <PillarCapsule
        lang={lang} dur={sec(8)} n={1} color={COLORS.red} bg={['#0A5CA3', COLORS.navy]} scene="B"
        photo={ASSETS.bagyeli} photoLabel="Populations Bagyeli de Bipaga"
        caption={tr(lang, 'Populations Bagyeli de Bipaga', 'Bagyeli communities of Bipaga')}
        title={tr(lang, 'Services Numériques', 'Digital Services')}
        sub={tr(lang, 'La Mairie dans votre poche', 'The Town Hall in your pocket')}
        stats={[
          {to: 36, label: tr(lang, 'villages connectés', 'connected villages')},
          {to: 1, label: tr(lang, 'guichet numérique', 'digital counter')},
          {to: 0, label: tr(lang, 'village oublié', 'village left behind')},
        ]}
      />
    </Sequence>

    <Sequence from={sec(22)} durationInFrames={sec(8)} name="Pilier 2">
      <PillarCapsule
        lang={lang} dur={sec(8)} n={2} color={COLORS.red} bg={['#16944A', COLORS.deepGreen]} scene="C"
        photo={ASSETS.mapLittoral} photoLabel="Contour littoral de Lokoundjé"
        caption={tr(lang, 'Le littoral de Lokoundjé', 'The Lokoundjé coastline')}
        title={tr(lang, 'Opportunités Locales', 'Local Opportunities')}
        sub={tr(lang, '+ Crédit Municipal pour les petits projets', '+ Municipal Credit for small projects')}
        stats={[
          {to: 50, unit: '%', label: tr(lang, 'de vivres locaux', 'local food')},
          {to: 30, unit: ' km', label: tr(lang, 'de littoral valorisés', 'of coastline developed')},
          {to: 10, label: tr(lang, 'jeunes accompagnés / an', 'youth supported / year')},
        ]}
      />
    </Sequence>

    <Sequence from={sec(30)} durationInFrames={sec(8)} name="Pilier 3">
      <PillarCapsule
        lang={lang} dur={sec(8)} n={3} color={COLORS.red} bg={[COLORS.blue, '#021F38']} scene="D"
        photo={ASSETS.conseil} photoLabel="Séance du Conseil Municipal"
        caption={tr(lang, 'Séance du Conseil Municipal', 'Municipal Council session')}
        title={tr(lang, 'Souveraineté de Proximité', 'Proximity Sovereignty')}
        sub={tr(lang, 'Avec le FEICOM et le PNDP', 'With FEICOM and PNDP')}
        stats={[
          {to: 4, label: tr(lang, 'annexes de la Mairie', 'Town Hall annexes')},
          {to: 108, unit: ' km', label: tr(lang, "d'électricité", 'of electricity')},
          {to: 46, unit: ' km', label: tr(lang, 'de routes', 'of roads')},
        ]}
      />
    </Sequence>

    <Sequence from={sec(38)} durationInFrames={sec(7)} name="Final">
      <CapsuleFinale lang={lang} dur={sec(7)} />
    </Sequence>
  </CapsuleFrame>
);
