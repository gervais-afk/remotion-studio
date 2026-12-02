export const PALETTE = {
  paper: '#F5F2EB',
  paperWarm: '#EDE8DC',
  ink: '#14221C',
  inkMuted: '#4A5951',
  gold: '#C89B3C',
  goldSoft: 'rgba(200, 155, 60, 0.16)',
  sage: '#2C4237',
  white: '#FFFFFF',
  border: 'rgba(20, 34, 28, 0.12)',
} as const;

export const FONTS = {
  serif: 'Georgia, "Times New Roman", serif',
  sans: '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
} as const;

/** Segments L0 réels de Résidence des Vérandas mappés dans le repère 1920x1080 sur le plan 063306.webp */
export const VERANDAS_SEGMENTS = [
  { x1: 724, y1: 158, x2: 1198, y2: 158, w: 6 },
  { x1: 1198, y1: 158, x2: 1198, y2: 754, w: 6 },
  { x1: 1198, y1: 754, x2: 724, y2: 754, w: 6 },
  { x1: 724, y1: 754, x2: 724, y2: 158, w: 6 },
  { x1: 890, y1: 158, x2: 890, y2: 365, w: 3 },
  { x1: 724, y1: 365, x2: 890, y2: 365, w: 3 },
  { x1: 964, y1: 158, x2: 964, y2: 306, w: 3 },
  { x1: 890, y1: 306, x2: 1198, y2: 306, w: 3 },
];

/** Segments du croquis F3 (8m x 9m) mappés sur le croquis 01_croquis_main.png centré à 1920x1080 */
export const F3_SKETCH_SEGMENTS = [
  { x1: 686, y1: 206, x2: 1234, y2: 206, w: 6 },
  { x1: 1234, y1: 206, x2: 1234, y2: 774, w: 6 },
  { x1: 1234, y1: 774, x2: 966, y2: 774, w: 6 },
  { x1: 966, y1: 774, x2: 966, y2: 856, w: 6 },
  { x1: 966, y1: 856, x2: 686, y2: 856, w: 6 },
  { x1: 686, y1: 856, x2: 686, y2: 206, w: 6 },
  { x1: 856, y1: 206, x2: 856, y2: 404, w: 3 },
  { x1: 966, y1: 206, x2: 966, y2: 404, w: 3 },
  { x1: 686, y1: 404, x2: 856, y2: 404, w: 3 },
  { x1: 686, y1: 472, x2: 966, y2: 472, w: 3 },
  { x1: 966, y1: 472, x2: 966, y2: 774, w: 3 },
  { x1: 966, y1: 448, x2: 1234, y2: 448, w: 3 },
];

/** Données vérifiées via CostEstimate.estimate(residence-verandas) & planche F3 */
export const VERANDAS_METRICS = {
  surfaceHabitableNet: '218,3 m²',
  surfaceHabitableBrut: '244,8 m²',
  surfaceHorsOeuvre: '303,1 m²',
  tarifM2: '290 000 FCFA/m²',
  fourchetteBati: '79,3 M – 101,2 M FCFA',
  budgetGlobal: '84,9 M – 115,3 M FCFA',
  parpaings20: '2 979 u',
  parpaings15: '1 934 u',
  carrelage: '74,1 m²',
  dalleToit: '144,5 m²',
  fidelityDining: '0,855',
  fidelityLiving: '0,753',
  fidelityKitchen: '0,756',
} as const;
