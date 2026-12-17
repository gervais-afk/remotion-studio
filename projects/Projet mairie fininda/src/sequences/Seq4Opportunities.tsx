import React from 'react';
import {SceneFade} from '../components/Common';
import {
  BigCount,
  FlowHero,
  People,
  PhotoShot,
  Shot,
  StatShot,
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
 * Séquence 4 (60–100 s) — Pilier 2 : les opportunités, parlées par ceux qui
 * les vivent (Femme ↔ Jeune pêcheur ↔ Narrateur). 8 sous-plans de 5 s, calés
 * sur les cues du MASTER (60/65/70/75/80/85/90/95 s).
 * Entrées locales : 0 · 150 · 300 · 450 · 600 · 750 · 900 · 1050 (frames).
 */
export const Seq4Opportunities: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · 60–65 s — Femme : ma banque communale, guichet pilote 2029 */}
    <Shot from={0} to={150} speaker="femme" name="4-1 Flow C banque">
      <FlowHero
        scene="C"
        lang={lang}
        dur={150}
        title={tr(lang, 'Ma banque communale', 'My communal bank')}
        sub={tr(lang, 'Guichet pilote en 2029', 'Pilot desk in 2029')}
        chips={[
          tr(lang, 'Crédit municipal', 'Municipal credit'),
          tr(lang, 'Épargne locale', 'Local savings'),
          tr(lang, 'Jeunes & femmes', 'Youth & women'),
        ]}
        hint={tr(lang, 'Opportunités : la banque', 'Opportunities: the bank')}
      />
    </Shot>

    {/* 2 · 65–70 s — Narrateur : le crédit cacao adossé au magasin de Bella */}
    <Shot from={150} to={300} mode="slideR" name="4-2 Photo crédit cacao">
      <PhotoShot
        src={ASSETS.magasin}
        label="Magasin de Bella"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'CRÉDIT CACAO', 'COCOA CREDIT')}
        title={tr(lang, 'Adossé au magasin de Bella', 'Backed by the Bella warehouse')}
        sub={tr(lang, 'Remboursé à la vente de la récolte', 'Repaid when the crop is sold')}
        kbFrom={1.04}
        kbTo={1.16}
        position="center 55%"
      />
    </Shot>

    {/* 3 · 70–75 s — Femme : la moitié de nos vivres transformés sur place */}
    <Shot from={300} to={450} speaker="femme" name="4-3 Flow F vivres">
      <FlowHero
        scene="F"
        lang={lang}
        dur={150}
        title={tr(lang, '50 % de nos vivres, transformés ici', '50% of our food, processed here')}
        sub={tr(lang, 'Décortiqueuses · moulins · ensacheuses', 'Shellers · mills · baggers')}
        chips={[
          tr(lang, 'Transformation locale', 'Local processing'),
          tr(lang, 'Emplois locaux', 'Local jobs'),
          tr(lang, 'Pour nous tous', 'For all of us'),
        ]}
        hint={tr(lang, 'Opportunités : transformer', 'Opportunities: processing')}
      />
    </Shot>

    {/* 4 · 75–80 s — Jeune pêcheur : le marché de Bidou, 50 M, deux scieries */}
    <Shot from={450} to={600} mode="slideL" speaker="jeune" speakerLabel={tr(lang, 'JEUNE PÊCHEUR', 'YOUNG FISHERMAN')} name="4-4 Photo Bidou">
      <PhotoShot
        src={ASSETS.bidou}
        label="Marché de Bidou"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'MARCHÉ DE BIDOU', 'BIDOU MARKET')}
        title={tr(lang, '50 M FCFA de débouchés', '50 M FCFA of markets')}
        sub={tr(lang, 'Et deux scieries communales', 'Plus two communal sawmills')}
        kbFrom={1.05}
        kbTo={1.17}
      />
    </Shot>

    {/* 5 · 80–85 s — Narrateur : élevage, aviaires, étangs */}
    <Shot from={600} to={750} name="4-5 Stat élevage">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'ÉLEVAGE & PISCICULTURE', 'LIVESTOCK & FISHING')}
        visual={
          <div style={{display: 'flex', gap: 30, alignItems: 'stretch'}}>
            <StatCell color={COLORS.green} label={tr(lang, 'Fermes porcines', 'Pig farms')}>
              <BigCount to={4} start={12} dur={55} />
            </StatCell>
            <StatCell color={COLORS.gold} label={tr(lang, 'Fermes aviaires', 'Poultry farms')}>
              <BigCount to={10} start={18} dur={55} />
            </StatCell>
          </div>
        }
        title={tr(lang, 'Et des étangs piscicoles', 'And fish ponds')}
        sub={tr(lang, 'Sur le Nyong et la Lokoundjé', 'On the Nyong and Lokoundje rivers')}
      />
    </Shot>

    {/* 6 · 85–90 s — Femme : l'axe Fifinda–embouchure */}
    <Shot from={750} to={900} mode="slideR" speaker="femme" name="4-6 Photo littoral">
      <PhotoShot
        src={ASSETS.littoral}
        label="Littoral de Lokoundjé"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'AXE FIFINDA–EMBOUCHURE', 'FIFINDA–MOUTH AXIS')}
        title={tr(lang, 'Auberge & restaurant municipaux', 'Municipal inn & restaurant')}
        sub={tr(lang, '30 km de littoral à valoriser', '30 km of coast to unlock')}
        kbFrom={1.05}
        kbTo={1.18}
        position="center 60%"
      />
    </Shot>

    {/* 7 · 90–95 s — Jeune : 70 % des jeunes formés */}
    <Shot from={900} to={1050} speaker="jeune" speakerLabel={tr(lang, 'JEUNE PÊCHEUR', 'YOUNG FISHERMAN')} name="4-7 Stat 70 %">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'FORMATION DES JEUNES', 'YOUTH TRAINING')}
        visual={<People />}
        big={<BigCount to={70} start={12} dur={60} suffix=" %" />}
        title={tr(lang, 'des jeunes formés', 'of youth trained')}
        sub={tr(lang, 'Vers l’emploi et l’auto-emploi', 'Towards jobs and self-employment')}
      />
    </Shot>

    {/* 8 · 95–100 s — Narrateur : embauche locale */}
    <Shot from={1050} to={dur} name="4-8 Stat embauche locale">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'PRIORITÉ LOCALE', 'LOCAL FIRST')}
        variant="light"
        title={tr(lang, 'Embauche locale', 'Local hiring')}
        sub={tr(lang, 'Stages et commandes sur le territoire', 'Internships and contracts on home soil')}
        chips={['SOCAPALM', 'HEVECAM', 'PHP', 'SNH']}
      />
    </Shot>
  </SceneFade>
);
