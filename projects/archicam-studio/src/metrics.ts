/**
 * Accès typé à la source unique de vérité `src/generated/metrics.json`.
 *
 * Ce fichier est généré par `scripts/sync_project_metrics.mjs` depuis les données
 * réelles du dépôt plan-to-3d-house (lecture seule) :
 *   - `js/costEstimate.js` (CostEstimate.estimate) → surfaces, fourchettes FCFA, bordereau ;
 *   - `projects/residence-verandas/project.json` → géométrie et décomptes ;
 *   - `projects/residence-verandas/generated/manifest.json` → audits de fidélité.
 *
 * En exécution isolée (sans dépôt source), le snapshot engagé dans git sert de
 * fallback propre : régénérer via `npm run sync-metrics`. Aucune métrique n'est
 * jamais inventée ici — les scènes échouent explicitement si une entrée manque.
 */
import metricsData from './generated/metrics.json';

export interface FidelityEntry {
  id: string;
  label: string | null;
  room: string | null;
  roomName: string | null;
  verdict: string | null;
  score: number;
  reference: string | null;
  generator: string | null;
}

export interface MaterialRow {
  id: string;
  label: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  cost: number;
  source: string;
  sourced: boolean;
}

export interface LotRow {
  id: string;
  label: string;
  low: number;
  mid: number;
  high: number;
}

export interface MetricsFile {
  generator: string;
  sources: Record<string, string>;
  project: {
    name: string | null;
    slug: string | null;
    subtitle: string | null;
    levels: number | null;
    wallHeight: number | null;
    floorHeight: number | null;
    footprint: { x: number; z: number };
  };
  counts: {
    walls: number;
    rooms: number;
    columns: number;
    canopies: number;
    stairwells: number;
    furniture: number;
    doors: number;
    windows: number;
  };
  surfaces: {
    habitableNet: number;
    habitableGross: number;
    horsOeuvre: number;
  };
  estimate: {
    perM2: number;
    profileLabel: string | null;
    built: { low: number; mid: number; high: number };
    overall: { low: number; high: number } | null;
    lots: LotRow[];
    materials: MaterialRow[];
    sanity: { valid: boolean; warnings: number; errors: number };
    settings: Record<string, unknown>;
  };
  fidelity: FidelityEntry[];
}

const data: MetricsFile = metricsData;

export const METRICS = data;

/** Audit de fidélité par identifiant de rendu (ex. « photor-salle-a-manger »). */
export const fidelityById = (id: string): FidelityEntry | undefined =>
  METRICS.fidelity.find((f) => f.id === id);

/** Poste du bordereau d'achats par identifiant (ex. « parpaing-20 »). */
export const materialById = (id: string): MaterialRow | undefined =>
  METRICS.estimate.materials.find((m) => m.id === id);

const frInt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** 2979 → « 2 979 » */
export const fmtInt = (value: number): string => frInt.format(Math.round(value));

/** 218.3 → « 218,3 » */
export const fmtDec = (value: number, digits = 1): string =>
  value.toFixed(digits).replace('.', ',');

/** 79329404 → « 79,3 M » */
export const fmtMillions = (value: number): string => fmtDec(value / 1e6);

/** 0.855 → « 0,855 » */
export const fmtScore = (value: number): string => fmtDec(value, 3);
