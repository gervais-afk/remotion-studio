import React from 'react';
import { Composition } from 'remotion';
import { ArchiCamPresentation } from './ArchiCamPresentation';
import { ArchiCamHeroLoop } from './HeroLoop';
import { ArchiCamVertical } from './ArchiCamVertical';
import { ArchiCamPlanQuatreVies } from './PlanQuatreVies';
import narrationData from './generated/narration.json';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Film complet : 7 scènes (S0 dormante jusqu'à régénération du TTS),
          voix off + sous-titres + musique avec ducking. */}
      <Composition
        id="ArchiCamPresentation"
        component={ArchiCamPresentation}
        durationInFrames={narrationData.totalFrames}
        fps={narrationData.fps}
        width={1920}
        height={1080}
      />

      {/* Boucle hero 14 s pour la page d'accueil web : muette, sans
          sous-titres, boucle parfaite (frame finale = frame initiale). */}
      <Composition
        id="ArchiCamHeroLoop"
        component={ArchiCamHeroLoop}
        durationInFrames={420}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Déclinaison verticale 9:16 pour réseaux sociaux : 24 s, musique
          seule, texte incrusté, re-stagée (pas un recadrage du 16:9). */}
      <Composition
        id="ArchiCamVertical"
        component={ArchiCamVertical}
        durationInFrames={720}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Fil rouge « Un plan, quatre vies » : le même plan traversé en un
          mouvement continu — plan coté, extrusion 3D, rendu fidèle, prix FCFA.
          15 s, muet (page d'accueil / réseaux). */}
      <Composition
        id="ArchiCamPlanQuatreVies"
        component={ArchiCamPlanQuatreVies}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
