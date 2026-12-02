import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { BackgroundMusicWithDucking, WordLevelSubtitles, WordToken } from '../../../shared';
import { SfxCue } from './SfxCue';
import narrationData from './generated/narration.json';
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
  s1_accroche: Scene1Accroche,
  s2_editeur: Scene2EditeurRPlus1,
  s3_visite_veo: Scene3VisiteAndVeo,
  s4_photorealisme: Scene4Photorealisme,
  s5_devis_planche: Scene5DevisEtPlanche,
  s6_portail: Scene6PortailClosing,
};

export const ArchiCamPresentation: React.FC = () => {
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

      {narrationData.scenes.map((scene, index) => {
        const SceneComp = SCENE_COMPONENTS[scene.id];
        if (!SceneComp) return null;
        const words = buildProportionalWords(scene.text, scene.voiceDurationFrames, scene.voiceOffsetFrames);
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationInFrames}
            name={scene.label}
          >
            <SceneComp />

            {/* Transition sonore subtile entre chapitres */}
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
    </AbsoluteFill>
  );
};
