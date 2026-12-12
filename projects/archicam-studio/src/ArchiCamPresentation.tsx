import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, staticFile, useVideoConfig } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { BackgroundMusicWithDucking, WordLevelSubtitles, WordToken } from '../../../shared';
import { SfxCue } from './SfxCue';
import narrationData from './generated/narration.json';
import { Scene0CabinetTable } from './scenes/Scene0CabinetTable';
import { Scene1Accroche } from './scenes/Scene1Accroche';
import { Scene2EditeurRPlus1 } from './scenes/Scene2EditeurRPlus1';
import { Scene3VisiteAndVeo } from './scenes/Scene3VisiteAndVeo';
import { Scene4Photorealisme } from './scenes/Scene4Photorealisme';
import { Scene5DevisEtPlanche } from './scenes/Scene5DevisEtPlanche';
import { Scene6PortailClosing } from './scenes/Scene6PortailClosing';
import { PALETTE } from './theme';

function buildProportionalWords(text: string, durationInFrames: number, offsetFrames: number): WordToken[] {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const weights = tokens.map((w) => Math.max(3, w.replace(/[.,;:!?«»—]/g, '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const words: WordToken[] = [];
  let cursor = offsetFrames;
  for (let i = 0; i < tokens.length; i++) {
    const share = (weights[i] / totalWeight) * durationInFrames;
    const end = i === tokens.length - 1 ? offsetFrames + durationInFrames : Math.round(cursor + share);
    words.push({
      word: tokens[i],
      startFrame: Math.round(cursor),
      endFrame: Math.max(Math.round(cursor) + 2, end),
    });
    cursor += share;
  }
  return words;
}

const SCENE_COMPONENTS: Record<string, React.FC> = {
  s0_cabinet: Scene0CabinetTable,
  s1_accroche: Scene1Accroche,
  s2_editeur: Scene2EditeurRPlus1,
  s3_visite_veo: Scene3VisiteAndVeo,
  s4_photorealisme: Scene4Photorealisme,
  s5_devis_planche: Scene5DevisEtPlanche,
  s6_portail: Scene6PortailClosing,
};

/**
 * L3 — Alignement mot-à-mot réel (scripts/align_narration.py) : détection des
 * respirations sur les WAV + répartition syllabique intra-clause. Fichier
 * optionnel (généré localement) : en son absence, repli sur la répartition
 * proportionnelle par caractères (buildProportionalWords).
 */
interface AlignedWord {
  w: string;
  startMs: number;
  endMs: number;
}

interface AlignedNarration {
  generator: string;
  scenes: { id: string; words: AlignedWord[] }[];
}

const useAlignedNarration = (): AlignedNarration | null => {
  const [aligned, setAligned] = useState<AlignedNarration | null>(null);
  useEffect(() => {
    const handle = delayRender('Alignement mot-à-mot (public/align/narration_aligned.json)');
    fetch(staticFile('align/narration_aligned.json'))
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error('absent'))))
      .then((data: AlignedNarration) => setAligned(data))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, []);
  return aligned;
};

const buildAlignedWords = (
  scene: { voiceOffsetFrames: number },
  alignedScene: { words: AlignedWord[] },
  fps: number,
): WordToken[] => {
  const offsetMs = (scene.voiceOffsetFrames * 1000) / fps;
  return alignedScene.words.map((word) => {
    const startFrame = Math.round(((word.startMs + offsetMs) / 1000) * fps);
    return {
      word: word.w,
      startFrame,
      endFrame: Math.max(startFrame + 2, Math.round(((word.endMs + offsetMs) / 1000) * fps)),
    };
  });
};

/**
 * Transitions en queue de scène (@remotion/transitions).
 *
 * Chaque frontière reçoit une transition de TRANSITION_FRAMES qui recouvre les
 * TRANSITION_FRAMES dernières frames de la scène sortante (prolongée d'autant —
 * son contenu, animé en frames locales, est inchangé : seule l'image finale est
 * tenue un peu plus longtemps) et les TRANSITION_FRAMES premières frames de la
 * scène entrante. Modèle vérifié dans le code de TransitionSeries :
 * départ(k) = Σ durées(k−1) − k·transition, total = Σ durées − Σ transitions.
 * Avec les prolongations ci-dessous, chaque scène démarre EXACTEMENT à son
 * frame absolu de narration.json (0 / 305 / 620 / 1025 / 1370 / 1700) et le
 * total reste strictement 2032 frames : la piste audio globale (musique avec
 * ducking, voix off, whoosh de chapitre, sous-titres) reste en montage absolu
 * hors TransitionSeries, calée à l'image près — zéro désynchronisation, zéro
 * appel TTS/Veo. La voix (offset +20) démarre pile quand le fondu se termine.
 */
const TRANSITION_FRAMES = 20;

const transitionTiming = linearTiming({
  durationInFrames: TRANSITION_FRAMES,
  easing: Easing.inOut(Easing.quad),
});

/** Une présentation par frontière (clé = scène sortante) — sobre, Calm Luxury. */
const BOUNDARY_PRESENTATIONS: Record<
  string,
  ReturnType<typeof fade> | ReturnType<typeof slide>
> = {
  s0_cabinet: fade(), // S0 -> S1 : la feuille blanche s'efface dans le croquis réel
  s1_accroche: slide({ direction: 'from-right' }), // S1 -> S2 : entrée dans l'atelier (glissé)
  s2_editeur: fade(), // S2 -> S3 : éditeur -> visite (fondu doux)
  s3_visite_veo: fade(), // S3 -> S4 : visite -> fidélité photoréaliste
  s4_photorealisme: slide({ direction: 'from-bottom' }), // S4 -> S5 : la planche FCFA se lève
  s5_devis_planche: fade(), // S5 -> S6 : devis -> portail final
};

export const ArchiCamPresentation: React.FC = () => {
  const aligned = useAlignedNarration();
  const { fps } = useVideoConfig();
  const visualScenes = narrationData.scenes.filter((scene) => Boolean(SCENE_COMPONENTS[scene.id]));
  const lastVisualIndex = visualScenes.length - 1;

  // Piste visuelle : scènes en file sous TransitionSeries, transitions en queue.
  const visualChildren: React.ReactElement[] = [];
  visualScenes.forEach((scene, index) => {
    const SceneComp = SCENE_COMPONENTS[scene.id];
    // Prolongation de la queue absorbée par la transition ; la scène finale
    // n'est pas prolongée : le total reste exactement 2032 frames.
    const tailExtension = index < lastVisualIndex ? TRANSITION_FRAMES : 0;
    visualChildren.push(
      <TransitionSeries.Sequence
        key={scene.id}
        durationInFrames={scene.durationInFrames + tailExtension}
        name={scene.label}
      >
        <SceneComp />
      </TransitionSeries.Sequence>,
    );
    if (index < lastVisualIndex) {
      visualChildren.push(
        <TransitionSeries.Transition
          key={`${scene.id}-transition`}
          presentation={BOUNDARY_PRESENTATIONS[scene.id] ?? fade()}
          timing={transitionTiming}
        />,
      );
    }
  });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paper }}>
      {/* Musique originale 48 kHz avec auto-ducking sous la voix off Gemini */}
      <BackgroundMusicWithDucking
        musicSrc={staticFile('audio/archicam_theme.wav')}
        speechSegments={narrationData.speechSegments}
        normalVolume={0.44}
        duckedVolume={0.13}
        fadeDurationInFrames={14}
        loop={false}
      />

      {/* Piste audio + sous-titres : montage ABSOLU, hors TransitionSeries.
          from/duration identiques à narration.json pour chaque scène —
          inchangés par le refactor des transitions visuelles. */}
      {narrationData.scenes.map((scene, index) => {
        // Alignement réel si disponible (respirations calées), sinon proportionnel.
        const alignedScene = aligned?.scenes.find((entry) => entry.id === scene.id);
        const words =
          alignedScene && alignedScene.words.length > 0
            ? buildAlignedWords(scene, alignedScene, fps)
            : buildProportionalWords(scene.text, scene.voiceDurationFrames, scene.voiceOffsetFrames);
        return (
          <Sequence
            key={`${scene.id}-audio`}
            from={scene.startFrame}
            durationInFrames={scene.durationInFrames}
            name={`${scene.label} · voix & sous-titres`}
          >
            {/* Transition sonore subtile entre chapitres —
                le whoosh tombe sur le début du fondu/glissé visuel */}
            {index > 0 && <SfxCue from={0} file="whoosh" volume={0.18} />}

            {/* Piste voix off Gemini TTS synchronisée */}
            <Sequence from={scene.voiceOffsetFrames} durationInFrames={scene.voiceDurationFrames} layout="none">
              <Audio src={staticFile(scene.audioFile)} volume={1.0} />
            </Sequence>

            {/* Sous-titres dynamiques mot par mot */}
            <WordLevelSubtitles
              words={words}
              totalDurationInFrames={scene.durationInFrames}
              startFrameOffset={scene.voiceOffsetFrames}
              badgeLabel={scene.label.toUpperCase()}
              accentColor={PALETTE.gold}
              badgeColor="#E6C27A"
            />
          </Sequence>
        );
      })}

      {/* Scènes visuelles orchestrées avec transitions (queue de scène) */}
      <TransitionSeries>{visualChildren}</TransitionSeries>
    </AbsoluteFill>
  );
};
