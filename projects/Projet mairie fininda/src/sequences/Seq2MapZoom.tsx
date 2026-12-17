import React from 'react';
import {ZoomFocusStage} from '../../../../shared/ZoomFocusStage';
import {MapPinCallout} from '../../../../shared/MapPinCallout';
import {SceneFade} from '../components/Common';
import {MapJourney} from '../components/MapJourney';
import type {Lang} from '../theme';

/**
 * Séquence 2 (5–20 s) — Zoom cartographique continu.
 * Le fondu de 12 frames à l'entrée/sortie assure le recouvrement
 * avec les séquences voisines (zéro coupe sèche pendant la voix-off) ;
 * MapJourney garde sa durée d'origine pour rester calé sur les cues.
 */
export const Seq2MapZoom: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur + 12}>
    <ZoomFocusStage startFrame={345} holdEndFrame={412} exitEndFrame={445} targetScale={1.12} focusX={78} focusY={30} spotlightDim={0.1}>
      <MapJourney lang={lang} dur={dur} />
      <MapPinCallout x={78} y={30} label="Fifinda" delayInFrames={350} />
    </ZoomFocusStage>
  </SceneFade>
);
