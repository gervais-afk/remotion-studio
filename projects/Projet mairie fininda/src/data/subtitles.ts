import type {Lang} from '../theme';

/**
 * Sous-titres bilingues — temps en secondes (relatifs à la composition).
 * Les deux langues `fr` et `en` sont exportées dans `subtitles`.
 */
export type SubtitleCue = {start: number; end: number; text: string};
export type WhatsAppTrack = 'eauSante' | 'numBagyeli' | 'emploiLittoral' | 'proximite';
export type TrackName = 'master' | 'capsule' | WhatsAppTrack;

type BilingualCue = {start: number; end: number; fr: string; en: string};

/**
 * Narratif dense et fidèle au Projet de Société S.O.S 2027–2032.
 * Rythme : chaque phrase dure 3,5 à 5,5 s — ni phrase à 1,5 s (serrée),
 * ni temps mort de 8–10 s. Frontières de séquences inchangées
 * (0 / 5 / 20 / 50 / 80 / 110 / 135 s) pour caler Seq3–Seq6.
 */
const MASTER: BilingualCue[] = [
  // Séquence 1 — Accroche (0–5 s) : une seule phrase, 4,9 s
  {start: 0.1, end: 5, fr: "Ici, l'eau potable se mérite encore : 36 villages, une seule urgence.", en: 'Here, clean water still has to be earned: 36 villages, one urgency.'},
  // Séquence 2 — Zoom cartographique (5–20 s) : 4 phrases de 3,6–3,8 s
  {start: 5, end: 8.8, fr: "Du Cameroun jusqu'au Sud, là où la terre rencontre l'Océan.", en: 'From Cameroon down to the South, where land meets the Ocean.'},
  {start: 8.8, end: 12.6, fr: 'Voici Lokoundjé : un littoral, des terroirs, des familles.', en: 'This is Lokoundjé: a coastline, rich lands, and families.'},
  {start: 12.6, end: 16.4, fr: '36 villages, 21 094 habitants, une seule communauté.', en: '36 villages, 21,094 inhabitants, one community.'},
  {start: 16.4, end: 20, fr: 'Au cœur de tout : Fifinda, maison commune de tous.', en: 'At the heart of it all: Fifinda, the common home of all.'},
  // Séquence 3 — Pilier 1 : Services Numériques (20–50 s) : 6 phrases de 5 s
  {start: 20, end: 25, fr: 'Pilier 1 : les Services Numériques, la Mairie dans chaque village.', en: 'Pillar 1: Digital Services, the Town Hall in every village.'},
  {start: 25, end: 30, fr: 'Carte publique des chantiers, signalez les pannes en un clic.', en: 'A public map of works, report breakdowns in one click.'},
  {start: 30, end: 35, fr: 'Espaces multimédias, paiement par mobile money, reçu numérique.', en: 'Multimedia spaces, mobile money payments, digital receipts.'},
  {start: 35, end: 40, fr: 'CNI et actes de naissance pour tous, sans déplacement coûteux.', en: 'IDs and birth certificates for all, without costly trips.'},
  {start: 40, end: 45, fr: "Des équipes d'état civil jusqu'aux campements bagyeli de Bipaga 1.", en: 'Civil registry teams down to the Bagyeli camps of Bipaga 1.'},
  {start: 45, end: 50, fr: "De Bipaga à Fifinda, personne n'est laissé de côté.", en: 'From Bipaga to Fifinda, no one is left behind.'},
  // Séquence 4 — Pilier 2 : Opportunités Locales (50–80 s) : 6 phrases de 5 s
  {start: 50, end: 55, fr: 'Pilier 2 : les Opportunités Locales, produire et transformer ici.', en: 'Pillar 2: Local Opportunities, produce and process right here.'},
  {start: 55, end: 60, fr: "50 % de vivres locaux, 25 % de cacao, 20 % d'huile de palme.", en: '50% local food, 25% cocoa, 20% palm oil.'},
  {start: 60, end: 65, fr: 'Deux scieries et menuiseries communales, le marché de Bidou.', en: 'Two communal sawmills and joineries, the Bidou market.'},
  {start: 65, end: 70, fr: "L'axe Fifinda–embouchure : auberge et restaurant municipal au bord de mer.", en: 'The Fifinda river-mouth axis: a municipal inn and restaurant by the sea.'},
  {start: 70, end: 75, fr: 'Le Crédit Municipal finance vos projets, jusqu’aux chantiers HIMO.', en: 'Municipal Credit funds your projects, down to HIMO work sites.'},
  {start: 75, end: 80, fr: 'Et plus de dix jeunes accompagnés chaque année vers un métier.', en: 'And more than ten young people guided into a trade every year.'},
  // Séquence 5 — Pilier 3 : Souveraineté de Proximité (80–110 s) : 6 phrases de 5 s
  {start: 80, end: 85, fr: 'Pilier 3 : la Souveraineté de Proximité, décider et servir au plus près.', en: 'Pillar 3: Proximity Sovereignty, decide and serve as close as possible.'},
  {start: 85, end: 90, fr: '4 annexes communales et 25 conseillers municipaux revalorisés.', en: '4 communal offices and 25 revalued municipal councillors.'},
  {start: 90, end: 95, fr: "Un forage dans chaque village sans eau, pour ne plus aller chercher l'eau.", en: 'A borehole in every village without water, so water comes to you.'},
  {start: 95, end: 100, fr: 'Deux centres de santé neufs, à Bipaga 1 et à Bonguen.', en: 'Two new health centres, in Bipaga 1 and Bonguen.'},
  {start: 100, end: 105, fr: "108 km d'électricité, 46 km de routes : Pama–Bella, Fifinda–Béhondo.", en: '108 km of power lines, 46 km of roads: Pama–Bella, Fifinda–Béhondo.'},
  {start: 105, end: 110, fr: 'Ville verte à Fifinda, foncier sécurisé, transparence FEICOM, PNDP et SIMBA.', en: 'Green Town at Fifinda, secured land, transparent FEICOM, PNDP and SIMBA funds.'},
  // Séquence 6 — Final (110–135 s) : 5 phrases de 5 s
  {start: 110, end: 115, fr: 'Une seule commune, une seule famille, de Bipaga à Bonguen.', en: 'One municipality, one family, from Bipaga to Bonguen.'},
  {start: 115, end: 120, fr: "Rassemblés devant l'Hôtel de Ville, bâtissons ensemble.", en: 'Gathered before the Town Hall, let us build together.'},
  {start: 120, end: 125, fr: 'S.O.S 2027–2032 : Services, Opportunités, Souveraineté.', en: 'S.O.S 2027–2032: Services, Opportunities, Sovereignty.'},
  {start: 125, end: 130, fr: 'Le Projet de Société tient ses promesses, année après année.', en: 'The Societal Project keeps its promises, year after year.'},
  {start: 130, end: 135, fr: "Lokoundjé d'abord. Ensemble, on avance.", en: 'Lokoundjé first. Together, we move forward.'},
];

const CAPSULE: BilingualCue[] = [
  {start: 0.1, end: 2, fr: "L'eau potable, ici, se mérite encore.", en: 'Here, clean water still has to be earned.'},
  {start: 2, end: 4, fr: '36 villages. Une seule urgence.', en: '36 villages. One urgency.'},
  {start: 4, end: 8, fr: "Du Cameroun jusqu'à Lokoundjé…", en: 'From Cameroon to Lokoundjé…'},
  {start: 8, end: 14, fr: '36 villages. 21 094 habitants. Fifinda au cœur.', en: '36 villages. 21,094 inhabitants. Fifinda at the heart.'},
  {start: 14, end: 22, fr: 'Pilier 1 · Services Numériques : la Mairie dans votre poche.', en: 'Pillar 1 · Digital Services: the Town Hall in your pocket.'},
  {start: 22, end: 30, fr: 'Pilier 2 · Opportunités Locales : vivres, littoral, crédit, jeunes.', en: 'Pillar 2 · Local Opportunities: food, coast, credit, youth.'},
  {start: 30, end: 38, fr: 'Pilier 3 · Souveraineté de Proximité : annexes, routes, électricité.', en: 'Pillar 3 · Proximity Sovereignty: annexes, roads, electricity.'},
  {start: 38, end: 45, fr: 'S.O.S 2027–2032. Ensemble, on avance.', en: 'S.O.S 2027–2032. Together, we move forward.'},
];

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
  {fr: 'Le premier sera à Bipaga 1, près des familles bagyeli.', en: 'One will be in Bipaga 1, close to Bagyeli families.'},
  {fr: 'Le second, à Bonguen, rapprochera les soins des habitants.', en: 'The other, in Bonguen, will bring care closer to home.'},
]);

const NUM_BAGYELI = whatsapp([
  {fr: 'La Mairie Numérique reliera Fifinda aux 36 villages.', en: 'The Digital Town Hall will link Fifinda to all 36 villages.'},
  {fr: 'Suivre ses demandes d’actes d’état civil à distance.', en: 'Track requests for civil registry documents online.'},
  {fr: 'CNI et actes de naissance pour tous, y compris les Bagyeli.', en: 'National IDs and birth certificates for all, including the Bagyeli.'},
  {fr: 'Les équipes d’état civil iront dans les campements.', en: 'Civil registry teams will visit Bagyeli communities.'},
  {fr: 'Payer par mobile money et recevoir un reçu numérique.', en: 'Pay by mobile money and get a digital receipt.'},
  {fr: 'L’objectif : zéro déplacement coûteux pour ces démarches.', en: 'The goal: no more costly trips for these services.'},
]);

const EMPLOI_LITTORAL = whatsapp([
  {fr: 'Créer le Crédit Municipal de Lokoundjé pour financer vos projets.', en: 'Set up Lokoundjé Municipal Credit to fund local projects.'},
  {fr: 'Transformer sur place les vivres, soit 50 % de notre production agricole.', en: 'Process food crops locally. They make up 50% of our farm output.'},
  {fr: 'Des entrepôts pour stocker le cacao avant la vente.', en: 'Warehouses to store cocoa until it is sold.'},
  {fr: 'Construire le marché de Bidou pour nos producteurs.', en: 'Build a market in Bidou for local growers.'},
  {fr: 'Sur nos 30 km de littoral, soutenir la pêche et le tourisme.', en: 'Support fishing and tourism along 30 km of coastline.'},
  {fr: 'Au moins 10 jeunes subventionnés par an en agriculture et élevage.', en: 'Farm grants for at least 10 young people every year.'},
]);

const PROXIMITE = whatsapp([
  {fr: 'Et si la mairie se rapprochait de votre village ?', en: 'What if town hall were closer to your village?'},
  {fr: 'Ouvrir 4 annexes communales avec un conseiller sur place.', en: 'Open 4 local council offices, each with a councillor on site.'},
  {fr: 'Étendre le réseau électrique de 108 km.', en: 'Extend the power grid by 108 km.'},
  {fr: 'Reprofiler 46 km de routes, dont l’axe Pama–Bella.', en: 'Regrade 46 km of roads, including the Pama–Bella route.'},
  {fr: 'Transparence sur les fonds du FEICOM et du PNDP.', en: 'Show how FEICOM and PNDP funds are spent.'},
  {fr: 'Chacun pourra suivre le coût et l’avancement des travaux.', en: 'Everyone will be able to track project costs and progress.'},
]);

const project = (cues: BilingualCue[], lang: Lang): SubtitleCue[] =>
  cues.map((c) => ({start: c.start, end: c.end, text: c[lang]}));

const tracks = (lang: Lang): Record<TrackName, SubtitleCue[]> => ({
  master: project(MASTER, lang),
  capsule: project(CAPSULE, lang),
  eauSante: project(EAU_SANTE, lang),
  numBagyeli: project(NUM_BAGYELI, lang),
  emploiLittoral: project(EMPLOI_LITTORAL, lang),
  proximite: project(PROXIMITE, lang),
});

/** Données finales, par langue puis par piste. */
export const subtitles = {fr: tracks('fr'), en: tracks('en')};
