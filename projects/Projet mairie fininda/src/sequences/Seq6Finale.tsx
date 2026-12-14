import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LogoDuo, SceneFade, Vignette} from '../components/Common';
import {FlowHero, KineticTitle, PhotoShot, Shot, SosCard, useBreathY} from '../components/CinemaShots';
import {useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, tr, type Lang} from '../theme';

/** Signature de fin : Lokoundjé d'abord. Ensemble, on avance. */
const Outro: React.FC<{lang: Lang}> = ({lang}) => {
  const duo = useSpringIn(6, {damping: 13, stiffness: 110});
  const t1 = useSpringIn(14, {damping: 15, stiffness: 100});
  const t2 = useSpringIn(30, {damping: 15, stiffness: 100});
  const bar = useSpringIn(44, {damping: 16, stiffness: 90});
  const by = useBreathY(0.55, 5);
  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 26,
        fontFamily: FONT_STACK,
        background: 'radial-gradient(ellipse at 50% 38%, rgba(3,44,77,.92), rgba(2,10,20,.98))',
      }}
    >
      <div style={{opacity: duo, transform: `translateY(${by.toFixed(1)}px) scale(${(0.7 + duo * 0.3).toFixed(3)})`}}>
        <LogoDuo size={150} delay={6} gap={40} />
      </div>
      <div
        style={{
          fontSize: 126,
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
        {tr(lang, "Lokoundjé d'abord.", 'Lokoundjé first.')}
      </div>
      <div
        style={{
          fontSize: 66,
          fontWeight: 900,
          color: COLORS.white,
          textAlign: 'center',
          opacity: t2,
          transform: `translateY(${((1 - t2) * 36 + by).toFixed(1)}px)`,
          textShadow: '0 6px 22px rgba(0,0,0,.7)',
        }}
      >
        {tr(lang, 'Ensemble, on avance.', 'Together, we move forward.')}
      </div>
      <div style={{display: 'flex', width: 640 * bar, height: 10, borderRadius: 5, overflow: 'hidden', opacity: bar, transform: `translateY(${by.toFixed(1)}px)`}}>
        <div style={{flex: 1, background: COLORS.blue}} />
        <div style={{flex: 1, background: COLORS.green}} />
        <div style={{flex: 1, background: COLORS.gold}} />
        <div style={{flex: 1, background: COLORS.red}} />
      </div>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};

/**
 * Séquence 6 (110–135 s) — Final fédérateur.
 * 5 sous-plans plein écran de 5 s, calés au frame près sur les cues
 * du MASTER (110/115/120/125/130 s) — aucune voix coupée.
 * Entrées locales : 0 · 150 · 300 · 450 · 600 (frames).
 */
export const Seq6Finale: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur} inF={12} outF={30}>
    {/* 1 · 110–115 s — grand titre cinétique (battement photo à 90) */}
    <Shot from={0} to={150} name="6-1 Titre cinétique">
      <KineticTitle
        dur={150}
        kicker={tr(lang, 'COMMUNE DE LOKOUNDJÉ', 'LOKOUNDJÉ MUNICIPALITY')}
        bgSrc={ASSETS.echarpes}
        bgLabel="Écharpes RDPC / OFRDPC / YCPDM"
        bgAt={90}
        lines={[
          {text: tr(lang, 'UNE SEULE', 'ONE'), delay: 6},
          {text: tr(lang, 'COMMUNE.', 'MUNICIPALITY.'), color: COLORS.gold, delay: 30},
          {text: tr(lang, 'UNE SEULE', 'ONE'), delay: 62},
          {text: tr(lang, 'FAMILLE.', 'FAMILY.'), color: COLORS.red, delay: 94},
        ]}
      />
    </Shot>

    {/* 2 · 115–120 s — personnage animé : rassemblement */}
    <Shot from={150} to={300} mode="slideR" name="6-2 Flow E">
      <FlowHero
        scene="E"
        lang={lang}
        dur={150}
        kicker={tr(lang, 'MAISON COMMUNE', 'COMMON HOUSE')}
        title={tr(lang, "Rassemblés devant l'Hôtel de Ville", 'Gathered before the Town Hall')}
        sub={tr(lang, 'Bâtissons ensemble', 'Let us build together')}
        titleSize={70}
        hint={tr(lang, 'Final : rassemblement', 'Finale: the gathering')}
      />
    </Shot>

    {/* 3 · 120–125 s — carton S.O.S 2027–2032 */}
    <Shot from={300} to={450} mode="slideL" name="6-3 Carton S.O.S">
      <SosCard lang={lang} delay={2} />
    </Shot>

    {/* 4 · 125–130 s — le Projet de Société tient ses promesses */}
    <Shot from={450} to={600} name="6-4 Photo rassemblement">
      <PhotoShot
        src={ASSETS.rassemblement}
        label="Rassemblement devant l'Hôtel de Ville"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'PROJET DE SOCIÉTÉ', 'SOCIETAL PROJECT')}
        title={tr(lang, 'Tient ses promesses', 'Keeps its promises')}
        sub={tr(lang, 'Année après année', 'Year after year')}
        kbFrom={1.06}
        kbTo={1.2}
        avantApres={false}
        pos="tl"
        titleSize={78}
      />
    </Shot>

    {/* 5 · 130–135 s — signature de fin */}
    <Shot from={600} to={dur} name="6-5 Outro">
      <Outro lang={lang} />
    </Shot>
  </SceneFade>
);
