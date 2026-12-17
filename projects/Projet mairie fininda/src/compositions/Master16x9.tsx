import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TransitionSequence} from '../../../../shared/TransitionSequence';
import {DynamicSubtitles} from '../components/DynamicSubtitles';
import {AudioTrack} from '../components/AudioTrack';
import {TopProgress} from '../components/Common';
import {Seq1Hook} from '../sequences/Seq1Hook';
import {Seq2MapZoom} from '../sequences/Seq2MapZoom';
import {Seq3Services} from '../sequences/Seq3Services';
import {Seq4Opportunities} from '../sequences/Seq4Opportunities';
import {Seq5Sovereignty} from '../sequences/Seq5Sovereignty';
import {Seq6Finale} from '../sequences/Seq6Finale';
import {ACTS, TOTAL_DURATION_FRAMES} from '../timeline';
import {COLORS, FONT_STACK, sec, type Lang} from '../theme';

export type MasterProps = {lang: Lang};

/** Durée totale de la vidéo maîtresse V4 : 160 s (voir src/timeline.ts). */
export const MASTER_DURATION = TOTAL_DURATION_FRAMES; // 4800 frames

/** Chronologie des six actes, en secondes (borne de début / de fin). */
const T = {
  s1: ACTS.accroche,
  s2: ACTS.zoom,
  s3: ACTS.pilier1,
  s4: ACTS.pilier2,
  s5: ACTS.pilier3,
  s6: ACTS.finale,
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
      <TransitionSequence from={s1.from} durationInFrames={s1.dur} name="1 · Accroche piste & promesse">
        <Seq1Hook lang={lang} dur={s1.dur + X} />
      </TransitionSequence>
      <TransitionSequence from={s2.from} durationInFrames={s2.dur} name="2 · Zoom Nuages → Fifinda">
        <Seq2MapZoom lang={lang} dur={s2.dur} />
      </TransitionSequence>
      <TransitionSequence from={s3.from} durationInFrames={s3.dur} name="3 · Pilier 1 Mairie Digitale">
        <Seq3Services lang={lang} dur={s3.dur + X} />
      </TransitionSequence>
      <TransitionSequence from={s4.from} durationInFrames={s4.dur} name="4 · Pilier 2 Opportunités">
        <Seq4Opportunities lang={lang} dur={s4.dur + X} />
      </TransitionSequence>
      <TransitionSequence from={s5.from} durationInFrames={s5.dur} name="5 · Pilier 3 Souveraineté">
        <Seq5Sovereignty lang={lang} dur={s5.dur + X} />
      </TransitionSequence>
      <TransitionSequence from={s6.from} durationInFrames={s6.dur} overlap={0} name="6 · Finale archétypes & vote">
        <Seq6Finale lang={lang} dur={s6.dur} />
      </TransitionSequence>

      <TopProgress total={MASTER_DURATION} />
      <DynamicSubtitles lang={lang} track="master" bottom={50} fontSize={44} />
    </AbsoluteFill>
  );
};
