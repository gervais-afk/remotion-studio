import type {Lang} from '../theme';

export type SubtitleCue = {start: number; end: number; text: string};
type BilingualCue = {start: number; end: number; fr: string; en: string};

/**
 * Cues du master V4 (160 s) : une phrase = un locuteur, 8 à 12 mots
 * maximum, 0,5 s de respiration entre deux blocs pour une voix grave jamais
 * pressée. Les frontières de plans tombent dans les respirations — voir
 * src/timeline.ts pour les six actes.
 */
export type Speaker = 'narrator' | 'femme' | 'jeune' | 'bagyeli' | 'aine';

type MasterCue = BilingualCue & {speaker: Speaker};

const MASTER: MasterCue[] = [
  /* ---- Accroche 0 → 10 s : photo réelle + problème vécu dès la 1re seconde ---- */
  {start: 0.0, end: 4.5, speaker: 'narrator', fr: 'Sous la pluie, la piste de Pama–Bella fait dix kilomètres.', en: 'Under the rain, the Pama–Bella track runs ten kilometres.'},
  {start: 5.0, end: 9.5, speaker: 'narrator', fr: 'Eau à 46 %, foncier qui grimpe. Commençons par ceux qui n’ont rien.', en: 'Water at 46%, land prices soaring. Let us start with those who have nothing.'},

  /* ---- Zoom 3D 10 → 25 s : Nuages → Fifinda ---- */
  {start: 10.0, end: 14.5, speaker: 'narrator', fr: 'Lokoundjé s’étend sur 2 254 km², entre deux fleuves.', en: 'Lokoundje spans 2,254 km², between two rivers.'},
  {start: 15.0, end: 19.5, speaker: 'narrator', fr: 'Trente kilomètres de littoral, cinq mille hectares arables.', en: 'Thirty kilometres of coastline, five thousand arable hectares.'},
  {start: 20.0, end: 24.5, speaker: 'narrator', fr: 'Trente-six chefferies, 21 094 habitants : une seule communauté.', en: 'Thirty-six chieftaincies, 21,094 inhabitants: one community.'},

  /* ---- Pilier 1 · Mairie Digitale 25 → 60 s (Jeune ↔ Bagyeli ↔ Narrateur) ---- */
  {start: 25.0, end: 29.5, speaker: 'jeune', fr: 'À Bipaga 1, je demande une copie certifiée conforme de mon acte de naissance.', en: 'In Bipaga 1, I request a certified copy of my birth certificate.'},
  {start: 30.0, end: 34.5, speaker: 'bagyeli', fr: 'Nos actes arrivent dans nos 23 campements, 790 personnes.', en: 'Our records reach our 23 camps, 790 people.'},
  {start: 35.0, end: 39.5, speaker: 'narrator', fr: 'Naissance, mariage, décès : des copies certifiées conformes pour tous.', en: 'Certified copies of birth, marriage and death records for all.'},
  {start: 40.0, end: 44.5, speaker: 'jeune', fr: 'Je paie par mobile money, le reçu arrive au téléphone.', en: 'I pay by mobile money, the receipt hits my phone.'},
  {start: 45.0, end: 49.5, speaker: 'bagyeli', fr: 'Communications officielles d’intérêt général en langues locales, bilinguisme français-anglais.', en: 'Official public-interest communications in local languages, promoting French-English bilingualism.'},
  {start: 50.0, end: 54.5, speaker: 'narrator', fr: 'La carte des chantiers montre chaque franc dépensé.', en: 'The works map shows every franc spent.'},
  {start: 55.0, end: 59.5, speaker: 'jeune', fr: 'Un numéro d’alerte signale les pannes, réponse rapide.', en: 'A hotline reports breakdowns, with a fast response.'},

  /* ---- Pilier 2 · Opportunités 60 → 100 s (Femme ↔ Jeune ↔ Narrateur) ---- */
  {start: 60.0, end: 64.5, speaker: 'femme', fr: 'Ma banque communale ouvre son guichet pilote en 2029.', en: 'Our communal bank opens its pilot desk in 2029.'},
  {start: 65.0, end: 69.5, speaker: 'narrator', fr: 'Le crédit cacao est adossé au magasin de Bella.', en: 'The cocoa credit is backed by the Bella warehouse.'},
  {start: 70.0, end: 74.5, speaker: 'femme', fr: 'Cinquante pour cent de nos vivres, transformés sur place.', en: 'Fifty percent of our food, processed right here.'},
  {start: 75.0, end: 79.5, speaker: 'jeune', fr: 'Le marché de Bidou, cinquante millions, et deux scieries.', en: 'Bidou market, fifty million, plus two sawmills.'},
  {start: 80.0, end: 84.5, speaker: 'narrator', fr: 'Quatre fermes porcines, dix aviaires, des étangs piscicoles.', en: 'Four pig farms, ten poultry farms, fish ponds.'},
  {start: 85.0, end: 89.5, speaker: 'femme', fr: 'L’axe Fifinda–embouchure aura auberge et restaurant municipaux.', en: 'The Fifinda–mouth axis gets a municipal inn and restaurant.'},
  {start: 90.0, end: 94.5, speaker: 'jeune', fr: 'Soixante-dix pour cent des jeunes seront formés.', en: 'Seventy percent of youth will be trained.'},
  {start: 95.0, end: 99.5, speaker: 'narrator', fr: 'Embauche locale prioritaire : SOCAPALM, HEVECAM, PHP, SNH.', en: 'Local hiring first: SOCAPALM, HEVECAM, PHP, SNH.'},

  /* ---- Pilier 3 · Souveraineté & preuves PCD 100 → 138 s (Aîné ↔ Narrateur) ---- */
  {start: 100.0, end: 104.5, speaker: 'aine', fr: 'Quatre annexes, un conseiller, l’hôtel de ville à Fifinda.', en: 'Four offices, a councillor, the town hall in Fifinda.'},
  {start: 105.0, end: 109.5, speaker: 'narrator', fr: 'L’eau potable passe de 46 à 80 pour cent.', en: 'Drinking water rises from 46 to 80 percent.'},
  {start: 110.0, end: 114.5, speaker: 'aine', fr: 'Trois châteaux d’eau réparés, des forages avec COGES.', en: 'Three water towers repaired, boreholes with COGES.'},
  {start: 115.0, end: 119.5, speaker: 'narrator', fr: 'À Bipaga 1 et Bonguen, réduire considérablement la mortalité infantile.', en: 'In Bipaga 1 and Bonguen, significantly reduce infant mortality.'},
  {start: 120.0, end: 124.5, speaker: 'aine', fr: 'Cent huit kilomètres d’électricité, quarante-six de routes.', en: '108 kilometres of power, 46 of roads.'},
  {start: 125.0, end: 129.5, speaker: 'narrator', fr: 'Ville verte, PUGDT : nos terres sécurisées.', en: 'Green Town, PUGDT: our land secured.'},
  {start: 130.0, end: 134.5, speaker: 'aine', fr: 'PCD, PIA, SIMBA, CIPM : chaque franc tracé.', en: 'PCD, PIA, SIMBA, CIPM: every franc tracked.'},
  {start: 135.0, end: 138.0, speaker: 'narrator', fr: '1 042 millions FEICOM, PNDP, comités citoyens.', en: '1,042 million from FEICOM, PNDP, citizen committees.'},

  /* ---- Finale 138 → 160 s : les cinq archétypes, l’appel au vote ---- */
  {start: 138.0, end: 142.0, speaker: 'aine', fr: 'Services, opportunités, souveraineté : S.O.S 2027–2032.', en: 'Services, opportunities, sovereignty: S.O.S 2027–2032.'},
  {start: 142.5, end: 146.5, speaker: 'femme', fr: 'Une commune qui produit et qui transforme.', en: 'A commune that produces and processes.'},
  {start: 147.0, end: 151.0, speaker: 'jeune', fr: 'Des emplois ici, sans quitter nos villages.', en: 'Jobs here, without leaving our villages.'},
  {start: 151.5, end: 155.5, speaker: 'bagyeli', fr: 'Aucun village oublié, aucune famille laissée de côté.', en: 'No village forgotten, no family left behind.'},
  {start: 156.0, end: 160.0, speaker: 'narrator', fr: 'Votez S.O.S. : Lokoundjé d’abord, ensemble on avance.', en: 'Vote S.O.S.: Lokoundje first, together we move forward.'},
];

/* ------------------------------------------------------------------ */
/* Capsule 9:16 — 45 s                                                 */
/* ------------------------------------------------------------------ */

const CAPSULE: BilingualCue[] = [
  {start: 0.1, end: 2, fr: "L'eau potable, ici, se mérite encore.", en: 'Here, clean water still has to be earned.'},
  {start: 2, end: 4, fr: '36 villages. Une seule urgence.', en: '36 villages. One urgency.'},
  {start: 4, end: 8, fr: 'Du Cameroun jusqu’à Lokoundjé…', en: 'From Cameroon to Lokoundjé…'},
  {start: 8, end: 14, fr: '36 villages. 21 094 habitants. Fifinda au cœur.', en: '36 villages. 21,094 inhabitants. Fifinda at the heart.'},
  {start: 14, end: 22, fr: 'Pilier 1 · Services Numériques : la Mairie dans votre poche.', en: 'Pillar 1 · Digital Services: the Town Hall in your pocket.'},
  {start: 22, end: 30, fr: 'Pilier 2 · Opportunités Locales : vivres, littoral, crédit, jeunes.', en: 'Pillar 2 · Local Opportunities: food, coast, credit, youth.'},
  {start: 30, end: 38, fr: 'Pilier 3 · Souveraineté de Proximité : annexes, routes, électricité.', en: 'Pillar 3 · Proximity Sovereignty: annexes, roads, electricity.'},
  {start: 38, end: 45, fr: 'S.O.S 2027–2032. Ensemble, on avance.', en: 'S.O.S 2027–2032. Together, we move forward.'},
];

/* ------------------------------------------------------------------ */
/* WhatsApp — quatre séries de six plans de cinq secondes              */
/* ------------------------------------------------------------------ */

/** Six plans de cinq secondes. Les images et les deux langues partagent ce découpage. */
export type SixShots<T> = readonly [T, T, T, T, T, T];
export const WHATSAPP_SECONDS = 30;

const whatsapp = (lines: SixShots<Pick<BilingualCue, Lang>>): BilingualCue[] => {
  const step = WHATSAPP_SECONDS / lines.length;
  return lines.map((line, i) => ({start: i * step, end: (i + 1) * step, ...line}));
};

const EAU_SANTE = whatsapp([
  {fr: 'À Lokoundjé, chacun doit avoir accès à l’eau potable.', en: 'Everyone in Lokoundjé should have safe drinking water.'},
  {fr: 'Notre priorité : 1 forage dans chaque village sans eau.', en: 'Our priority: 1 borehole in every village without water.'},
  {fr: 'Nous réparerons aussi les forages en panne.', en: 'We will also fix broken water pumps.'},
  {fr: 'Nous construirons et équiperons 2 nouveaux centres de santé.', en: 'We will build and equip 2 new health centres.'},
  {fr: 'Le premier sera à Bipaga 1, près des familles bagyeli.', en: 'One will be in Bipaga 1, close to Bagyeli families.'},
  {fr: 'Le second, à Bonguen, rapprochera les soins des habitants.', en: 'The other, in Bonguen, will bring care closer to home.'},
]);

const NUM_BAGYELI = whatsapp([
  {fr: 'La Mairie Numérique reliera Fifinda aux 36 villages.', en: 'The Digital Town Hall will link Fifinda to all 36 villages.'},
  {fr: 'Suivre ses demandes d’actes d’état civil à distance.', en: 'Track requests for civil registry documents online.'},
  {fr: 'Copies certifiées conformes d’actes de naissance, mariage et décès.', en: 'Certified copies of birth, marriage and death records.'},
  {fr: 'Les équipes d’état civil iront dans les campements.', en: 'Civil registry teams will visit Bagyeli communities.'},
  {fr: 'Payer par mobile money et recevoir un reçu numérique.', en: 'Pay by mobile money and get a digital receipt.'},
  {fr: 'L’objectif : zéro déplacement coûteux pour ces démarches.', en: 'The goal: no more costly trips for these services.'},
]);

const EMPLOI_LITTORAL = whatsapp([
  {fr: 'Créer le Crédit Municipal de Lokoundjé pour financer vos projets.', en: 'Set up Lokoundjé Municipal Credit to fund local projects.'},
  {fr: 'Transformer sur place les vivres, soit 50 % de notre production agricole.', en: 'Process food crops locally. They make up 50% of our farm output.'},
  {fr: 'Des entrepôts pour stocker le cacao avant la vente.', en: 'Warehouses to store cocoa until it is sold.'},
  {fr: 'Construire le marché de Bidou pour nos producteurs.', en: 'Build a market in Bidou for local growers.'},
  {fr: 'Sur nos 30 km de littoral, soutenir la pêche et le tourisme.', en: 'Support fishing and tourism along 30 km of coastline.'},
  {fr: 'Au moins 10 jeunes subventionnés par an en agriculture et élevage.', en: 'Farm grants for at least 10 young people every year.'},
]);

const PROXIMITE = whatsapp([
  {fr: 'Et si la mairie se rapprochait de votre village ?', en: 'What if town hall were closer to your village?'},
  {fr: 'Ouvrir 4 annexes communales avec un conseiller sur place.', en: 'Open 4 local council offices, each with a councillor on site.'},
  {fr: 'Étendre le réseau électrique de 108 km.', en: 'Extend the power grid by 108 km.'},
  {fr: 'Reprofiler 46 km de routes, dont l’axe Pama–Bella.', en: 'Regrade 46 km of roads, including the Pama–Bella route.'},
  {fr: 'Transparence sur les fonds du FEICOM et du PNDP.', en: 'Show how FEICOM and PNDP funds are spent.'},
  {fr: 'Chacun pourra suivre le coût et l’avancement des travaux.', en: 'Everyone will be able to track project costs and progress.'},
]);

const CONCLUSION = whatsapp([
  {fr: 'S.O.S 2027–2032 : le temps des promesses tenues.', en: 'S.O.S 2027–2032: time to keep our promises.'},
  {fr: 'Une mairie forte, au service des 36 villages.', en: 'A strong town hall, serving all 36 villages.'},
  {fr: 'Fifinda, capitale de notre commune sur le littoral.', en: 'Fifinda, capital of our coastal municipality.'},
  {fr: 'De l’eau, des routes et de la lumière : on livre.', en: 'Water, roads and power: we deliver.'},
  {fr: 'Chaque franc dépensé sera suivi par tous.', en: 'Every franc spent will be open to all.'},
  {fr: 'Ensemble, on avance. S.O.S Fifinda 2027–2032.', en: 'Together, we move forward. S.O.S Fifinda 2027–2032.'},
]);

const project = (cues: readonly BilingualCue[], lang: Lang): SubtitleCue[] =>
  cues.map((c) => ({start: c.start, end: c.end, text: c[lang]}));

const tracks = (lang: Lang): Record<TrackName, SubtitleCue[]> => ({
  master: project(MASTER, lang),
  capsule: project(CAPSULE, lang),
  eauSante: project(EAU_SANTE, lang),
  numBagyeli: project(NUM_BAGYELI, lang),
  emploiLittoral: project(EMPLOI_LITTORAL, lang),
  proximite: project(PROXIMITE, lang),
  conclusion: project(CONCLUSION, lang),
});

export type WhatsAppTrack =
  | 'eauSante'
  | 'numBagyeli'
  | 'emploiLittoral'
  | 'proximite'
  | 'conclusion';
export type TrackName = 'master' | 'capsule' | WhatsAppTrack;

/** Données finales, par langue puis par piste. */
export const subtitles: Record<Lang, Record<TrackName, SubtitleCue[]>> = {
  fr: tracks('fr'),
  en: tracks('en'),
};
