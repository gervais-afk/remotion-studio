#!/usr/bin/env node
/**
 * L1 — Source unique de vérité pour les métriques de la vidéo ArchiCam Studio.
 *
 * Régénère `src/generated/metrics.json` à partir des données RÉELLES du dépôt
 * plan-to-3d-house (lecture seule, aucune écriture dans projects/) :
 *   - `js/costEstimate.js`           → CostEstimate.estimate(project, {}) : surfaces,
 *                                      fourchettes FCFA, bordereau matériaux (prix sourcés) ;
 *   - `projects/residence-verandas/project.json`   → géométrie et décomptes (22 murs, 19 pièces…) ;
 *   - `projects/residence-verandas/generated/manifest.json` → audit de fidélité photoréaliste
 *                                      (verdict + score par rendu, y compris suite parentale 0,637).
 *
 * Aucun appel API (zéro Veo / Gemini TTS / OpenRouter) : tout est calculé localement.
 *
 * Usage :
 *   node scripts/sync_project_metrics.mjs                  # régénère metrics.json
 *   node scripts/sync_project_metrics.mjs --repo <chemin>  # dépôt plan-to-3d-house explicite
 *   PLAN_TO_3D_HOUSE=<chemin> node scripts/…               # variable d'environnement
 *   node scripts/sync_project_metrics.mjs --check          # vérifie le snapshot engagé (CI)
 *
 * Détection du dépôt source : --repo > $PLAN_TO_3D_HOUSE > frère ../plan-to-3d-house
 * du studio. Si le dépôt est introuvable mais que metrics.json existe déjà, le snapshot
 * engagé est conservé tel quel (fallback propre en exécution isolée) ; s'il n'existe pas,
 * le script échoue explicitement : aucune métrique n'est jamais inventée.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, '..'); // projects/archicam-studio
const studioRoot = path.resolve(projectDir, '..', '..'); // racine remotion-studio
const OUTPUT = path.join(projectDir, 'src', 'generated', 'metrics.json');

const argv = process.argv.slice(2);
const checkOnly = argv.includes('--check');
const repoArg = (() => {
  const i = argv.indexOf('--repo');
  return i >= 0 ? argv[i + 1] : undefined;
})();

const log = (msg) => console.log(`[sync-metrics] ${msg}`);
const fail = (msg) => {
  console.error(`[sync-metrics] ERREUR : ${msg}`);
  process.exit(1);
};

/** Le dépôt source est-il un checkout plan-to-3d-house exploitable ? */
const isAppRepo = (dir) => {
  try {
    return (
      fs.existsSync(path.join(dir, 'js', 'costEstimate.js')) &&
      fs.existsSync(path.join(dir, 'projects', 'residence-verandas', 'project.json')) &&
      fs.existsSync(path.join(dir, 'projects', 'residence-verandas', 'generated', 'manifest.json'))
    );
  } catch {
    return false;
  }
};

const candidates = [
  repoArg,
  process.env.PLAN_TO_3D_HOUSE,
  path.resolve(studioRoot, '..', 'plan-to-3d-house'),
].filter(Boolean);

const repo = candidates.find(isAppRepo);

if (!repo) {
  if (fs.existsSync(OUTPUT)) {
    log('Dépôt plan-to-3d-house introuvable — snapshot metrics.json engagé conservé (fallback isolé).');
    log('Pour régénérer : --repo <chemin vers plan-to-3d-house> ou $PLAN_TO_3D_HOUSE.');
    process.exit(0);
  }
  fail(
    'dépôt plan-to-3d-house introuvable (cherché : ' +
      candidates.map((c) => `"${c}"`).join(', ') +
      ') et aucun metrics.json existant. Aucune métrique ne sera inventée.',
  );
}

log(`Dépôt source : ${repo}`);

// ---------------------------------------------------------------------------
// Lecture des sources réelles (lecture seule)
// ---------------------------------------------------------------------------
const nodeRequire = createRequire(import.meta.url);
const CostEstimate = nodeRequire(path.join(repo, 'js', 'costEstimate.js'));
const project = JSON.parse(
  fs.readFileSync(path.join(repo, 'projects', 'residence-verandas', 'project.json'), 'utf8'),
);
const manifest = JSON.parse(
  fs.readFileSync(path.join(repo, 'projects', 'residence-verandas', 'generated', 'manifest.json'), 'utf8'),
);

// Réglages par défaut de l'atelier (LeFisk · Moyen standing · imprévus 10 %…) :
// ils reproduisent exactement la fourchette publiée 79,3 M – 101,2 M FCFA.
// Les réglages résolus complets sont embarqués dans metrics.json (provenance).
const estimate = CostEstimate.estimate(project, {});
const sanity = CostEstimate.sanityChecks(estimate, project);

const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;

// Empreinte au sol depuis les murs extérieurs du RDC (11,60 × 11,60 m).
const extGround = project.walls.filter((w) => w.type === 'ext' && (w.level ?? 0) === 0);
const wallPoints = (extGround.length > 0 ? extGround : project.walls).flatMap((w) => [w.from, w.to]);
const xs = wallPoints.map((p) => p[0]);
const zs = wallPoints.map((p) => p[1]);
const footprint = {
  x: r2(Math.max(...xs) - Math.min(...xs)),
  z: r2(Math.max(...zs) - Math.min(...zs)),
};

const roomName = (id) =>
  id == null ? null : project.rooms.find((r) => r.id === id)?.name ?? null;

const q = estimate.quantities;

// ---------------------------------------------------------------------------
// Construction de metrics.json (clés stables, aucune valeur hard-codée)
// ---------------------------------------------------------------------------
const metrics = {
  generator: 'sync_project_metrics.mjs',
  sources: {
    project: 'plan-to-3d-house · projects/residence-verandas/project.json',
    costEstimate: 'plan-to-3d-house · js/costEstimate.js · CostEstimate.estimate(project, {})',
    manifest: 'plan-to-3d-house · projects/residence-verandas/generated/manifest.json',
    estimateInput:
      'réglages par défaut de l’atelier — LeFisk (août 2026) · Moyen standing · annexes × 0,5 · imprévus 10 % (réglages résolus dans estimate.settings)',
  },
  project: {
    name: project.meta?.name ?? null,
    slug: project.meta?.slug ?? null,
    subtitle: project.meta?.subtitle ?? null,
    levels: project.levels?.length ?? null,
    wallHeight: project.config?.wallHeight ?? null,
    floorHeight: project.config?.floorHeight ?? null,
    footprint,
  },
  counts: {
    walls: project.walls?.length ?? 0,
    rooms: project.rooms?.length ?? 0,
    columns: project.columns?.length ?? 0,
    canopies: project.canopies?.length ?? 0,
    stairwells: project.stairwells?.length ?? 0,
    furniture: project.furniture?.length ?? 0,
    doors: q.doors ?? 0,
    windows: q.windows ?? 0,
  },
  surfaces: {
    habitableNet: r1(q.habitableNet),
    habitableGross: r1(q.habitable),
    horsOeuvre: r1(q.floorArea),
  },
  estimate: {
    perM2: estimate.perM2,
    profileLabel: estimate.rate?.label ?? null,
    built: {
      low: estimate.total.low,
      mid: estimate.total.mid,
      high: estimate.total.high,
    },
    overall: estimate.overall
      ? { low: estimate.overall.low, high: estimate.overall.high }
      : null,
    lots: (estimate.lots ?? []).map((lot) => ({
      id: lot.id,
      label: lot.label,
      low: Math.round(lot.low),
      mid: Math.round(lot.mid),
      high: Math.round(lot.high),
    })),
    materials: (estimate.materials ?? []).map((m) => ({
      id: m.id,
      label: m.label,
      quantity: m.quantity,
      unit: m.unit,
      unitPrice: m.unitPrice,
      cost: Math.round(m.cost),
      source: m.source,
      sourced: Boolean(m.sourced),
    })),
    sanity: {
      valid: Boolean(sanity?.valid),
      warnings: sanity?.warnings?.length ?? 0,
      errors: sanity?.errors?.length ?? 0,
    },
    settings: estimate.settings,
  },
  fidelity: manifest.items
    .filter((it) => it.fidelity && Number.isFinite(it.fidelity.score))
    .map((it) => ({
      id: it.id,
      label: it.label ?? null,
      room: it.room ?? null,
      roomName: roomName(it.room),
      verdict: it.fidelity.verdict ?? null,
      score: it.fidelity.score,
      reference: it.reference ?? null,
      generator: it.generator ?? null,
    })),
};

// ---------------------------------------------------------------------------
// Écriture / vérification
// ---------------------------------------------------------------------------
const canonical = (value) =>
  Array.isArray(value)
    ? value.map(canonical)
    : value && typeof value === 'object'
      ? Object.keys(value)
          .sort()
          .map((key) => [key, canonical(value[key])])
      : value;

const serialized = JSON.stringify(metrics, null, 2) + '\n';

if (checkOnly) {
  if (!fs.existsSync(OUTPUT)) {
    fail('aucun metrics.json à vérifier — lancer d’abord sans --check.');
  }
  const existing = JSON.parse(fs.readFileSync(OUTPUT, 'utf8'));
  const same = JSON.stringify(canonical(existing)) === JSON.stringify(canonical(metrics));
  if (same) {
    log(`metrics.json est synchronisé avec ${repo} (${metrics.fidelity.length} audits de fidélité, ${metrics.estimate.materials.length} postes matériaux).`);
    process.exit(0);
  }
  fail(
    'metrics.json dérive des sources réelles — relancer `npm run sync-metrics` puis commiter le résultat.',
  );
}

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, serialized, 'utf8');
log(`metrics.json régénéré (${metrics.fidelity.length} audits de fidélité, ${metrics.estimate.materials.length} postes matériaux, ${metrics.counts.walls} murs / ${metrics.counts.rooms} pièces).`);
log(
  `Fourchette bâti : ${(metrics.estimate.built.low / 1e6).toFixed(1).replace('.', ',')} M – ${(metrics.estimate.built.high / 1e6).toFixed(1).replace('.', ',')} M FCFA · ${(metrics.surfaces.habitableNet).toFixed(1).replace('.', ',')} m² nets.`,
);
