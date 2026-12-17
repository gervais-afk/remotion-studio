import React from 'react';
import {FloatingBadge} from '../../../../shared/FloatingBadge';
import {AbsoluteFill} from 'remotion';
import {LogoDuo, SceneFade, Vignette} from '../components/Common';
import {FlowHero, PhotoShot, Shot, SosCard, useBreathY} from '../components/CinemaShots';
import {useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, tr, type Lang} from '../theme';

/** Signature de fin : Votez S.O.S. — Lokoundjé d'abord, ensemble on avance. */
const Outro: React.FC<{lang: Lang}> = ({lang}) => {
  const duo = useSpringIn(6, {damping: 13, stiffness: 110});
  const t0 = useSpringIn(10, {damping: 15, stiffness: 110});
  const t1 = useSpringIn(22, {damping: 15, stiffness: 100});
  const t2 = useSpringIn(38, {damping: 15, stiffness: 100});
  const bar = useSpringIn(52, {damping: 16, stiffness: 90});
  const by = useBreathY(0.55, 5);
  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 24,
        fontFamily: FONT_STACK,
        background: 'radial-gradient(ellipse at 50% 38%, rgba(3,44,77,.92), rgba(2,10,20,.98))',
      }}
    >
      <div style={{opacity: duo, transform: `translateY(${by.toFixed(1)}px) scale(${(0.7 + duo * 0.3).toFixed(3)})`}}>
        <LogoDuo size={140} delay={6} gap={40} />
      </div>
      <div
        style={{
          fontSize: 62,
          fontWeight: 900,
          letterSpacing: 6,
          color: COLORS.white,
          opacity: t0,
          transform: `translateY(${((1 - t0) * 34 + by).toFixed(1)}px)`,
          textShadow: '0 6px 22px rgba(0,0,0,.7)',
        }}
      >
        {tr(lang, '2027 – 2032', '2027 – 2032')}
      </div>
      <div
        style={{
          fontSize: 132,
          fontWeight: 900,
          lineHeight: 1.04,
          color: COLORS.gold,
          letterSpacing: -1,
          textAlign: 'center',
          opacity: t1,
          transform: `translateY(${((1 - t1) * 46 + by).toFixed(1)}px)`,
          textShadow: '0 10px 36px rgba(0,0,0,.7)',
        }}
      >
        {tr(lang, 'Votez S.O.S.', 'Vote S.O.S.')}
      </div>
      <div
        style={{
          fontSize: 60,
          fontWeight: 900,
          color: COLORS.white,
          textAlign: 'center',
          opacity: t2,
          transform: `translateY(${((1 - t2) * 36 + by).toFixed(1)}px)`,
          textShadow: '0 6px 22px rgba(0,0,0,.7)',
        }}
      >
        {tr(lang, 'Lokoundjé d’abord, ensemble on avance.', 'Lokoundjé first, together we move forward.')}
      </div>
      <div style={{display: 'flex', width: 640 * bar, height: 10, borderRadius: 5, overflow: 'hidden', opacity: bar, transform: `translateY(${by.toFixed(1)}px)`}}>
        <div style={{flex: 1, background: COLORS.blue}} />
        <div style={{flex: 1, background: COLORS.green}} />
        <div style={{flex: 1, background: COLORS.gold}} />
        <div style={{flex: 1, background: COLORS.red}} />
      </div>
      <FloatingBadge label="2027–2032" sublabel={tr(lang, 'ENSEMBLE, ON AVANCE', 'TOGETHER, WE MOVE FORWARD')} delayInFrames={35} />
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/**
 * Séquence 6 (138–160 s) — Finale : les cinq archétypes réunis devant
 * l'Hôtel de Ville, puis l'appel au vote. 5 sous-plans de 4,5 s, calés sur
 * les cues du MASTER (138/142,5/147/151,5/156 s).
 * Entrées locales : 0 · 135 · 270 · 405 · 540 (frames).
 */
export const Seq6Finale: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur} inF={12} outF={30}>
    {/* 1 · 138–142 s — Aîné : carton S.O.S 2027–2032 */}
    <Shot from={0} to={135} speaker="aine" name="6-1 Carton S.O.S">
      <SosCard lang={lang} delay={2} />
    </Shot>

    {/* 2 · 142,5–147 s — Femme : produire et transformer */}
    <Shot from={135} to={270} mode="slideR" speaker="femme" name="6-2 Photo vivres">
      <PhotoShot
        src={ASSETS.vivres}
        label="Vivres transformés sur place"
        dur={135}
        lang={lang}
        kicker={tr(lang, 'PRODUIRE & TRANSFORMER', 'PRODUCE & PROCESS')}
        title={tr(lang, 'Sur place, pour nous tous', 'Right here, for all of us')}
        sub={tr(lang, 'Une commune qui transforme', 'A commune that processes')}
        kbFrom={1.05}
        kbTo={1.17}
        position="center 55%"
      />
    </Shot>

    {/* 3 · 147–151,5 s — Jeune : des emplois ici */}
    <Shot from={270} to={405} speaker="jeune" name="6-3 Flow E emplois">
      <FlowHero
        scene="E"
        lang={lang}
        dur={135}
        title={tr(lang, 'Des emplois ici', 'Jobs right here')}
        sub={tr(lang, 'Sans quitter nos villages', 'Without leaving our villages')}
        chips={[
          tr(lang, 'Emplois locaux', 'Local jobs'),
          tr(lang, 'Jeunes formés', 'Youth trained'),
          tr(lang, 'Zéro village oublié', 'No village forgotten'),
        ]}
        hint={tr(lang, 'Final : ensemble, on avance', 'Finale: together, we move forward')}
      />
    </Shot>

    {/* 4 · 151,5–156 s — Bagyeli : aucun laissé de côté, devant l'Hôtel de Ville */}
    <Shot from={405} to={540} mode="slideL" speaker="bagyeli" name="6-4 Photo rassemblement">
      <PhotoShot
        src={ASSETS.rassemblement}
        label="Rassemblement devant l'Hôtel de Ville"
        dur={135}
        lang={lang}
        kicker={tr(lang, 'ENSEMBLE', 'TOGETHER')}
        title={tr(lang, 'Aucun laissé de côté', 'No one left behind')}
        sub={tr(lang, 'Devant notre Hôtel de Ville', 'Before our Town Hall')}
        kbFrom={1.06}
        kbTo={1.2}
        avantApres={false}
        pos="tl"
        titleSize={86}
      />
    </Shot>

    {/* 5 · 156–160 s — Narrateur : appel au vote */}
    <Shot from={540} to={dur} name="6-5 Outro vote">
      <Outro lang={lang} />
    </Shot>
  </SceneFade>
);
