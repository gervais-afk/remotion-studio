import type {Lang} from '../theme';

/**
 * Sous-titres bilingues — temps en secondes (relatifs à la composition).
 * Les deux langues `fr` et `en` sont exportées dans `subtitles`.
 */
export type SubtitleCue = {start: number; end: number; text: string};
export type TrackName = 'master' | 'capsule';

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

const project = (cues: BilingualCue[], lang: Lang): SubtitleCue[] =>
  cues.map((c) => ({start: c.start, end: c.end, text: c[lang]}));

/** Données finales, par langue puis par piste. */
export const subtitles: Record<Lang, Record<TrackName, SubtitleCue[]>> = {
  fr: {master: project(MASTER, 'fr'), capsule: project(CAPSULE, 'fr')},
  en: {master: project(MASTER, 'en'), capsule: project(CAPSULE, 'en')},
};
