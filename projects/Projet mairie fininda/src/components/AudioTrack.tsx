import React from 'react';
import {Audio, interpolate, useVideoConfig} from 'remotion';
import type {WhatsAppTrack} from '../data/subtitles';
import {clamp} from '../lib/anim';
import {useOptionalFile} from '../lib/useOptionalFile';
import type {Lang} from '../theme';

/**
 * Une voix facultative par capsule et par langue, indépendante de celle du
 * master. Pour le master V4 (160 s), `audio/voice-fr.mp3` / `voice-en.mp3`
 * est un assemblage multi-voix (narrator, femme, jeune, bagyeli, aîné) : les
 * clips TTS des cues de src/data/subtitles.ts sont décalés à leurs `start`
 * (ffmpeg adelay) puis mixés — la piste tombe donc synchrone avec la
 * nouvelle timeline sans réglage supplémentaire ici.
 */
export const AudioTrack: React.FC<{lang: Lang; capsule?: WhatsAppTrack}> = ({lang, capsule}) => {
  const {durationInFrames: end} = useVideoConfig();
  const customMusic = useOptionalFile('audio/music.mp3');
  const instrumental = useOptionalFile(capsule ? 'audio/wa-theme.wav' : 'audio/master-music.wav');
  const voice = useOptionalFile(`audio/voice-${capsule ? `${capsule}-` : ''}${lang}.mp3`);
  const music = customMusic ?? instrumental;
  const fade = (level: number) => (frame: number) =>
    level * interpolate(frame, [0, 45, end - 45, end], [0, 1, 1, 0], clamp);
  return (
    <>
      {music && <Audio src={music} volume={fade(customMusic || voice ? 0.18 : 0.85)} />}
      {voice && <Audio src={voice} volume={fade(1)} />}
    </>
  );
};
