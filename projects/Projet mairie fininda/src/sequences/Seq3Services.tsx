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
 * 6 sous-plans plein écran de 5 s, calés au frame près sur les cues
 * du MASTER (20/25/30/35/40/45/50 s) — aucune voix coupée.
 * Entrées locales : 0 · 150 · 300 · 450 · 600 · 750 (frames).
 */
export const Seq3Services: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · 20–25 s — ouverture du pilier */}
    <Shot from={0} to={150} name="3-1 Flow B">
      <FlowHero
        scene="B"
        lang={lang}
        dur={150}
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

    {/* 2 · 25–30 s — carte publique des chantiers, signalement des pannes */}
    <Shot from={150} to={300} mode="slideR" name="3-2 Photo route">
      <PhotoShot
        src={ASSETS.route}
        label="Route villageoise"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'TRANSPARENCE', 'TRANSPARENCY')}
        title={tr(lang, 'Carte publique des chantiers', 'Public map of works')}
        sub={tr(lang, 'Signalez les pannes en un clic', 'Report breakdowns in one click')}
        kbFrom={1.05}
        kbTo={1.2}
        position="center 60%"
      />
    </Shot>

    {/* 3 · 30–35 s — espaces multimédias, mobile money, reçu numérique */}
    <Shot from={300} to={450} name="3-3 Photo paiement">
      <PhotoShot
        src={ASSETS.paiement}
        label="Paiement mobile money"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'MOBILE MONEY', 'MOBILE MONEY')}
        title={tr(lang, 'Payer sans bouger', 'Pay without moving')}
        sub={tr(lang, 'Espaces multimédias · reçu numérique', 'Multimedia spaces · digital receipt')}
        kbFrom={1.04}
        kbTo={1.14}
      />
    </Shot>

    {/* 4 · 35–40 s — CNI et actes de naissance pour tous */}
    <Shot from={450} to={600} mode="slideL" name="3-4 Stat CNI">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'ÉTAT CIVIL EN LIGNE', 'ONLINE CIVIL REGISTRY')}
        big={<span style={{fontSize: 150}}>CNI</span>}
        title={tr(lang, 'et actes de naissance pour tous', 'and birth certificates for all')}
        sub={tr(lang, 'Sans déplacement coûteux', 'Without costly trips')}
        visual={<PhoneIcon />}
        bgFrom="#0A5CA3"
        bgTo={COLORS.navy}
        color={COLORS.green}
      />
    </Shot>

    {/* 5 · 40–45 s — équipes d'état civil jusqu'aux campements Bagyeli */}
    <Shot from={600} to={750} name="3-5 Split Bagyeli">
      <SplitShot
        ratio={60}
        left={<PanelPhoto src={ASSETS.bagyeliPortrait} label="Populations Bagyeli de Bipaga" dur={150} kbFrom={1.06} kbTo={1.2} />}
        right={
          <PanelStat
            lang={lang}
            kicker="BIPAGA · FIFINDA"
            big={
              <span style={{fontSize: 76, lineHeight: 1.06}}>
                {tr(lang, 'Les équipes viennent à vous', 'Teams come to you')}
              </span>
            }
            title={tr(lang, 'État civil dans les campements', 'Civil registry in the camps')}
            sub={tr(lang, 'Bagyeli de Bipaga à Fifinda', 'Bagyeli from Bipaga to Fifinda')}
            color={COLORS.gold}
            bgFrom="#0A5CA3"
            bgTo={COLORS.ink}
          />
        }
      />
    </Shot>

    {/* 6 · 45–50 s — 36 villages connectés, de Bipaga à Fifinda */}
    <Shot from={750} to={dur} mode="slideR" name="3-6 Stat 36 villages">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'COMMUNE DE LOKOUNDJÉ', 'LOKOUNDJÉ MUNICIPALITY')}
        big={<BigCount to={36} start={12} dur={60} />}
        title={tr(lang, 'villages connectés', 'connected villages')}
        sub={tr(lang, "De Bipaga à Fifinda, personne n'est laissé de côté", 'From Bipaga to Fifinda, no one is left behind')}
        visual={<FlowNetwork width={920} height={430} hubLabel="FIFINDA" />}
        bgFrom="#0A5CA3"
        bgTo={COLORS.ink}
        color={COLORS.gold}
      />
    </Shot>
  </SceneFade>
);
