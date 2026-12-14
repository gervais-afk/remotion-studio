import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {DynamicSubtitles} from '../components/DynamicSubtitles';
import {AudioTrack} from '../components/AudioTrack';
import {TopProgress} from '../components/Common';
import {Seq1Hook} from '../sequences/Seq1Hook';
import {Seq2MapZoom} from '../sequences/Seq2MapZoom';
import {Seq3Services} from '../sequences/Seq3Services';
import {Seq4Opportunities} from '../sequences/Seq4Opportunities';
import {Seq5Sovereignty} from '../sequences/Seq5Sovereignty';
import {Seq6Finale} from '../sequences/Seq6Finale';
import {COLORS, FONT_STACK, sec, type Lang} from '../theme';

export type MasterProps = {lang: Lang};

export const MASTER_DURATION = sec(135); // 4050 frames

/** Chronologie : [début s, fin s] */
const T = {
  s1: [0, 5],
  s2: [5, 20],
  s3: [20, 50],
  s4: [50, 80],
  s5: [80, 110],
  s6: [110, 135],
} as const;

const seq = (r: readonly [number, number]) => ({from: sec(r[0]), dur: sec(r[1] - r[0])});

export const Master16x9: React.FC<MasterProps> = ({lang = 'fr'}) => {
  const [s1, s2, s3, s4, s5, s6] = [T.s1, T.s2, T.s3, T.s4, T.s5, T.s6].map(seq);
  // Chevauchement de 12 frames entre séquences : la précédente reste
  // visible pendant que la suivante fond en, pour zéro coupe sèche.
  const X = 12;
  return (
    <AbsoluteFill style={{background: COLORS.ink, fontFamily: FONT_STACK}}>
      <AudioTrack lang={lang} />
      <Sequence from={s1.from} durationInFrames={s1.dur + X} name="1 · Accroche forage">
        <Seq1Hook lang={lang} dur={s1.dur} />
      </Sequence>
      <Sequence from={s2.from} durationInFrames={s2.dur + X} name="2 · Zoom cartographique">
        <Seq2MapZoom lang={lang} dur={s2.dur} />
      </Sequence>
      <Sequence from={s3.from} durationInFrames={s3.dur + X} name="3 · Pilier 1 Services Numériques">
        <Seq3Services lang={lang} dur={s3.dur + X} />
      </Sequence>
      <Sequence from={s4.from} durationInFrames={s4.dur + X} name="4 · Pilier 2 Opportunités Locales">
        <Seq4Opportunities lang={lang} dur={s4.dur + X} />
      </Sequence>
      <Sequence from={s5.from} durationInFrames={s5.dur + X} name="5 · Pilier 3 Souveraineté de Proximité">
        <Seq5Sovereignty lang={lang} dur={s5.dur + X} />
      </Sequence>
      <Sequence from={s6.from} durationInFrames={s6.dur} name="6 · Final fédérateur">
        <Seq6Finale lang={lang} dur={s6.dur} />
      </Sequence>

      <TopProgress total={MASTER_DURATION} />
      <DynamicSubtitles lang={lang} track="master" bottom={50} fontSize={44} />
    </AbsoluteFill>
  );
};
