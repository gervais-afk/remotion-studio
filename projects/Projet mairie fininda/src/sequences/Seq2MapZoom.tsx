import React from 'react';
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
    <MapJourney lang={lang} dur={dur} />
  </SceneFade>
);
