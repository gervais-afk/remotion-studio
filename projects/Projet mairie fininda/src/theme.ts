export type Lang = 'fr' | 'en';

/** Charte graphique — Campagne municipale Lokoundjé « S.O.S 2027–2032 » */
export const COLORS = {
  blue: '#0066B3', // Bleu RDPC
  green: '#1B7F3A', // Vert communal
  gold: '#F5B700', // Or
  red: '#D62828', // Rouge flamme
  white: '#FFFFFF',
  ink: '#06121F',
  navy: '#032C4D',
  deepGreen: '#0B3D1C',
} as const;

export const FONT_STACK =
  '"Inter", "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif';

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

/** Choisit le texte selon la langue active. */
export const tr = (lang: Lang, fr: string, en: string) =>
  lang === 'fr' ? fr : en;
