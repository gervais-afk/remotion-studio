import React from 'react';
import {SceneFade} from '../components/Common';
import {
  BigCount,
  BoltIcon,
  Coins,
  FlowHero,
  PanelPhoto,
  PanelStat,
  PhotoShot,
  RoadIcon,
  Shot,
  SplitShot,
  StatShot,
} from '../components/CinemaShots';
import {ASSETS} from '../lib/assets';
import {COLORS, tr, type Lang} from '../theme';

/**
 * Séquence 5 (80–110 s) — Pilier 3 : Souveraineté de Proximité.
 * 6 sous-plans plein écran de 5 s, calés au frame près sur les cues
 * du MASTER (80/85/90/95/100/105/110 s) — aucune voix coupée.
 * Entrées locales : 0 · 150 · 300 · 450 · 600 · 750 (frames).
 */
export const Seq5Sovereignty: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · 80–85 s — ouverture du pilier */}
    <Shot from={0} to={150} name="5-1 Flow D">
      <FlowHero
        scene="D"
        lang={lang}
        dur={150}
        badge={{n: 3, label: tr(lang, 'PILIER', 'PILLAR'), color: COLORS.red}}
        title={tr(lang, 'Souveraineté de Proximité', 'Proximity Sovereignty')}
        sub={tr(lang, 'Décider et servir au plus près', 'Decide and serve closer')}
        chips={[
          tr(lang, '4 annexes', '4 annexes'),
          tr(lang, '25 conseillers', '25 councillors'),
          tr(lang, '1 forage / village', '1 borehole / village'),
          tr(lang, 'Ville verte', 'Green Town'),
        ]}
        hint={tr(lang, 'Pilier 3 : souveraineté', 'Pillar 3: sovereignty')}
      />
    </Shot>

    {/* 2 · 85–90 s — 4 annexes, 25 conseillers revalorisés */}
    <Shot from={150} to={300} mode="slideR" name="5-2 Photo conseil">
      <PhotoShot
        src={ASSETS.conseil}
        label="Séance du Conseil Municipal"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'DÉCISION', 'DECISION')}
        title={tr(lang, 'annexes de la Mairie', 'Town Hall annexes')}
        stat={
          <div style={{fontSize: 168, fontWeight: 900, lineHeight: 1, color: COLORS.gold, textShadow: '0 10px 36px rgba(0,0,0,.7)', fontVariantNumeric: 'tabular-nums'}}>
            <BigCount to={4} start={16} dur={45} />
          </div>
        }
        sub={tr(lang, '25 conseillers municipaux revalorisés', '25 revalued municipal councillors')}
        kbFrom={1.04}
        kbTo={1.16}
        position="center 40%"
      />
    </Shot>

    {/* 3 · 90–95 s — un forage dans chaque village sans eau */}
    <Shot from={300} to={450} name="5-3 Split forage">
      <SplitShot
        left={<PanelPhoto src={ASSETS.pompe} label="Forage / borne-fontaine" dur={150} kbFrom={1.05} kbTo={1.18} />}
        right={
          <PanelStat
            lang={lang}
            kicker={tr(lang, 'EAU POTABLE', 'DRINKING WATER')}
            big={<BigCount to={1} start={14} dur={45} />}
            title={tr(lang, 'forage par village sans eau', 'borehole per village without water')}
            sub={tr(lang, 'L’eau vient à vous', 'Water comes to you')}
            color={COLORS.white}
            bgFrom="#0A5CA3"
            bgTo={COLORS.ink}
          />
        }
      />
    </Shot>

    {/* 4 · 95–100 s — deux centres de santé neufs */}
    <Shot from={450} to={600} mode="slideL" name="5-4 Photo clinique">
      <PhotoShot
        src={ASSETS.clinique}
        label="Clinique locale"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'SANTÉ', 'HEALTH')}
        title={tr(lang, 'centres de santé neufs', 'new health centres')}
        stat={
          <div style={{fontSize: 168, fontWeight: 900, lineHeight: 1, color: COLORS.gold, textShadow: '0 10px 36px rgba(0,0,0,.7)', fontVariantNumeric: 'tabular-nums'}}>
            <BigCount to={2} start={16} dur={45} />
          </div>
        }
        sub={tr(lang, 'À Bipaga 1 et à Bonguen', 'In Bipaga 1 and Bonguen')}
        kbFrom={1.05}
        kbTo={1.18}
      />
    </Shot>

    {/* 5 · 100–105 s — 108 km d'électricité, 46 km de routes */}
    <Shot from={600} to={750} name="5-5 Stat réseaux">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'INFRASTRUCTURES', 'INFRASTRUCTURES')}
        title={tr(lang, 'Électricité & routes', 'Electricity & roads')}
        sub={tr(lang, 'Pama–Bella · Fifinda–Béhondo', 'Pama–Bella · Fifinda–Béhondo')}
        bgFrom={COLORS.blue}
        bgTo="#021F38"
        color={COLORS.gold}
      >
        <div style={{display: 'flex', gap: 90, marginTop: 14}}>
          <div style={{textAlign: 'center'}}>
            <BoltIcon />
            <div style={{fontSize: 92, fontWeight: 900, color: COLORS.gold, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>
              <BigCount to={108} start={12} dur={65} />
              <span style={{fontSize: 52}}> km</span>
            </div>
            <div style={{fontSize: 30, fontWeight: 800, color: COLORS.white, opacity: 0.92}}>{tr(lang, "d'électricité", 'of electricity')}</div>
          </div>
          <div style={{textAlign: 'center'}}>
            <RoadIcon />
            <div style={{fontSize: 92, fontWeight: 900, color: '#57D982', lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>
              <BigCount to={46} start={20} dur={60} />
              <span style={{fontSize: 52}}> km</span>
            </div>
            <div style={{fontSize: 30, fontWeight: 800, color: COLORS.white, opacity: 0.92}}>{tr(lang, 'de routes', 'of roads')}</div>
          </div>
        </div>
      </StatShot>
    </Shot>

    {/* 6 · 105–110 s — Ville verte, foncier, transparence FEICOM/PNDP/SIMBA */}
    <Shot from={750} to={dur} mode="slideR" name="5-6 Stat financement">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'TRANSPARENCE', 'TRANSPARENCY')}
        big={
          <span style={{fontSize: 130, lineHeight: 1.04}}>
            <span style={{color: COLORS.white}}>FEICOM</span>
            <br />
            PNDP
          </span>
        }
        title={tr(lang, 'Financements partenaires', 'Partner funding')}
        sub={tr(lang, 'Ville verte · foncier sécurisé · SIMBA', 'Green Town · secured land · SIMBA')}
        visual={<Coins delay={8} />}
        bgFrom={COLORS.blue}
        bgTo={COLORS.ink}
        color={COLORS.gold}
      />
    </Shot>
  </SceneFade>
);
