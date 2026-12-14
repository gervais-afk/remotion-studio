import React from 'react';
import {SceneFade} from '../components/Common';
import {FlowNetwork} from '../components/FlowNetwork';
import {
  BigCount,
  FlowHero,
  PanelPhoto,
  PanelStat,
  PhotoShot,
  Shot,
  SplitShot,
  StatShot,
  PhoneIcon,
} from '../components/CinemaShots';
import {ASSETS} from '../lib/assets';
import {COLORS, tr, type Lang} from '../theme';

/**
 * Séquence 3 (20–50 s) — Pilier 1 : Services Numériques.
 * 6 sous-plans plein écran de 4–7 s, entrées à −0.3 s des cues,
 * transitions fondu / glissement de 12 frames avec recouvrement.
 * Entrées locales : 0 · 141 · 351 · 471 · 591 · 741 (frames).
 */
export const Seq3Services: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · Personnage animé plein écran */}
    <Shot from={0} to={141} name="3-1 Flow B">
      <FlowHero
        scene="B"
        lang={lang}
        dur={141}
        badge={{n: 1, label: tr(lang, 'PILIER', 'PILLAR'), color: COLORS.red}}
        title={tr(lang, 'Services Numériques', 'Digital Services')}
        sub={tr(lang, 'La Mairie dans chaque village', 'The Town Hall in every village')}
        chips={[
          tr(lang, 'Guichet numérique', 'Digital counter'),
          tr(lang, 'État civil en ligne', 'Online civil registry'),
          tr(lang, 'Aucun village oublié', 'No village left behind'),
        ]}
        hint={tr(lang, 'Pilier 1 : services numériques', 'Pillar 1: digital services')}
      />
    </Shot>

    {/* 2 · Photo plein écran Avant/Après — sans heures de marche */}
    <Shot from={141} to={351} mode="slideR" name="3-2 Photo route">
      <PhotoShot
        src={ASSETS.route}
        label="Route villageoise"
        dur={210}
        lang={lang}
        kicker={tr(lang, 'MOBILITÉ', 'MOBILITY')}
        title={tr(lang, 'Sans des heures de marche', 'Without hours of walking')}
        sub={tr(lang, 'La Mairie vient à vous', 'The Town Hall comes to you')}
        kbFrom={1.05}
        kbTo={1.2}
        position="center 60%"
      />
    </Shot>

    {/* 3 · Photo plein écran Avant/Après — état civil */}
    <Shot from={351} to={471} name="3-3 Photo état civil">
      <PhotoShot
        src={ASSETS.etatCivil}
        label="État civil"
        dur={120}
        lang={lang}
        kicker={tr(lang, 'DÉMARCHES', 'PAPERWORK')}
        title={tr(lang, 'À portée de téléphone', 'Within reach of your phone')}
        sub={tr(lang, 'État civil · démarches · informations', 'Civil registry · paperwork · information')}
        kbFrom={1.04}
        kbTo={1.14}
      />
    </Shot>

    {/* 4 · Infographie chiffrée plein écran — 3 services */}
    <Shot from={471} to={591} mode="slideL" name="3-4 Stat services">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'SERVICES EN LIGNE', 'ONLINE SERVICES')}
        big={<BigCount to={3} start={10} dur={45} />}
        title={tr(lang, 'services à portée de téléphone', 'services within reach')}
        sub={tr(lang, 'État civil · démarches · informations', 'Civil registry · paperwork · information')}
        visual={<PhoneIcon />}
        bgFrom="#0A5CA3"
        bgTo={COLORS.navy}
        color={COLORS.green}
      />
    </Shot>

    {/* 5 · Split-screen 60/40 — Bagyeli de Bipaga (portrait, jamais plein cadre) */}
    <Shot from={591} to={741} name="3-5 Split Bagyeli">
      <SplitShot
        ratio={60}
        left={<PanelPhoto src={ASSETS.bagyeliPortrait} label="Populations Bagyeli de Bipaga" dur={150} kbFrom={1.06} kbTo={1.2} />}
        right={
          <PanelStat
            lang={lang}
            kicker="BIPAGA · FIFINDA"
            big={<span style={{fontSize: 76, lineHeight: 1.06}}>{tr(lang, "Personne n'est laissé de côté", 'No one is left behind')}</span>}
            title={tr(lang, 'Des Bagyeli à Fifinda', 'From Bagyeli to Fifinda')}
            sub={tr(lang, 'Une seule commune, une seule famille', 'One municipality, one family')}
            color={COLORS.gold}
            bgFrom="#0A5CA3"
            bgTo={COLORS.ink}
          />
        }
      />
    </Shot>

    {/* 6 · Infographie chiffrée plein écran — 36 villages */}
    <Shot from={741} to={dur} mode="slideR" name="3-6 Stat 36 villages">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'COMMUNE DE LOKOUNDJÉ', 'LOKOUNDJÉ MUNICIPALITY')}
        big={<BigCount to={36} start={12} dur={60} />}
        title={tr(lang, 'villages connectés', 'connected villages')}
        sub={tr(lang, 'Chaque village relié à la Mairie', 'Every village linked to the Town Hall')}
        visual={<FlowNetwork width={920} height={430} hubLabel="FIFINDA"  />}
        bgFrom="#0A5CA3"
        bgTo={COLORS.ink}
        color={COLORS.gold}
      />
    </Shot>
  </SceneFade>
);
