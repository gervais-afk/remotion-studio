#!/usr/bin/env node
/**
 * L6 — Synchronisation du modèle 3D paramétrique vers src/generated/house.json.
 *
 * Extrait, en LECTURE SEULE depuis le dépôt plan-to-3d-house :
 *   - `projects/residence-verandas/project.json` → géométrie exacte (murs avec
 *     ouvertures paramétrées, niveaux/élévations, pièces/sols, colonnes,
 *     toitures de véranda en sommets/faces indexées) ;
 *   - `js/solarStudy.js` → la table de trajectoire solaire NOAA de l'atelier
 *     (const `keys`), échantillonnée de 8 h à 19 h — la course solaire de la
 *     vidéo est CELLE de l'application, jamais une courbe inventée.
 *
 * Aucun appel API. Détection du dépôt : --repo > $PLAN_TO_3D_HOUSE > frère
 * ../plan-to-3d-house. Fallback isolé : snapshot engagé conservé si le dépôt
 * est introuvable ; échec explicite sinon. `--check` : vérifie la synchronisation.
 *
 * Usage : node scripts/sync_house_model.mjs [--repo <chemin>] [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, '..');
const studioRoot = path.resolve(projectDir, '..', '..');
const OUTPUT = path.join(projectDir, 'src', 'generated', 'house.json');

const argv = process.argv.slice(2);
const checkOnly = argv.includes('--check');
const repoArg = (() => {
  const i = argv.indexOf('--repo');
  return i >= 0 ? argv[i + 1] : undefined;
})();

const log = (msg) => console.log(`[sync-house] ${msg}`);
const fail = (msg) => {
  console.error(`[sync-house] ERREUR : ${msg}`);
  process.exit(1);
};

const isAppRepo = (dir) => {
  try {
    return (
      fs.existsSync(path.join(dir, 'js', 'solarStudy.js')) &&
      fs.existsSync(path.join(dir, 'projects', 'residence-verandas', 'project.json'))
    );
  } catch {
    return false;
  }
};

const candidates = [repoArg, process.env.PLAN_TO_3D_HOUSE, path.resolve(studioRoot, '..', 'plan-to-3d-house')].filter(Boolean);
const repo = candidates.find(isAppRepo);

if (!repo) {
  if (fs.existsSync(OUTPUT)) {
    log('Dépôt plan-to-3d-house introuvable — snapshot house.json engagé conservé (fallback isolé).');
    process.exit(0);
  }
  fail(`dépôt plan-to-3d-house introuvable (cherché : ${candidates.map((c) => `"${c}"`).join(', ')}) et aucun house.json existant.`);
}

log(`Dépôt source : ${repo}`);

// ---------------------------------------------------------------------------
// Géométrie réelle du projet
// ---------------------------------------------------------------------------
const project = JSON.parse(fs.readFileSync(path.join(repo, 'projects', 'residence-verandas', 'project.json'), 'utf8'));

// ---------------------------------------------------------------------------
// Trajectoire solaire : table `keys` extraite du source js/solarStudy.js
// (aucune recopie manuelle — la courbe vient du fichier de l'atelier)
// ---------------------------------------------------------------------------
const solarSrc = fs.readFileSync(path.join(repo, 'js', 'solarStudy.js'), 'utf8');
const keysBlock = solarSrc.match(/const keys = \[([\s\S]*?)\];/);
if (!keysBlock) fail('table `keys` introuvable dans js/solarStudy.js');
const rows = [...keysBlock[1].matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].split(',').map(Number));
if (rows.length < 2) fail('table solaire vide dans js/solarStudy.js');
const solarMin = rows[0][0];
const solarMax = rows[rows.length - 1][0];

/** Interpolation identique à SolarStudy.sample() (nord = 0). */
const sampleSolar = (hour) => {
  const h = Math.max(solarMin, Math.min(solarMax, hour));
  let i = rows.findIndex((k) => k[0] >= h);
  if (i < 0) i = rows.length - 1;
  const b = rows[i];
  const a = rows[Math.max(0, i - 1)];
  const t = (h - a[0]) / (b[0] - a[0] || 1);
  const lerp = (j) => a[j] + t * (b[j] - a[j]);
  return {
    hour: h,
    azimuth: lerp(1),
    altitude: lerp(2),
    warmth: lerp(3),
    dusk: lerp(4),
  };
};

const HOUR_FROM = 8;
const HOUR_TO = 19;
const STEP_MIN = 30;
const steps = Math.round(((HOUR_TO - HOUR_FROM) * 60) / STEP_MIN) + 1;
const sunPoints = Array.from({ length: steps }, (_, i) => {
  const p = sampleSolar(HOUR_FROM + (i * STEP_MIN) / 60);
  return {
    hour: +p.hour.toFixed(2),
    azimuth: +p.azimuth.toFixed(1),
    altitude: +p.altitude.toFixed(1),
    warmth: +p.warmth.toFixed(3),
    dusk: +p.dusk.toFixed(3),
  };
});

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------
const house = {
  generator: 'sync_house_model.mjs',
  sources: {
    project: 'plan-to-3d-house · projects/residence-verandas/project.json',
    solar: 'plan-to-3d-house · js/solarStudy.js (table NOAA `keys`, interpolation SolarStudy.sample)',
  },
  meta: { name: project.meta?.name ?? null, slug: project.meta?.slug ?? null },
  config: {
    wallHeight: project.config?.wallHeight ?? 2.85,
    floorHeight: project.config?.floorHeight ?? 3,
  },
  levels: (project.levels ?? []).map((l) => ({ id: l.id, name: l.name, elevation: l.elevation })),
  walls: project.walls ?? [],
  rooms: (project.rooms ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    level: r.level,
    bounds: r.bounds,
    floorType: r.floorType ?? null,
    habitable: r.habitable ?? true,
  })),
  columns: project.columns ?? [],
  canopies: project.canopies ?? [],
  stairwells: project.stairwells ?? [],
  sun: {
    source: 'js/solarStudy.js · sample()',
    hourFrom: HOUR_FROM,
    hourTo: HOUR_TO,
    azimuthConvention: 'degrés depuis le nord, sens horaire',
    points: sunPoints,
  },
};

const canonical = (value) =>
  Array.isArray(value)
    ? value.map(canonical)
    : value && typeof value === 'object'
      ? Object.keys(value)
          .sort()
          .map((key) => [key, canonical(value[key])])
      : value;

const serialized = JSON.stringify(house, null, 2) + '\n';

if (checkOnly) {
  if (!fs.existsSync(OUTPUT)) fail('aucun house.json à vérifier — lancer d’abord sans --check.');
  const same =
    JSON.stringify(canonical(JSON.parse(fs.readFileSync(OUTPUT, 'utf8')))) === JSON.stringify(canonical(house));
  if (same) {
    log(`house.json synchronisé (${house.walls.length} murs, ${house.rooms.length} pièces, ${sunPoints.length} points solaires ${HOUR_FROM} h → ${HOUR_TO} h).`);
    process.exit(0);
  }
  fail('house.json dérive des sources réelles — relancer `npm run sync-house` puis commiter.');
}

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, serialized, 'utf8');
log(
  `house.json régénéré : ${house.walls.length} murs (${house.walls.reduce((n, w) => n + (w.openings?.length ?? 0), 0)} ouvertures), ` +
    `${house.rooms.length} pièces, ${house.columns.length} colonnes, ${house.canopies.length} toitures de véranda, ` +
    `${sunPoints.length} points solaires (${HOUR_FROM} h → ${HOUR_TO} h, azimut ${sunPoints[0].azimuth.toFixed(0)}° → ${sunPoints[sunPoints.length - 1].azimuth.toFixed(0)}°).`,
);
