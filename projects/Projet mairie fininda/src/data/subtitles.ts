import type {Lang} from '../theme';

/**
 * Sous-titres bilingues — temps en secondes (relatifs à la composition).
 * Les deux langues `fr` et `en` sont exportées dans `subtitles`.
 */
export type SubtitleCue = {start: number; end: number; text: string};
export type WhatsAppTrack = 'eauSante' | 'numBagyeli' | 'emploiLittoral' | 'proximite';
export type TrackName = 'master' | 'capsule' | WhatsAppTrack;

type BilingualCue = {start: number; end: number; fr: string; en: string};

const MASTER: BilingualCue[] = [
  // Séquence 1 — Accroche (0–5 s)
  {start: 0.1, end: 2.6, fr: "Ici, l'eau potable se mérite encore.", en: 'Here, clean water still has to be earned.'},
  {start: 2.6, end: 5, fr: '36 villages. Une seule urgence : agir.', en: '36 villages. One urgency: act.'},
  // Séquence 2 — Zoom cartographique (5–20 s)
  {start: 5, end: 8, fr: "Du Cameroun jusqu'au Sud, là où la terre rencontre l'Océan…", en: 'From Cameroon down to the South, where land meets the Ocean…'},
  {start: 8, end: 12.5, fr: 'Voici Lokoundjé : un littoral, des terroirs, des familles.', en: 'This is Lokoundjé: a coastline, rich lands, and families.'},
  {start: 12.5, end: 16.5, fr: '36 villages. 21 094 habitants. Une seule communauté.', en: '36 villages. 21,094 inhabitants. One community.'},
  {start: 16.5, end: 18.5, fr: 'Au cœur de tout : Fifinda I et II.', en: 'At the heart of it all: Fifinda I and II.'},
  {start: 18.5, end: 20, fr: 'La Mairie de Fifinda, maison commune de tous.', en: 'Fifinda Town Hall, the common home of all.'},
  // Séquence 3 — Pilier 1 (20–50 s)
  {start: 20, end: 25, fr: 'Pilier 1 : les Services Numériques.', en: 'Pillar 1: Digital Services.'},
  {start: 25, end: 32, fr: 'Rapprocher la Mairie de chaque village, sans des heures de marche.', en: 'Bringing the Town Hall to every village, without hours of walking.'},
  {start: 32, end: 40, fr: 'État civil, démarches, informations : à portée de téléphone.', en: 'Civil registry, paperwork, information: within reach of your phone.'},
  {start: 40, end: 50, fr: "Des Bagyeli de Bipaga à Fifinda : personne n'est laissé de côté.", en: 'From the Bagyeli of Bipaga to Fifinda: no one is left behind.'},
  // Séquence 4 — Pilier 2 (50–80 s)
  {start: 50, end: 55, fr: 'Pilier 2 : les Opportunités Locales.', en: 'Pillar 2: Local Opportunities.'},
  {start: 55, end: 62, fr: '50 % de vivres locaux : nos producteurs d\'abord.', en: '50% local food: our producers first.'},
  {start: 62, end: 68, fr: '30 km de littoral valorisés : pêche, commerce, tourisme.', en: '30 km of coastline developed: fishing, trade, tourism.'},
  {start: 68, end: 74, fr: 'Un Crédit Municipal pour financer les petits projets.', en: 'A Municipal Credit to fund small local projects.'},
  {start: 74, end: 80, fr: 'Dix jeunes accompagnés chaque année vers un métier.', en: 'Ten young people supported every year toward a career.'},
  // Séquence 5 — Pilier 3 (80–110 s)
  {start: 80, end: 85, fr: 'Pilier 3 : la Souveraineté de Proximité.', en: 'Pillar 3: Proximity Sovereignty.'},
  {start: 85, end: 92, fr: '4 annexes de la Mairie pour décider et servir au plus près.', en: '4 Town Hall annexes to decide and serve closer to you.'},
  {start: 92, end: 99, fr: "108 km d'électricité et 46 km de routes à réaliser.", en: '108 km of electricity and 46 km of roads to deliver.'},
  {start: 99, end: 110, fr: 'Avec le FEICOM et le PNDP, nous financons durablement nos ambitions.', en: 'With FEICOM and PNDP, we sustainably fund our ambitions.'},
  // Séquence 6 — Final (110–135 s)
  {start: 110, end: 118, fr: 'Une seule commune. Une seule famille.', en: 'One municipality. One family.'},
  {start: 118, end: 126, fr: "Rassemblés devant l'Hôtel de Ville, bâtissons ensemble.", en: 'Gathered before the Town Hall, let us build together.'},
  {start: 126, end: 131, fr: 'S.O.S 2027–2032 : Services, Opportunités, Souveraineté.', en: 'S.O.S 2027–2032: Services, Opportunities, Sovereignty.'},
  {start: 131, end: 135, fr: 'Lokoundjé d\'abord. Ensemble, on avance.', en: 'Lokoundjé first. Together, we move forward.'},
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
