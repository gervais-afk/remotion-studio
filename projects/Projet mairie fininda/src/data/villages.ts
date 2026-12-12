import {random} from 'remotion';

export type VillagePoint = {x: number; y: number; hub?: boolean};

/**
 * 36 points (en % de la carte). Le point 0 est Fifinda (hub).
 * Répartition déterministe indicative : ajustez `x`/`y` pour les caler
 * précisément sur la carte des 36 villages si besoin.
 */
export const VILLAGE_POINTS: VillagePoint[] = Array.from(
  {length: 36},
  (_, i): VillagePoint => {
    if (i === 0) return {x: 50, y: 50, hub: true};
    const r = Math.sqrt(i / 36) * 40;
    const a = i * 2.39996;
    return {
      x: 50 + Math.cos(a) * r * 1.05 + (random(`vx${i}`) - 0.5) * 4,
      y: 50 + Math.sin(a) * r + (random(`vy${i}`) - 0.5) * 4,
    };
  },
);

/** Point d'origine du zoom sur l'encart « Fifinda I & II » (carte Sud). */
export const FIFINDA_ORIGIN = '78% 30%';

export const COMMUNE_STATS = {
  villages: 36,
  habitants: 21094,
} as const;
