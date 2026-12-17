import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';

export type StatLocale = 'fr' | 'en' | 'none';

export interface StatCounterProps {
  /** Valeur finale. */
  to: number;
  /** Valeur de départ (défaut 0). */
  from?: number;
  /** Frame locale de démarrage du comptage. */
  startFrame?: number;
  /** Durée du comptage en frames. */
  durationInFrames?: number;
  /** Nombre de décimales (défaut 0 = entier). */
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /**
   * Format des milliers : 'fr' → 10 000 (espace), 'en' → 10,000 (virgule),
   * 'none' → aucun groupement.
   */
  locale?: StatLocale;
  style?: React.CSSProperties;
}

/** Formate une valeur numérique avec groupement des milliers (réutilisable). */
export const formatStat = (
  value: number,
  {
    decimals = 0,
    prefix = '',
    suffix = '',
    locale = 'fr',
  }: Pick<StatCounterProps, 'decimals' | 'prefix' | 'suffix' | 'locale'> = {},
): string => {
  const fixed = Math.abs(value).toFixed(decimals);
  const [intPart, fracPart] = fixed.split('.');
  let grouped = intPart;
  if (locale !== 'none' && intPart.length > 3) {
    const sep = locale === 'fr' ? ' ' : ',';
    grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }
  const sign = value < 0 ? '-' : '';
  const frac = decimals > 0 && fracPart ? (locale === 'fr' ? ',' : '.') + fracPart : '';
  return `${sign}${prefix}${grouped}${frac}${suffix}`;
};

/**
 * Compteur animé configurable, pensé pour les stats de tous les projets du
 * studio : comptage ease-out, tabular-nums, préfixe/suffixe et locale.
 *
 * @example
 * <StatCounter to={108} suffix=" km" startFrame={12} durationInFrames={70} />
 */
export const StatCounter: React.FC<StatCounterProps> = ({
  to,
  from = 0,
  startFrame = 0,
  durationInFrames = 60,
  decimals = 0,
  prefix = '',
  suffix = '',
  locale = 'fr',
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [startFrame, startFrame + durationInFrames],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    },
  );
  const value = from + (to - from) * progress;
  return (
    <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>
      {formatStat(value, {decimals, prefix, suffix, locale})}
    </span>
  );
};
