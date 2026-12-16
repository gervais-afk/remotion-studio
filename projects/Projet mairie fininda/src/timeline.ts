/**
 * Timeline maîtresse V4 — 160 s @ 30 fps.
 *
 * Sources de vérité pour la vidéo : la durée totale et les bornes des six
 * actes. Les sous-titres (src/data/subtitles.ts), les séquences et les plans
 * se calent sur ces bornes — une frontière de plan tombe toujours dans la
 * respiration de 0,5 s entre deux phrases, jamais en plein mot.
 *
 *   Accroche   0 – 10 s   photo réelle + problème vécu (piste, eau, foncier)
 *   Zoom      10 – 25 s   plongée 3D Nuages → Fifinda (MapJourney)
 *   Pilier 1  25 – 60 s   mairie numérique (Jeune ↔ Bagyeli ↔ Narrateur)
 *   Pilier 2  60 – 100 s  opportunités (Femme ↔ Jeune pêcheur ↔ Narrateur)
 *   Pilier 3  100 – 138 s souveraineté & preuves du PCD (Aîné ↔ Narrateur)
 *   Finale    138 – 160 s 5 archétypes devant l'Hôtel de Ville, S.O.S
 */
export const TOTAL_DURATION_FRAMES = 4800; // 160 s @ 30 fps

/** Bornes des six actes, en secondes. */
export const ACTS = {
  /** Accroche : piste de Pama–Bella, eau 46 %, foncier 500 → 3 000 FCFA. */
  accroche: [0, 10],
  /** Zoom 3D nuages → Fifinda : 2 254 km², littoral, fleuves, chefferies. */
  zoom: [10, 25],
  /** Pilier 1 : mairie digitale, flux des 36 villages, guichets. */
  pilier1: [25, 60],
  /** Pilier 2 : banque communale, vivres transformés, embauche locale. */
  pilier2: [60, 100],
  /** Pilier 3 : eau/santé/électricité, transparence du PCD. */
  pilier3: [100, 138],
  /** Finale : S.O.S 2027-2032, appel au vote. */
  finale: [138, 160],
} as const;

/** Durée d'un acte, en frames. */
export const actDuration = (act: keyof typeof ACTS): number =>
  Math.round((ACTS[act][1] - ACTS[act][0]) * 30);
