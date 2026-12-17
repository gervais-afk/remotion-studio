import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

export interface MapPinCalloutProps {
  /** Position horizontale en % (0–100) dans le cadre. */
  x: number;
  /** Position verticale en % (0–100) dans le cadre. */
  y: number;
  /** Titre de l'info-bulle. */
  label: string;
  /** Sous-titre optionnel de l'info-bulle. */
  sublabel?: string;
  /** Couleur du pin et de l'accent (défaut or). */
  color?: string;
  /** Frame d'apparition du pin (rebond ressort). */
  delayInFrames?: number;
  /** Taille du pin en px (défaut 46). */
  pinSize?: number;
  /** Décalage latéral de l'info-bulle par rapport au pin (px). */
  calloutOffset?: number;
  /** Côté de l'info-bulle ('auto' bascule à gauche si x > 65). */
  side?: 'auto' | 'left' | 'right';
  zIndex?: number;
}

/**
 * Marqueur géographique animé : pin en goutte d'eau qui tombe avec un rebond
 * ressort, suivi d'une info-bulle (label + sublabel) qui glisse depuis le pin.
 * Conçu pour les cartes et plans (MapJourney, capsules, plans d'infra).
 */
export const MapPinCallout: React.FC<MapPinCalloutProps> = ({
  x,
  y,
  label,
  sublabel,
  color = '#C89B3C',
  delayInFrames = 0,
  pinSize = 46,
  calloutOffset = 16,
  side = 'auto',
  zIndex = 40,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const drop = spring({
    frame: Math.max(0, frame - delayInFrames),
    fps,
    config: {damping: 11, stiffness: 160, mass: 0.6},
  });
  const appear = frame >= delayInFrames;
  if (!appear && frame < delayInFrames) return null;

  // Info-bulle : léger retard après le pin.
  const calloutIn = spring({
    frame: Math.max(0, frame - delayInFrames - 8),
    fps,
    config: {damping: 14, stiffness: 140, mass: 0.5},
  });

  const left = side === 'left' || (side === 'auto' && x > 65);
  const stem = pinSize * 0.62;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        zIndex,
        pointerEvents: 'none',
        transform: 'translate(-50%, -100%)',
      }}
    >
      {/* Pin : tombe du haut avec rebond, ancré par la pointe. */}
      <div
        style={{
          position: 'relative',
          width: pinSize,
          height: pinSize * 1.25,
          transform: `translateY(${(drop - 1) * 46}px) scale(${0.4 + drop * 0.6})`,
          transformOrigin: '50% 100%',
          opacity: Math.min(1, drop * 1.6),
        }}
      >
        <svg
          width={pinSize}
          height={pinSize * 1.25}
          viewBox="0 0 46 58"
          style={{filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.45))'}}
        >
          <path
            d="M23 56C23 56 4 36.5 4 22.5C4 12.3 12.5 4 23 4C33.5 4 42 12.3 42 22.5C42 36.5 23 56 23 56Z"
            fill={color}
            stroke="rgba(255,255,255,.85)"
            strokeWidth="3"
          />
          <circle cx="23" cy="22.5" r="8" fill="rgba(10,14,22,.85)" />
        </svg>
      </div>

      {/* Info-bulle coulée sur la pointe du pin. */}
      <div
        style={{
          position: 'absolute',
          top: stem + pinSize * 0.62,
          [left ? 'right' : 'left']: calloutOffset,
          transform: `translateY(${(1 - calloutIn) * 10}px)`,
          opacity: calloutIn,
          background: 'rgba(2,10,20,.94)',
          border: `2px solid ${color}`,
          borderRadius: 12,
          padding: '10px 16px',
          boxShadow: '0 12px 30px rgba(0,0,0,.45)',
          whiteSpace: 'nowrap',
          fontFamily:
            "'Outfit Variable', Inter, 'Segoe UI', system-ui, -apple-system, sans-serif",
        } as React.CSSProperties}
      >
        <div style={{fontSize: 24, fontWeight: 900, color: '#FFFFFF', letterSpacing: 0.5}}>
          {label}
        </div>
        {sublabel ? (
          <div style={{fontSize: 17, fontWeight: 700, color, marginTop: 2, letterSpacing: 0.4}}>
            {sublabel}
          </div>
        ) : null}
      </div>
    </div>
  );
};
