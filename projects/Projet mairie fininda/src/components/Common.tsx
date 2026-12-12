import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ASSETS} from '../lib/assets';
import {clamp, fmtInt, useSpringIn} from '../lib/anim';
import {COLORS, FONT_STACK} from '../theme';
import {SmartImg} from './SmartImg';

/* ------------------------------------------------------------------ */
/* Fondus de scène                                                     */
/* ------------------------------------------------------------------ */
export const SceneFade: React.FC<{
  dur: number;
  inF?: number;
  outF?: number;
  children: React.ReactNode;
}> = ({dur, inF = 12, outF = 12, children}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, Math.max(1, inF), dur - Math.max(1, outF), dur],
    [0, 1, 1, 0],
    clamp,
  );
  return <AbsoluteFill style={{opacity, fontFamily: FONT_STACK}}>{children}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ */
/* Fond dégradé animé                                                  */
/* ------------------------------------------------------------------ */
export const Backdrop: React.FC<{from: string; to: string; accent?: string}> = ({
  from,
  to,
  accent = COLORS.gold,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${30 + Math.sin(frame / 90) * 15}% 20%, ${from}, ${to} 75%)`,
      }}
    >
      <AbsoluteFill
        style={{
          opacity: 0.12,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)',
          backgroundSize: '70px 70px',
          transform: `translate(${(frame * 0.4) % 70}px, ${(frame * 0.25) % 70}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 85% 90%, ${accent}33, transparent 45%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Ken Burns + photo plein cadre                                       */
/* ------------------------------------------------------------------ */
export const KenBurns: React.FC<{
  dur: number;
  from?: number;
  to?: number;
  panX?: number;
  panY?: number;
  origin?: string;
  children: React.ReactNode;
}> = ({dur, from = 1.05, to = 1.2, panX = 0, panY = 0, origin = '50% 50%', children}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const scale = from + (to - from) * p;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${panX * p}px, ${panY * p}px) scale(${scale})`,
        transformOrigin: origin,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Photo: React.FC<{
  src: string;
  label: string;
  dur: number;
  from?: number;
  to?: number;
  panX?: number;
  panY?: number;
  origin?: string;
  position?: string;
  filter?: string;
}> = ({src, label, dur, from, to, panX, panY, origin, position, filter}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <KenBurns dur={dur} from={from} to={to} panX={panX} panY={panY} origin={origin}>
      <SmartImg src={src} label={label} position={position} style={{filter}} />
    </KenBurns>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* Carte flottante (apparition par spring)                             */
/* ------------------------------------------------------------------ */
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
  rotate?: number;
  border?: string;
  from?: 'left' | 'right' | 'bottom' | 'top';
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({x, y, w, h, delay = 0, rotate = 0, border = COLORS.gold, from = 'bottom', children, style}) => {
  const p = useSpringIn(delay, {damping: 18, stiffness: 90, mass: 1});
  const d = (1 - p) * 90;
  const tx = from === 'left' ? -d : from === 'right' ? d : 0;
  const ty = from === 'top' ? -d : from === 'bottom' ? d : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 24,
        overflow: 'hidden',
        border: `4px solid ${border}`,
        boxShadow: '0 24px 60px rgba(0,0,0,.55)',
        opacity: Math.min(1, p * 1.6),
        transform: `translate(${tx}px, ${ty}px) rotate(${rotate}deg)`,
        background: COLORS.ink,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const PhotoCard: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  src: string;
  label: string;
  caption?: string;
  dur: number;
  delay?: number;
  rotate?: number;
  border?: string;
  from?: 'left' | 'right' | 'bottom' | 'top';
  panX?: number;
  panY?: number;
  kbFrom?: number;
  kbTo?: number;
  position?: string;
  captionSize?: number;
}> = ({
  x, y, w, h, src, label, caption, dur, delay, rotate, border, from,
  panX = -30, panY = 0, kbFrom = 1.05, kbTo = 1.25, position, captionSize = 28,
}) => (
  <Card x={x} y={y} w={w} h={h} delay={delay} rotate={rotate} border={border} from={from}>
    <Photo src={src} label={label} dur={dur} from={kbFrom} to={kbTo} panX={panX} panY={panY} position={position} />
    {caption ? (
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '48px 22px 16px',
          background: 'linear-gradient(transparent, rgba(0,0,0,.85))',
          color: COLORS.white,
          fontWeight: 800,
          fontSize: captionSize,
          textShadow: '0 2px 6px #000',
        }}
      >
        {caption}
      </div>
    ) : null}
  </Card>
);

/* ------------------------------------------------------------------ */
/* Compteur animé                                                      */
/* ------------------------------------------------------------------ */
export const Counter: React.FC<{
  to: number;
  start?: number;
  dur?: number;
  decimals?: number;
  style?: React.CSSProperties;
}> = ({to, start = 0, dur = 75, decimals = 0, style}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, start + dur], [0, to], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>
      {decimals ? v.toFixed(decimals) : fmtInt(v)}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Duo logo RDPC + Blason Fifinda                                      */
/* ------------------------------------------------------------------ */
export const LogoDuo: React.FC<{size: number; delay?: number; gap?: number}> = ({
  size,
  delay = 0,
  gap = size * 0.18,
}) => {
  const a = useSpringIn(delay, {damping: 12, stiffness: 120});
  const b = useSpringIn(delay + 8, {damping: 12, stiffness: 120});
  const badge = (p: number, src: string, label: string): React.ReactNode => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: COLORS.white,
        border: `${Math.max(4, size * 0.04)}px solid ${COLORS.gold}`,
        boxShadow: '0 14px 40px rgba(0,0,0,.55)',
        overflow: 'hidden',
        position: 'relative',
        transform: `scale(${p})`,
        opacity: Math.min(1, p * 2),
      }}
    >
      <SmartImg src={src} label={label} fit="contain" style={{padding: size * 0.06, boxSizing: 'border-box'}} />
    </div>
  );
  return (
    <div style={{display: 'flex', alignItems: 'center', gap}}>
      {badge(a, ASSETS.logoRdpc, 'Logo RDPC')}
      {badge(b, ASSETS.blason, 'Blason Fifinda')}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Badge de pilier + titre                                             */
/* ------------------------------------------------------------------ */
export const PillarBadge: React.FC<{
  n: number;
  label: string;
  color: string;
  size?: number;
  delay?: number;
}> = ({n, label, color, size = 30, delay = 0}) => {
  const p = useSpringIn(delay);
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size * 0.5,
        transform: `translateX(${(1 - p) * -80}px)`,
        opacity: p,
      }}
    >
      <div
        style={{
          background: color,
          color: color === COLORS.gold ? COLORS.ink : COLORS.white,
          fontWeight: 900,
          fontSize: size,
          letterSpacing: 3,
          padding: `${size * 0.25}px ${size * 0.7}px`,
          borderRadius: 999,
          boxShadow: '0 8px 24px rgba(0,0,0,.45)',
        }}
      >
        {label} {n}
      </div>
      <div style={{height: 5, width: size * 3 * p, background: COLORS.gold, borderRadius: 4}} />
    </div>
  );
};

export const BigTitle: React.FC<{
  children: React.ReactNode;
  size?: number;
  delay?: number;
  color?: string;
}> = ({children, size = 84, delay = 6, color = COLORS.white}) => {
  const p = useSpringIn(delay, {damping: 15, stiffness: 100});
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: 900,
        lineHeight: 1.02,
        color,
        letterSpacing: -1,
        textShadow: '0 6px 24px rgba(0,0,0,.55)',
        transform: `translateY(${(1 - p) * 50}px)`,
        opacity: p,
      }}
    >
      {children}
    </div>
  );
};

export const Chip: React.FC<{
  children: React.ReactNode;
  delay?: number;
  color?: string;
  size?: number;
}> = ({children, delay = 0, color = COLORS.green, size = 28}) => {
  const p = useSpringIn(delay);
  return (
    <div
      style={{
        display: 'inline-block',
        background: color,
        color: COLORS.white,
        fontWeight: 800,
        fontSize: size,
        padding: `${size * 0.3}px ${size * 0.7}px`,
        borderRadius: 14,
        border: '2px solid rgba(255,255,255,.35)',
        transform: `scale(${p})`,
        opacity: p,
        boxShadow: '0 8px 20px rgba(0,0,0,.35)',
      }}
    >
      {children}
    </div>
  );
};

/** Barre de progression tricolore en haut de l'écran. */
export const TopProgress: React.FC<{total: number; height?: number}> = ({total, height = 8}) => {
  const frame = useCurrentFrame();
  const p = frame / total;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        right: 0,
        height,
        background: 'rgba(255,255,255,.15)',
        zIndex: 900,
      }}
    >
      <div
        style={{
          width: `${p * 100}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.green}, ${COLORS.gold}, ${COLORS.red})`,
        }}
      />
    </div>
  );
};

/** Flash blanc/or pour les transitions franches. */
export const Flash: React.FC<{at: number; len?: number; color?: string}> = ({
  at,
  len = 10,
  color = COLORS.white,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - len, at, at + len], [0, 0.9, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o, zIndex: 500}} />;
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.65}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);
