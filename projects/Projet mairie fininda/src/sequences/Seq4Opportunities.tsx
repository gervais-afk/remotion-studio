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
 * 6 sous-plans plein écran de 5 s, calés au frame près sur les cues
 * du MASTER (50/55/60/65/70/75/80 s) — aucune voix coupée.
 * Entrées locales : 0 · 150 · 300 · 450 · 600 · 750 (frames).
 */
export const Seq4Opportunities: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · 50–55 s — ouverture du pilier */}
    <Shot from={0} to={150} name="4-1 Flow C">
      <FlowHero
        scene="C"
        lang={lang}
        dur={150}
        badge={{n: 2, label: tr(lang, 'PILIER', 'PILLAR'), color: COLORS.red}}
        title={tr(lang, 'Opportunités Locales', 'Local Opportunities')}
        sub={tr(lang, 'Produire et transformer ici', 'Produce and process right here')}
        chips={[
          tr(lang, '50 % vivres locaux', '50% local food'),
          tr(lang, '25 % de cacao', '25% cocoa'),
          tr(lang, '20 % d’huile de palme', '20% palm oil'),
          tr(lang, 'Marché de Bidou', 'Bidou market'),
        ]}
        hint={tr(lang, 'Pilier 2 : opportunités locales', 'Pillar 2: local opportunities')}
      />
    </Shot>

    {/* 2 · 55–60 s — vivres 50 %, cacao 25 %, huile de palme 20 % */}
    <Shot from={150} to={300} mode="slideL" name="4-2 Photo vivres">
      <PhotoShot
        src={ASSETS.vivres}
        label="Vivres locaux"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'PRODUCTION LOCALE', 'LOCAL PRODUCTION')}
        title={tr(lang, 'de vivres locaux', 'local food')}
        stat={
          <div style={{fontSize: 168, fontWeight: 900, lineHeight: 1, color: COLORS.gold, textShadow: '0 10px 36px rgba(0,0,0,.7)', fontVariantNumeric: 'tabular-nums'}}>
            <BigCount to={50} start={16} dur={55} suffix=" %" />
          </div>
        }
        sub={tr(lang, '25 % de cacao · 20 % d’huile de palme', '25% cocoa · 20% palm oil')}
        kbFrom={1.05}
        kbTo={1.18}
      />
    </Shot>

    {/* 3 · 60–65 s — deux scieries & menuiseries, marché de Bidou */}
    <Shot from={300} to={450} name="4-3 Photo Bidou">
      <PhotoShot
        src={ASSETS.bidou}
        label="Marché de Bidou"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'TRANSFORMATION LOCALE', 'LOCAL PROCESSING')}
        title={tr(lang, 'Scieries & menuiseries communales', 'Sawmills & communal joineries')}
        sub={tr(lang, 'Et le marché de Bidou pour en vendre', 'And the Bidou market to sell them')}
        kbFrom={1.05}
        kbTo={1.18}
      />
    </Shot>

    {/* 4 · 65–70 s — axe Fifinda–embouchure, auberge & restaurant municipal */}
    <Shot from={450} to={600} mode="slideR" name="4-4 Split littoral">
      <SplitShot
        left={<PanelPhoto src={ASSETS.littoral} label="Littoral de Lokoundjé" dur={150} kbFrom={1.04} kbTo={1.16} />}
        right={
          <PanelStat
            lang={lang}
            kicker={tr(lang, 'AXE FIFINDA–EMBOUCHURE', 'FIFINDA–MOUTH AXIS')}
            visual={<Wave delay={8} />}
            big={<BigCount to={30} start={14} dur={55} suffix=" km" />}
            title={tr(lang, 'de littoral valorisés', 'of coastline developed')}
            sub={tr(lang, 'Auberge & restaurant municipal', 'Municipal inn & restaurant')}
            color={COLORS.white}
            bgFrom="#16944A"
            bgTo={COLORS.deepGreen}
          />
        }
      />
    </Shot>

    {/* 5 · 70–75 s — Crédit Municipal, jusqu'aux chantiers HIMO */}
    <Shot from={600} to={750} mode="slideL" name="4-5 Stat crédit">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'FINANCER', 'FUNDING')}
        big={<span style={{fontSize: 150}}>{tr(lang, 'Crédit', 'Credit')}</span>}
        title={tr(lang, 'Municipal pour financer vos projets', 'Municipal Credit for your projects')}
        sub={tr(lang, 'Jusqu’aux chantiers HIMO', 'Down to HIMO work sites')}
        visual={<Coins delay={8} />}
        bgFrom="#16944A"
        bgTo={COLORS.ink}
        color={COLORS.gold}
      />
    </Shot>

    {/* 6 · 75–80 s — plus de dix jeunes accompagnés / an */}
    <Shot from={750} to={dur} name="4-6 Stat jeunes">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'JEUNESSE', 'YOUTH')}
        big={<BigCount to={10} start={14} dur={45} />}
        title={tr(lang, 'jeunes accompagnés / an', 'youth supported / year')}
        sub={tr(lang, 'Formation, stage, installation', 'Training, internship, start-up')}
        visual={<People delay={8} />}
        chips={[
          tr(lang, 'Chantiers HIMO', 'HIMO work sites'),
          tr(lang, 'Agriculture', 'Agriculture'),
          tr(lang, 'Élevage', 'Livestock'),
        ]}
        bgFrom="#16944A"
        bgTo={COLORS.ink}
        color={COLORS.red}
      />
    </Shot>
  </SceneFade>
);
