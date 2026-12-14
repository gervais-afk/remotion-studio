import React from 'react';
import {SceneFade} from '../components/Common';
import {
  BigCount,
  Coins,
  FlowHero,
  PanelPhoto,
  PanelStat,
  People,
  PhotoShot,
  Shot,
  SplitShot,
  StatShot,
  Wave,
} from '../components/CinemaShots';
import {ASSETS} from '../lib/assets';
import {COLORS, tr, type Lang} from '../theme';

/**
 * Séquence 4 (50–80 s) — Pilier 2 : Opportunités Locales.
 * 5 sous-plans plein écran de 4–7 s, entrées à −0.3 s des cues,
 * transitions glissement / fondu de 12 frames avec recouvrement.
 * Entrées locales : 0 · 141 · 351 · 531 · 711 (frames).
 */
export const Seq4Opportunities: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · Personnage animé plein écran */}
    <Shot from={0} to={141} name="4-1 Flow C">
      <FlowHero
        scene="C"
        lang={lang}
        dur={141}
        badge={{n: 2, label: tr(lang, 'PILIER', 'PILLAR'), color: COLORS.red}}
        title={tr(lang, 'Opportunités Locales', 'Local Opportunities')}
        sub={tr(lang, 'Vivres, littoral, crédit, jeunes', 'Food, coast, credit, youth')}
        chips={[
          tr(lang, '50 % vivres locaux', '50% local food'),
          tr(lang, '30 km de littoral', '30 km of coastline'),
          tr(lang, 'Crédit Municipal', 'Municipal Credit'),
          tr(lang, '10 jeunes / an', '10 youth / year'),
        ]}
        hint={tr(lang, 'Pilier 2 : opportunités locales', 'Pillar 2: local opportunities')}
      />
    </Shot>

    {/* 2 · Photo plein écran Avant/Après + chiffre 50 % */}
    <Shot from={141} to={351} mode="slideL" name="4-2 Photo vivres">
      <PhotoShot
        src={ASSETS.vivres}
        label="Vivres locaux"
        dur={210}
        lang={lang}
        kicker={tr(lang, 'PRODUCTION LOCALE', 'LOCAL PRODUCTION')}
        title={tr(lang, 'de vivres locaux', 'local food')}
        stat={
          <div style={{fontSize: 168, fontWeight: 900, lineHeight: 1, color: COLORS.gold, textShadow: '0 10px 36px rgba(0,0,0,.7)', fontVariantNumeric: 'tabular-nums'}}>
            <BigCount to={50} start={16} dur={55} suffix=" %" />
          </div>
        }
        sub={tr(lang, "Nos producteurs d'abord", 'Our producers first')}
        kbFrom={1.05}
        kbTo={1.18}
      />
    </Shot>

    {/* 3 · Split-screen 50/50 — littoral + infographie 30 km */}
    <Shot from={351} to={531} name="4-3 Split littoral">
      <SplitShot
        left={<PanelPhoto src={ASSETS.littoral} label="Littoral de Lokoundjé" dur={180} kbFrom={1.04} kbTo={1.16} />}
        right={
          <PanelStat
            lang={lang}
            kicker={tr(lang, 'LITTORAL', 'COASTLINE')}
            visual={<Wave delay={8} />}
            big={<BigCount to={30} start={14} dur={55} suffix=" km" />}
            title={tr(lang, 'de littoral valorisés', 'of coastline developed')}
            sub={tr(lang, 'Pêche, commerce, tourisme', 'Fishing, trade, tourism')}
            color={COLORS.white}
            bgFrom="#16944A"
            bgTo={COLORS.deepGreen}
          />
        }
      />
    </Shot>

    {/* 4 · Infographie chiffrée plein écran — Crédit Municipal */}
    <Shot from={531} to={711} mode="slideR" name="4-4 Stat crédit">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'FINANCER', 'FUNDING')}
        big={<span style={{fontSize: 150}}>{tr(lang, 'Crédit', 'Credit')}</span>}
        title={tr(lang, 'Municipal pour financer les petits projets', 'Municipal Credit for small projects')}
        sub={tr(lang, 'Un guichet dédié aux projets locaux', 'A dedicated window for local projects')}
        visual={<Coins delay={8} />}
        bgFrom="#16944A"
        bgTo={COLORS.ink}
        color={COLORS.gold}
      />
    </Shot>

    {/* 5 · Split-screen 50/50 — marché de Bidou + 10 jeunes / an */}
    <Shot from={711} to={dur} name="4-5 Split jeunes">
      <SplitShot
        left={<PanelPhoto src={ASSETS.bidou} label="Marché de Bidou" dur={189} kbFrom={1.05} kbTo={1.18} />}
        right={
          <PanelStat
            lang={lang}
            kicker={tr(lang, 'JEUNESSE', 'YOUTH')}
            visual={<People delay={8} />}
            big={<BigCount to={10} start={14} dur={45} />}
            title={tr(lang, 'jeunes accompagnés / an', 'youth supported / year')}
            sub={tr(lang, 'Formation, stage, installation', 'Training, internship, start-up')}
            color={COLORS.red}
            bgFrom="#16944A"
            bgTo={COLORS.ink}
          />
        }
      />
    </Shot>
  </SceneFade>
);
