import React from 'react';
import {FlowVideoSlot} from '../components/FlowVideoSlot';
import {WHATSAPP_SECONDS} from '../data/subtitles';
import {ASSETS} from '../lib/assets';
import {BipagaPortrait, Gathering, Still, VillageNetwork, WhatsAppScenes} from '../sequences/WhatsAppScenes';
import {sec, tr} from '../theme';
import {CapsuleFrame, type CapsuleProps} from './Capsule9x16';

export const WHATSAPP_DURATION = sec(WHATSAPP_SECONDS);

const Capsule: React.FC<React.ComponentProps<typeof WhatsAppScenes>> = (props) => (
  <CapsuleFrame lang={props.lang} track={props.track}>
    <WhatsAppScenes {...props} />
  </CapsuleFrame>
);

export const CapsuleEauSante: React.FC<CapsuleProps> = ({lang = 'fr'}) => (
  <Capsule lang={lang} track="eauSante" shots={[
    {
      visual: <FlowVideoSlot scene="A" />,
      title: tr(lang, 'L’eau potable', 'Safe water'),
      detail: tr(lang, 'à deux pas', 'close to home'),
    },
    {
      visual: <Still src={ASSETS.forage} label="Forage" from={1.14} to={1.06} />,
      title: tr(lang, '1 forage', '1 borehole'),
      detail: tr(lang, 'par village sans eau', 'per village in need'),
    },
    {
      visual: <Still src={ASSETS.pompe} label="Eau potable" origin="50% 65%" />,
      title: tr(lang, 'Des pompes', 'Water pumps'),
      detail: tr(lang, 'en état de marche', 'back in service'),
    },
    {
      visual: <Still src={ASSETS.clinique} label="Centre de santé" />,
      title: tr(lang, '2 nouveaux', '2 new'),
      detail: tr(lang, 'centres de santé', 'health centres'),
    },
    {
      visual: <BipagaPortrait />,
      title: 'Bipaga 1',
      detail: tr(lang, 'près des familles', 'care for families'),
    },
    {
      visual: <Still src={ASSETS.clinique} label="Bonguen" from={1.5} to={1.25} origin="85% 28%" />,
      title: 'Bonguen',
      detail: tr(lang, 'des soins sur place', 'care close by'),
    },
  ]} />
);

export const CapsuleNumBagyeli: React.FC<CapsuleProps> = ({lang = 'fr'}) => (
  <Capsule lang={lang} track="numBagyeli" shots={[
    {
      visual: <FlowVideoSlot scene="B" />,
      title: tr(lang, 'La mairie', 'The digital'),
      detail: tr(lang, 'numérique', 'town hall'),
    },
    {
      visual: <VillageNetwork />,
      title: tr(lang, 'L’état civil', 'Civil records'),
      detail: tr(lang, 'en ligne', 'online'),
    },
    {
      visual: <Still src={ASSETS.etatCivil} label="État civil" from={1.12} to={1.01} />,
      title: tr(lang, 'Copies certifiées', 'Certified copies'),
      detail: tr(lang, 'naissance · mariage · décès', 'birth · marriage · death'),
    },
    {
      visual: <BipagaPortrait />,
      title: tr(lang, 'Auprès des', 'Reaching the'),
      detail: 'Bagyeli',
    },
    {
      visual: <Still src={ASSETS.paiement} label="Mobile Money" />,
      title: 'Mobile Money',
      detail: tr(lang, 'reçu numérique', 'digital receipts'),
    },
    {
      visual: <FlowVideoSlot scene="B" style={{transform: 'scale(1.23)', transformOrigin: '50% 30%'}} />,
      title: tr(lang, 'Zéro', 'No more'),
      detail: tr(lang, 'déplacement coûteux', 'costly trips'),
    },
  ]} />
);

export const CapsuleEmploiLittoral: React.FC<CapsuleProps> = ({lang = 'fr'}) => (
  <Capsule lang={lang} track="emploiLittoral" shots={[
    {
      visual: <FlowVideoSlot scene="C" />,
      title: tr(lang, 'Crédit Municipal', 'Municipal Credit'),
      detail: tr(lang, 'de Lokoundjé', 'for Lokoundjé'),
    },
    {
      visual: <Still src={ASSETS.vivres} label="Vivres" />,
      title: tr(lang, '50 %', '50%'),
      detail: tr(lang, 'de la production', 'of farm output'),
    },
    {
      visual: <Still src={ASSETS.bidou} label="Cacao" from={1.95} to={2.24} origin="10% 100%" />,
      title: tr(lang, 'Le cacao', 'Cocoa'),
      detail: tr(lang, 'stocké sur place', 'stored locally'),
    },
    {
      visual: <Still src={ASSETS.bidou} label="Bidou" from={1.18} to={1.01} />,
      title: tr(lang, 'Le marché', 'A market'),
      detail: tr(lang, 'de Bidou', 'in Bidou'),
    },
    {
      visual: <Still src={ASSETS.littoral} label="Littoral de Lokoundjé" from={1.16} to={1.01} origin="42% 85%" />,
      title: '30 km',
      detail: tr(lang, 'de littoral', 'of coastline'),
    },
    {
      visual: <FlowVideoSlot scene="C" style={{transform: 'scale(1.14)', transformOrigin: '50% 15%'}} />,
      title: tr(lang, '10+ jeunes', '10+ young people'),
      detail: tr(lang, 'subventionnés par an', 'funded each year'),
    },
  ]} />
);

/** Capsule de conclusion — signature S.O.S 2027–2032 (30 s,6 plans). */
export const CapsuleConclusion: React.FC<CapsuleProps> = ({lang = 'fr'}) => (
  <Capsule lang={lang} track="conclusion" shots={[
    {
      visual: <FlowVideoSlot scene="E" />,
      title: 'S.O.S',
      detail: '2027–2032',
    },
    {
      visual: <Still src={ASSETS.mairie} label="Mairie de Fifinda" />,
      title: tr(lang, 'Notre mairie', 'Our town hall'),
      detail: tr(lang, 'des 36 villages', 'of 36 villages'),
    },
    {
      visual: <Still src={ASSETS.mapVillages} label="Fifinda & les villages" />,
      title: 'Fifinda',
      detail: tr(lang, 'capitale de la commune', 'municipal capital'),
    },
    {
      visual: <Still src={ASSETS.route} label="Routes & réseau" from={1.12} to={1.02} />,
      title: tr(lang, 'De l’eau, des routes', 'Water, roads'),
      detail: tr(lang, 'des preuves, pas des mots', 'proof, not words'),
    },
    {
      visual: <Still src={ASSETS.conseil} label="Conseil municipal" />,
      title: tr(lang, 'Chaque franc', 'Every franc'),
      detail: tr(lang, 'suivi en ligne', 'tracked online'),
    },
    {
      visual: <Gathering lang={lang} />,
      title: tr(lang, 'Ensemble,', 'Together,'),
      detail: tr(lang, 'on avance', 'we move forward'),
    },
  ]} />
);

export const CapsuleProximite: React.FC<CapsuleProps> = ({lang = 'fr'}) => (
  <Capsule lang={lang} track="proximite" shots={[
    {
      visual: <FlowVideoSlot scene="D" />,
      title: tr(lang, 'La mairie', 'Town hall'),
      detail: tr(lang, 'à vos côtés', 'closer to you'),
    },
    {
      visual: <Still src={ASSETS.mairie} label="Mairie de Fifinda" />,
      title: tr(lang, '4 annexes', '4 local'),
      detail: tr(lang, 'communales', 'council offices'),
    },
    {
      visual: <Still src={ASSETS.route} label="Électricité" from={1.8} to={1.55} origin="100% 8%" />,
      title: '108 km',
      detail: tr(lang, 'de lignes électriques', 'of new power lines'),
    },
    {
      visual: <Still src={ASSETS.route} label="Pama–Bella" from={1.03} to={1.24} origin="52% 88%" />,
      title: '46 km',
      detail: tr(lang, 'de routes à refaire', 'of roads to repair'),
    },
    {
      visual: <Still src={ASSETS.conseil} label="Conseil municipal" from={1.17} to={1.02} />,
      title: 'FEICOM',
      detail: tr(lang, 'et PNDP', 'and PNDP'),
    },
    {
      visual: <Gathering lang={lang} />,
      title: tr(lang, 'Des comptes', 'Open books'),
      detail: tr(lang, 'transparents', 'for everyone'),
    },
  ]} />
);
