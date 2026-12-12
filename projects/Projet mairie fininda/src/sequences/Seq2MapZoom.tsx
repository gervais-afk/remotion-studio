import React from 'react';
import {MapJourney} from '../components/MapJourney';
import type {Lang} from '../theme';

/** Séquence 2 (5–20 s) — Zoom cartographique continu. */
export const Seq2MapZoom: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <MapJourney lang={lang} dur={dur} />
);
