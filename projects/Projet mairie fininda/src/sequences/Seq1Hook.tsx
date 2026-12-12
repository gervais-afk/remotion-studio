import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Card, Flash, Photo, Vignette} from '../components/Common';
import {FlowVideoSlot} from '../components/FlowVideoSlot';
import {clamp, useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, tr, type Lang} from '../theme';

/** Séquence 1 (0–5 s) — Accroche choc sur le forage + slot Flow A. */
export const Seq1Hook: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const frame = useCurrentFrame();
  // léger tremblement les 10 premières frames
  const shake = interpolate(frame, [0, 10], [1, 0], clamp);
  const sx = (random(`sx${frame}`) - 0.5) * 24 * shake;
  const sy = (random(`sy${frame}`) - 0.5) * 24 * shake;

  const l1 = useSpringIn(6, {damping: 9, stiffness: 200, mass: 0.8});
  const l2 = useSpringIn(20, {damping: 9, stiffness: 200, mass: 0.8});
  const second = useSpringIn(80, {damping: 11, stiffness: 140});
  const firstOut = interpolate(frame, [70, 82], [1, 0], clamp);

  const slam = (p: number): React.CSSProperties => ({
    transform: `scale(${1 + (1 - p) * 1.8})`,
    opacity: Math.min(1, p * 2),
    transformOrigin: '0% 50%',
  });

  return (
    <AbsoluteFill style={{fontFamily: FONT_STACK, background: COLORS.ink}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px)`}}>
        <Photo
          src={ASSETS.forage}
          label="Borne-fontaine / forage"
          dur={dur}
          from={1.35}
          to={1.05}
          filter="contrast(1.15) saturate(1.1) brightness(.8)"
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(90deg, rgba(2,10,20,.92) 0%, rgba(2,10,20,.55) 55%, rgba(2,10,20,.1) 100%)',
        }}
      />
      <Vignette />

      {/* Phase 1 : cri d'alerte */}
      <div style={{position: 'absolute', left: 100, top: 230, opacity: firstOut}}>
        <div style={{...slam(l1), fontSize: 150, fontWeight: 900, color: COLORS.white, lineHeight: 1, textShadow: '0 8px 30px #000'}}>
          {tr(lang, 'ASSEZ', 'ENOUGH')}
        </div>
        <div
          style={{
            ...slam(l2),
            fontSize: 150,
            fontWeight: 900,
            color: COLORS.white,
            lineHeight: 1.05,
            background: COLORS.red,
            padding: '0 28px',
            width: 'fit-content',
            marginTop: 10,
            boxShadow: '0 14px 40px rgba(214,40,40,.5)',
          }}
        >
          {tr(lang, "D'ATTENDRE.", 'WAITING.')}
        </div>
      </div>

      {/* Phase 2 : le chiffre */}
      <div
        style={{
          position: 'absolute',
          left: 100,
          top: 190,
          opacity: second,
          transform: `translateY(${(1 - second) * 60}px)`,
        }}
      >
        <div style={{fontSize: 34, fontWeight: 900, letterSpacing: 6, color: COLORS.gold, marginBottom: 10}}>
          LOKOUNDJÉ • S.O.S 2027–2032
        </div>
        <div style={{fontSize: 190, fontWeight: 900, lineHeight: 0.95, color: COLORS.white, textShadow: '0 8px 30px #000'}}>
          36
        </div>
        <div style={{fontSize: 92, fontWeight: 900, color: COLORS.gold, lineHeight: 1}}>
          {tr(lang, 'VILLAGES.', 'VILLAGES.')}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 70,
            fontWeight: 900,
            color: COLORS.white,
            background: COLORS.red,
            padding: '0 24px',
            width: 'fit-content',
          }}
        >
          {tr(lang, 'UNE URGENCE.', 'ONE URGENCY.')}
        </div>
      </div>

      {/* Comparatif Avant / Après : balayage lumineux révélant la scène générée. */}
      <AbsoluteFill style={{zIndex: 5, clipPath: `inset(0 ${100 - interpolate(frame, [38, 88], [0, 100], clamp)}% 0 0)`}}>
        <FlowVideoSlot scene="A" hint={tr(lang, 'Après : un accès durable à l’eau', 'After: reliable access to water')} />
      </AbsoluteFill>
      <div style={{position: 'absolute', zIndex: 6, top: 0, bottom: 0, left: `${interpolate(frame, [38, 88], [0, 100], clamp)}%`, width: 8, background: 'linear-gradient(180deg, #fff8c9, #d6a500, #fff)', boxShadow: '0 0 34px 12px #ffd54a'}} />
      <div style={{position: 'absolute', zIndex: 7, left: 44, bottom: 50, padding: '10px 22px', background: 'rgba(2,10,20,.8)', color: COLORS.gold, fontSize: 30, fontWeight: 900}}>{tr(lang, 'AVANT / APRÈS', 'BEFORE / AFTER')}</div>

      {/* Slot Google Flow A */}
      <Card x={1290} y={70} w={540} h={304} delay={14} from="right" border={COLORS.red}>
        <FlowVideoSlot scene="A" hint={tr(lang, 'Accroche : le forage, la soif', 'Hook: the borehole, the thirst')} />
      </Card>

      <Flash at={0} len={8} color={COLORS.red} />
      <Flash at={dur - 3} len={10} color={COLORS.white} />
    </AbsoluteFill>
  );
};
