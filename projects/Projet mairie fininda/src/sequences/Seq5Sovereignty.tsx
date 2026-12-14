import React from 'react';
import {SceneFade} from '../components/Common';
import {
  BigCount,
  BoltIcon,
  Coins,
  FlowHero,
  PhotoShot,
  RoadIcon,
  Shot,
  StatShot,
} from '../components/CinemaShots';
import {ASSETS} from '../lib/assets';
import {COLORS, tr, type Lang} from '../theme';

/**
 * Séquence 5 (80–110 s) — Pilier 3 : Souveraineté de Proximité.
 * 5 sous-plans plein écran de 4–7 s, entrées à −0.3 s des cues,
 * transitions glissement / fondu de 12 frames avec recouvrement.
 * Entrées locales : 0 · 141 · 351 · 561 · 741 (frames).
 */
export const Seq5Sovereignty: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · Personnage animé plein écran */}
    <Shot from={0} to={141} name="5-1 Flow D">
      <FlowHero
        scene="D"
        lang={lang}
        dur={141}
        badge={{n: 3, label: tr(lang, 'PILIER', 'PILLAR'), color: COLORS.red}}
        title={tr(lang, 'Souveraineté de Proximité', 'Proximity Sovereignty')}
        sub={tr(lang, 'Décider et servir au plus près', 'Decide and serve closer')}
        chips={[
          tr(lang, '4 annexes', '4 annexes'),
          '108 km',
          '46 km',
          'FEICOM · PNDP',
        ]}
        hint={tr(lang, 'Pilier 3 : souveraineté', 'Pillar 3: sovereignty')}
      />
    </Shot>

    {/* 2 · Photo plein écran Avant/Après + chiffre 4 annexes */}
    <Shot from={141} to={351} mode="slideR" name="5-2 Photo conseil">
      <PhotoShot
        src={ASSETS.conseil}
        label="Séance du Conseil Municipal"
        dur={210}
        lang={lang}
        kicker={tr(lang, 'DÉCISION', 'DECISION')}
        title={tr(lang, 'annexes de la Mairie', 'Town Hall annexes')}
        stat={
          <div style={{fontSize: 168, fontWeight: 900, lineHeight: 1, color: COLORS.gold, textShadow: '0 10px 36px rgba(0,0,0,.7)', fontVariantNumeric: 'tabular-nums'}}>
            <BigCount to={4} start={16} dur={45} />
          </div>
        }
        sub={tr(lang, 'Pour décider et servir au plus près', 'To decide and serve closer to you')}
        kbFrom={1.04}
        kbTo={1.16}
        position="center 40%"
      />
    </Shot>

    {/* 3 · Infographie chiffrée plein écran — 108 km / 46 km */}
    <Shot from={351} to={561} name="5-3 Stat réseaux">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'INFRASTRUCTURES', 'INFRASTRUCTURES')}
        title={tr(lang, 'Électricité & routes', 'Electricity & roads')}
        sub={tr(lang, 'De nouveaux réseaux à étendre', 'New networks to extend')}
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

    {/* 4 · Infographie chiffrée plein écran — FEICOM & PNDP */}
    <Shot from={561} to={741} mode="slideL" name="5-4 Stat financement">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'FINANCEMENT', 'FUNDING')}
        big={
          <span style={{fontSize: 130, lineHeight: 1.04}}>
            <span style={{color: COLORS.white}}>FEICOM</span>
            <br />
            PNDP
          </span>
        }
        title={tr(lang, 'Financements partenaires', 'Partner funding')}
        sub={tr(lang, 'Financer durablement nos ambitions', 'Sustainably fund our ambitions')}
        visual={<Coins delay={8} />}
        bgFrom={COLORS.blue}
        bgTo={COLORS.ink}
        color={COLORS.gold}
      />
    </Shot>

    {/* 5 · Photo plein écran Avant/Après — ambitions sur le terrain */}
    <Shot from={741} to={dur} name="5-5 Photo clinique">
      <PhotoShot
        src={ASSETS.clinique}
        label="Clinique locale"
        dur={159}
        lang={lang}
        kicker={tr(lang, 'AMBITIONS', 'AMBITIONS')}
        title={tr(lang, 'Nos ambitions, sur le terrain', 'Our ambitions, on the ground')}
        sub={tr(lang, 'Avec le FEICOM et le PNDP', 'With FEICOM and PNDP')}
        kbFrom={1.05}
        kbTo={1.18}
      />
    </Shot>
  </SceneFade>
);
