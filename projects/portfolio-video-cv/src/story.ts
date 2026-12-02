import narration from './generated/narration.json';

export const FPS = 30;
const editorialScenes = [
  {id: 'intro', start: 0, end: 8, label: 'Rencontre'},
  {id: 'parcours', start: 8, end: 23, label: 'Parcours'},
  {id: 'portfolio', start: 23, end: 36, label: 'Portfolio'},
  {id: 'k1', start: 36, end: 55, label: 'K1-MathInfo'},
  {id: 'archi', start: 55, end: 70, label: 'Archi Cam AI'},
  {id: 'dataset', start: 70, end: 85, label: 'Dataset Automator'},
  {id: 'cv', start: 85, end: 102, label: 'CV mobile'},
  {id: 'contacts', start: 102, end: 120, label: 'Échangeons'},
] as const;
export type SceneId = typeof editorialScenes[number]['id'];
export const scenes = narration.scenes as {id: SceneId; start: number; end: number; label: string}[];
export const subtitles = narration.cues;
export const durationInFrames = narration.durationInFrames;

// Original editorial script, retained as the reproducible generation source.
export const editorialSubtitles: {start: number; end: number; text: string}[] = [
  {start: 0.5, end: 4, text: 'Je suis KOA Marie Gervais Nelly, basé au Cameroun.'},
  {start: 4, end: 7.8, text: 'Je développe des outils de recherche documentaire et d’automatisation Data.'},
  {start: 8.5, end: 13, text: 'Le génie civil m’a appris à structurer un problème.'},
  {start: 13, end: 18, text: 'La sûreté aéroportuaire, à documenter et à vérifier.'},
  {start: 18, end: 22.8, text: 'En Master d’IA appliquée, je prolonge cette rigueur dans mes projets.'},
  {start: 23.5, end: 29, text: 'Mon portfolio rassemble mes projets, leur contexte et leurs limites.'},
  {start: 29, end: 35.8, text: 'Recherche documentaire, outils métier et automatisation : trois terrains complémentaires.'},
  {start: 36.5, end: 42, text: 'K1-MathInfo est un projet de Master réalisé avec ABDOUL AZIZ Hamadou.'},
  {start: 42, end: 48, text: 'Le corpus réunit 525 travaux universitaires, de 2010 à 2026.'},
  {start: 48, end: 54.8, text: 'Recherche hybride, références et recommandations explicables ; la pertinence dépend du corpus.'},
  {start: 55.5, end: 62, text: 'Archi Cam AI relie mon parcours en génie civil à l’intelligence artificielle.'},
  {start: 62, end: 69.8, text: 'Métrés et estimation : des outils à vérifier par un professionnel, pas une conformité garantie.'},
  {start: 70.5, end: 77, text: 'Dataset Automator explore un workflow de préparation et de comparaison de modèles.'},
  {start: 77, end: 84.8, text: 'C’est un prototype individuel : certaines vues et métriques sont simulées.'},
  {start: 85.5, end: 91, text: 'Mon CV présente mon expérience, ma formation et mes compétences.'},
  {start: 91, end: 96.5, text: 'Python, TypeScript et SQL, au service de solutions documentées.'},
  {start: 96.5, end: 101.8, text: 'Les projets universitaires et personnels restent distingués des missions clients.'},
  {start: 102.5, end: 108, text: 'Une opportunité IA et Data, une mission ou une collaboration ?'},
  {start: 108, end: 114, text: 'Retrouvez mon travail sur mon portfolio et sur GitHub.'},
  {start: 114, end: 119.5, text: 'Un besoin concret ? Commençons par en parler.'},
];
