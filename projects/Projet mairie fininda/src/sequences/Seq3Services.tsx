import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AppWindowFrame} from '../../../../shared/AppWindowFrame';
import {HumanTypewriter} from '../../../../shared/HumanTypewriter';
import {MultiStepAnimatedCursor} from '../../../../shared/AnimatedCursor';
import {SceneFade} from '../components/Common';
import {FlowNetwork} from '../components/FlowNetwork';
import {
  BigCount,
  Coins,
  FlowHero,
  PanelPhoto,
  PanelStat,
  PhotoShot,
  Shot,
  SplitShot,
  StatShot,
} from '../components/CinemaShots';
import {ASSETS} from '../lib/assets';
import {tr, type Lang} from '../theme';

/**
 * Séquence 3 (25–60 s) — Pilier 1 : la Mairie Digitale, parlée par ses
 * usagers (Jeune ↔ Bagyeli ↔ Narrateur). 7 sous-plans de 5 s, calés au
 * frame près sur les cues du MASTER (25/30/35/40/45/50/55 s) — les
 * transitions tombent dans les respirations, aucune voix coupée.
 * Entrées locales : 0 · 150 · 300 · 450 · 600 · 750 · 900 (frames).
 */
export const Seq3Services: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 1 · 25–30 s — Jeune : mes actes sur place */}
    <Shot from={0} to={150} speaker="jeune" name="3-1 Demande d’acte">
      <AbsoluteFill style={{background: '#06233a', alignItems: 'center', justifyContent: 'center'}}>
        <AppWindowFrame title={tr(lang, 'Mairie numérique', 'Digital town hall')} url="lokoundje.cm/services" width={1050} height={620}>
          <div style={{background: '#f6f4ec', height: '100%', padding: '55px 75px', boxSizing: 'border-box', color: '#102948', fontSize: 32}}>
            <div style={{fontSize: 48, fontWeight: 900}}>{tr(lang, 'Copie certifiée conforme', 'Certified copy request')}</div>
            <p>{tr(lang, 'Guichet de Bipaga 1', 'Bipaga 1 local counter')}</p>
            <div style={{border: '2px solid #879a9c', background: 'white', borderRadius: 10, padding: 20, marginTop: 30}}>
              <HumanTypewriter text={tr(lang, 'Copie de mon acte de naissance', 'Copy of my birth certificate')} startFrame={12} />
            </div>
            <div style={{marginTop: 30, background: '#0a5c78', borderRadius: 10, color: 'white', display: 'inline-block', padding: '16px 55px', fontWeight: 800}}>{tr(lang, 'ENVOYER', 'SEND')}</div>
          </div>
        </AppWindowFrame>
        <MultiStepAnimatedCursor steps={[{fromX: 1270, fromY: 520, toX: 630, toY: 655, startFrame: 70, durationInFrames: 28}]} />
      </AbsoluteFill>
    </Shot>

    {/* 2 · 30–35 s — Bagyeli : nos actes viennent jusqu'à nous */}
    <Shot from={150} to={300} mode="slideR" speaker="bagyeli" name="3-2 Split campements">
      <SplitShot
        ratio={56}
        left={
          <PanelPhoto
            src={ASSETS.bagyeliPortrait}
            label="Populations Bagyeli de Bipaga"
            dur={150}
            kbFrom={1.06}
            kbTo={1.18}
          />
        }
        right={
          <PanelStat
            lang={lang}
            kicker={tr(lang, 'ÉTAT CIVIL', 'CIVIL REGISTRY')}
            big={<BigCount to={790} start={12} dur={65} />}
            title={tr(lang, 'personnes Bagyeli', 'Bagyeli people')}
            sub={tr(
              lang,
              'Nos actes arrivent dans nos 23 campements',
              'Our records reach our 23 camps',
            )}
          />
        }
      />
    </Shot>

    {/* 3 · 35–40 s — Narrateur : le flux des 36 villages */}
    <Shot from={300} to={450} name="3-3 Stat flux 36 villages">
      <StatShot
        lang={lang}
        kicker={tr(lang, 'MAIRIE NUMÉRIQUE', 'DIGITAL TOWN HALL')}
        visual={<FlowNetwork width={660} height={320} villagesLabel={tr(lang, '36 VILLAGES', '36 VILLAGES')} />}
        big={<BigCount to={23} start={14} dur={60} suffix=" campements" />}
        title={tr(lang, 'Actes d’état civil, partout', 'Civil records, everywhere')}
        sub={tr(lang, 'Naissance · mariage · décès · permis de bâtir et de démolir', 'Birth · marriage · death · building and demolition permits')}
      />
    </Shot>

    {/* 4 · 40–45 s — Jeune : mobile money, reçu au téléphone */}
    <Shot from={450} to={600} mode="slideL" speaker="jeune" name="3-4 Photo paiement">
      <PhotoShot
        src={ASSETS.paiement}
        label="Paiement mobile money"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'MOBILE MONEY', 'MOBILE MONEY')}
        title={tr(lang, 'Payer sans bouger', 'Pay without moving')}
        sub={tr(lang, 'Le reçu arrive au téléphone', 'The receipt hits my phone')}
        kbFrom={1.04}
        kbTo={1.14}
      />
    </Shot>

    {/* 5 · 45–50 s — communications officielles et bilinguisme */}
    <Shot from={600} to={750} speaker="bagyeli" name="3-5 Flow G · langues et bilinguisme">
      <FlowHero scene="G" lang={lang} dur={150}
        kicker={tr(lang, 'COMMUNICATIONS OFFICIELLES', 'OFFICIAL COMMUNICATIONS')}
        title={tr(lang, 'Langues locales & bilinguisme', 'Local languages & bilingualism')}
        sub={tr(lang, 'Intérêt général · français / anglais', 'Public interest · French / English')}
        hint={tr(lang, 'Communications en langues locales', 'Communications in local languages')} />
    </Shot>

    {/* 6 · 50–55 s — Narrateur : la carte publique des chantiers */}
    <Shot from={750} to={900} mode="slideR" name="3-6 Stat carte chantiers">
      <StatShot
        lang={lang}
        variant="light"
        align="left"
        kicker={tr(lang, 'TRANSPARENCE', 'TRANSPARENCY')}
        visual={<Coins />}
        big={<span>Carte</span>}
        title={tr(lang, 'publique des chantiers', 'public map of works')}
        sub={tr(lang, 'Chaque franc dépensé, visible en ligne', 'Every franc spent, visible online')}
      />
    </Shot>

    {/* 7 · 55–60 s — Jeune : le numéro d'alerte */}
    <Shot from={900} to={dur} speaker="jeune" name="3-7 Photo alerte">
      <PhotoShot
        src={ASSETS.pompe}
        label="Pompe en panne"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'NUMÉRO D’ALERTE', 'HOTLINE')}
        title={tr(lang, 'Signaler les pannes', 'Report breakdowns')}
        sub={tr(lang, 'Forages, routes, réseau — réponse rapide', 'Boreholes, roads, grid — fast response')}
        kbFrom={1.03}
        kbTo={1.13}
        position="center 50%"
      />
    </Shot>
  </SceneFade>
);
