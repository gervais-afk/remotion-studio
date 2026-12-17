import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BlueprintReveal} from '../../../../shared/BlueprintReveal';
import {SceneFade} from '../components/Common';
import {
  BigCount,
  CountRange,
  FlowHero,
  PhotoShot,
  PinIcon,
  Shot,
  StatShot,
  TransparencyFlow,
} from '../components/CinemaShots';
import {ASSETS} from '../lib/assets';
import {COLORS, tr, type Lang} from '../theme';

/** Cellule de chiffre pour les rangées d'infographie (taille maîtrisée). */
const StatCell: React.FC<{color: string; label: string; children: React.ReactNode}> = ({
  color,
  label,
  children,
}) => (
  <div
    style={{
      background: 'rgba(2,10,20,.82)',
      border: `3px solid ${color}`,
      borderRadius: 22,
      padding: '16px 36px 20px',
      minWidth: 320,
      boxShadow: '0 18px 44px rgba(0,0,0,.5)',
      textAlign: 'center',
    }}
  >
    <div
      style={{
        fontSize: 116,
        fontWeight: 900,
        lineHeight: 1,
        color,
        fontVariantNumeric: 'tabular-nums',
        textShadow: '0 10px 34px rgba(0,0,0,.6)',
      }}
    >
      {children}
    </div>
    <div
      style={{
        fontSize: 23,
        fontWeight: 800,
        color: COLORS.white,
        letterSpacing: 3,
        textTransform: 'uppercase',
        marginTop: 12,
      }}
    >
      {label}
    </div>
  </div>
);

/**
 * Séquence 5 (100–138 s) — Pilier 3 : la souveraineté, prouvée par l'Aîné
 * (Aîné ↔ Narrateur). 8 sous-plans, calés sur les cues du MASTER
 * (100/105/110/115/120/125/130/135 s) — le dernier beat dure 3 s.
 * Entrées locales : 0 · 150 · 300 · 450 · 600 · 750 · 900 · 1050 (frames).
 */
export const Seq5Sovereignty: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · 100–105 s — Aîné : quatre annexes, un conseiller, l'hôtel de ville */}
    <Shot from={0} to={150} speaker="aine" name="5-1 Flow D annexes">
      <FlowHero
        scene="D"
        lang={lang}
        dur={150}
        title={tr(lang, 'Décider au plus près', 'Decide closer to home')}
        sub={tr(lang, '4 annexes, un conseiller permanent', '4 offices, one permanent councillor')}
        chips={[
          tr(lang, '4 annexes', '4 offices'),
          tr(lang, 'Conseiller permanent', 'Permanent councillor'),
          tr(lang, 'Hôtel de Ville, Fifinda', 'Town Hall, Fifinda'),
        ]}
        hint={tr(lang, 'Souveraineté : les annexes', 'Sovereignty: the offices')}
      />
    </Shot>

    {/* 2 · 105–110 s — Narrateur : compteur 46 % → 80 % */}
    <Shot from={150} to={300} mode="slideR" name="5-2 Stat eau 46→80">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'EAU POTABLE', 'DRINKING WATER')}
        variant="photo"
        photoSrc={ASSETS.chateauEau}
        big={<CountRange from={46} to={80} start={12} dur={70} suffix=" %" />}
        title={tr(lang, 'd’accès à l’eau en 2032', 'access to water by 2032')}
        sub={tr(lang, '46 % aujourd’hui — la cible est 80 %', '46% today — the target is 80%')}
      />
    </Shot>

    {/* 3 · 110–115 s — Aîné : châteaux d'eau réparés, forages COGES */}
    <Shot from={300} to={450} speaker="aine" name="5-3 Photo forages">
      <PhotoShot
        src={ASSETS.forage}
        label="Forage communautaire"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'CHÂTEAUX D’EAU & FORAGES', 'TOWERS & BOREHOLES')}
        title={tr(lang, 'Réparés, avec COGES', 'Repaired, with COGES')}
        sub={tr(lang, 'Trois châteaux d’eau, 38 forages en service', 'Three water towers, 38 boreholes running')}
        kbFrom={1.04}
        kbTo={1.15}
        position="center 55%"
      />
    </Shot>

    {/* 4 · 115–120 s — Narrateur : deux centres de santé, mortalité −50 % */}
    <Shot from={450} to={600} mode="slideL" name="5-4 Photo clinique">
      <PhotoShot
        src={ASSETS.clinique}
        label="Centre de santé"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'SANTÉ DE PROXIMITÉ', 'CARE CLOSE BY')}
        stat={<BigCount to={2} start={12} dur={55} />}
        title={tr(lang, 'centres de santé neufs', 'new health centres')}
        sub={tr(lang, 'Bipaga 1 · Bonguen — mortalité −50 %', 'Bipaga 1 · Bonguen — mortality −50%')}
        kbFrom={1.05}
        kbTo={1.16}
        position="center 45%"
        pos="tl"
      />
    </Shot>

    {/* 5 · 120–125 s — Aîné : 108 km d'électricité, 46 km de routes */}
    <Shot from={600} to={750} speaker="aine" name="5-5 Stat réseaux">
      <AbsoluteFill>
        <BlueprintReveal durationInFrames={70} label=""
          widthLabel="108 km" heightLabel="46 km" dimBox={{xMin: 460, yMin: 260, xMax: 1430, yMax: 760}}
          segments={[
            {x1: 460, y1: 600, x2: 780, y2: 430, w: 8}, {x1: 780, y1: 430, x2: 1080, y2: 530, w: 8},
            {x1: 1080, y1: 530, x2: 1430, y2: 260, w: 8}, {x1: 780, y1: 430, x2: 840, y2: 760, w: 5},
            {x1: 840, y1: 760, x2: 1300, y2: 680, w: 5},
          ]} />
        <div style={{position: 'absolute', bottom: 230, left: 120, right: 120, display: 'flex', justifyContent: 'center', gap: 30}}>
          <StatCell color="#C89B3C" label={tr(lang, 'Réseau électrique', 'Power grid')}><BigCount to={108} start={65} dur={55} suffix=" km" suffixSize={44} /></StatCell>
          <StatCell color="#57D982" label={tr(lang, 'Routes reprofilées', 'Roads regraded')}><BigCount to={46} start={70} dur={55} suffix=" km" suffixSize={44} /></StatCell>
        </div>
      </AbsoluteFill>
    </Shot>

    {/* 6 · 125–130 s — Narrateur : Ville verte & PUGDT, terres sécurisées */}
    <Shot from={750} to={900} mode="slideR" name="5-6 Stat PUGDT">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'VILLE VERTE & PUGDT', 'GREEN TOWN & PUGDT')}
        variant="photo"
        photoSrc={ASSETS.mapVillages}
        align="left"
        visual={<PinIcon />}
        big={<span style={{fontSize: 150}}>PUGDT</span>}
        title={tr(lang, 'nos terres sécurisées', 'our land secured')}
        sub={tr(lang, 'Jardin botanique · reboisement · titre foncier', 'Botanical garden · replanting · land titles')}
      />
    </Shot>

    {/* 7 · 130–135 s — Aîné : le schéma de transparence animé */}
    <Shot from={900} to={1050} speaker="aine" name="5-7 Schéma transparence">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'TRANSPARENCE PROUVÉE', 'PROVEN TRANSPARENCY')}
        variant="light"
        visual={<TransparencyFlow lang={lang} delay={8} tone="light" />}
        title={tr(lang, 'Chaque franc tracé', 'Every franc tracked')}
        sub={tr(lang, 'Du PCD jusqu’au comité citoyen', 'From the PCD to the citizen committee')}
      />
    </Shot>

    {/* 8 · 135–138 s — Narrateur : 1 042 M FEICOM (beat court) */}
    <Shot from={1050} to={dur} name="5-8 Stat FEICOM">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'MOBILISATION', 'FUNDING MOBILISED')}
        variant="light"
        align="left"
        big={<CountRange from={0} to={1042} start={8} dur={45} suffix=" M FCFA" suffixSize={58} />}
        title={tr(lang, 'de péréquation FEICOM', 'of FEICOM equalisation')}
        sub={tr(lang, 'FEICOM · PNDP · comités citoyens', 'FEICOM · PNDP · citizen committees')}
      />
    </Shot>
  </SceneFade>
);
