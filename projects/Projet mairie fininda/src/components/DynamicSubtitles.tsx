import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {WordLevelSubtitles} from '../../../../shared/WordLevelSubtitles';
import {subtitles, type TrackName} from '../data/subtitles';
import {COLORS, FONT_STACK, type Lang} from '../theme';
import {clamp} from '../lib/anim';

type Props = {
  lang: Lang;
  /** Piste de sous-titres dans src/data/subtitles.ts */
  track: TrackName;
  /** Distance au bas de l'écran (px). */
  bottom?: number;
  fontSize?: number;
  /** Largeur max du bandeau (px). */
  maxWidth?: number;
};

/**
 * Bandeau de sous-titres très contrasté (fond noir quasi opaque, liseré or,
 * pastille de langue FR/EN) avec apparition mot à mot.
 */
export const DynamicSubtitles: React.FC<Props> = ({
  lang,
  track,
  bottom = 56,
  fontSize = 46,
  maxWidth = 1560,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cues = subtitles[lang][track];
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;

  const sinceStart = (t - cue.start) * fps;
  const untilEnd = (cue.end - t) * fps;
  const opacity = Math.min(
    interpolate(sinceStart, [0, 6], [0, 1], clamp),
    interpolate(untilEnd, [0, 6], [0, 1], clamp),
  );
  const lift = interpolate(sinceStart, [0, 9], [22, 0], clamp);
  const words = cue.text.split(' ');

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        pointerEvents: 'none',
        paddingBottom: bottom,
        zIndex: 1000,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${lift}px)`,
          maxWidth,
          width: 'fit-content',
          display: 'flex',
          alignItems: 'stretch',
          borderRadius: 18,
          overflow: 'hidden',
          boxShadow: '0 14px 44px rgba(0,0,0,.6)',
          border: `2px solid ${COLORS.gold}`,
          background: 'rgba(2,10,20,0.92)',
          fontFamily: FONT_STACK,
        }}
      >
        <div
          style={{
            background: COLORS.blue,
            color: COLORS.white,
            fontWeight: 900,
            fontSize: fontSize * 0.55,
            letterSpacing: 2,
            padding: `0 ${fontSize * 0.45}px`,
            display: 'flex',
            alignItems: 'center',
            borderRight: `6px solid ${COLORS.gold}`,
          }}
        >
          {lang.toUpperCase()}
        </div>
        <div
          style={{
            padding: `${fontSize * 0.34}px ${fontSize * 0.6}px`,
            color: COLORS.white,
            fontWeight: 800,
            fontSize,
            lineHeight: 1.2,
            textAlign: 'center',
            textWrap: 'balance',
            textShadow: '0 2px 6px rgba(0,0,0,.9)',
          }}
        >
          <Sequence from={Math.round(cue.start * fps)} layout="none">
            <WordLevelSubtitles variant="bare" fontSize={fontSize} accentColor={COLORS.gold} badgeColor={COLORS.gold}
              totalDurationInFrames={Math.max  (1, Math.round((cue.end - cue.start) * fps))}
              words={words.map((word, i) => {
                const weights = words.map((w) => Math.max(1, w.length));
                const total = weights.reduce((sum, n) => sum + n, 0);
                const elapsed = weights.slice(0, i).reduce((sum, n) => sum + n, 0);
                const duration = Math.max(1, (cue.end - cue.start) * fps - 6);
                return {word, startFrame: Math.round(duration * elapsed / total), endFrame: Math.round(duration * (elapsed + weights[i]) / total)};
              })} />
          </Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
};
