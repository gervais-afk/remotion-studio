import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COMMUNE_STATS, FIFINDA_ORIGIN, VILLAGE_POINTS} from '../data/villages';
import {clamp, useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, tr, type Lang} from '../theme';
import {BigCount} from './CinemaShots';
import {Counter, LogoDuo, Photo} from './Common';
import {SmartImg} from './SmartImg';

type Layer = {
  key: string;
  src: string;
  label: string;
  kind: 'map' | 'photo' | 'villages';
  from: number;
  to: number;
  s0: number;
  s1: number;
  origin: string;
  panX?: number;
  panY?: number;
  hud: [string, string];
  /** Courbe du zoom (défaut : va-et-vient cubique). */
  easing?: (t: number) => number;
  /** Fenêtre de progression du zoom (défaut : début/fin de la couche ± fondu). */
  pFrom?: number;
  pTo?: number;
  /** Début du fondu d'entrée (défaut : début de la couche − fondu). */
  fadeFrom?: number;
};

const BASE = 450; // 15 s @ 30 fps
const FADE = 22;

const buildLayers = (dur: number): Layer[] => {
  const k = dur / BASE;
  const f = (n: number) => Math.round(n * k);
  return [
    {key: 'cam', src: ASSETS.mapCameroun, label: 'Carte du Cameroun', kind: 'map', from: f(0), to: f(100), s0: 1, s1: 3.4, origin: '46% 78%', hud: ['CAMEROUN', 'CAMEROON']},
    {key: 'sud', src: ASSETS.mapSud, label: 'Carte Sud → Océan → Lokoundjé', kind: 'map', from: f(90), to: f(175), s0: 0.55, s1: 1.9, origin: '50% 55%', hud: ['RÉGION DU SUD • OCÉAN ATLANTIQUE', 'SOUTH REGION • ATLANTIC OCEAN']},
    {key: 'litt', src: ASSETS.mapLittoral, label: 'Contour littoral de Lokoundjé', kind: 'map', from: f(165), to: f(235), s0: 0.7, s1: 1.5, origin: '50% 50%', hud: ['LITTORAL DE LOKOUNDJÉ', 'LOKOUNDJÉ COASTLINE']},
    {key: 'vil', src: ASSETS.mapVillages, label: 'Carte des 36 villages', kind: 'villages', from: f(225), to: f(350), s0: 0.78, s1: 1.1, origin: '50% 50%', hud: ['COMMUNE DE LOKOUNDJÉ', 'LOKOUNDJÉ MUNICIPALITY']},
    // Plongée finale : exponentielle violente sur l'encart Fifinda, masquée par le voile.
    {key: 'fif', src: ASSETS.mapSud, label: 'Zoom Fifinda I & II', kind: 'map', from: f(345), to: f(412), s0: 1, s1: 4.2, origin: FIFINDA_ORIGIN, easing: Easing.in(Easing.exp), pFrom: f(345), pTo: f(402), hud: ['FIFINDA I & II', 'FIFINDA I & II']},
    // Travelling avant sur la façade réelle de l'Hôtel de Ville.
    {key: 'mai', src: ASSETS.mairie, label: 'Façade Hôtel de Ville de Fifinda', kind: 'photo', from: f(396), to: f(450), s0: 1, s1: 1.17, origin: '50% 44%', fadeFrom: f(388), hud: ['HÔTEL DE VILLE • FIFINDA', 'FIFINDA TOWN HALL']},
  ];
};

const MapBody: React.FC<{src: string; label: string}> = ({src, label}) => (
  <AbsoluteFill style={{background: COLORS.ink}}>
    <SmartImg src={src} label={label} style={{filter: 'blur(30px) brightness(.4) saturate(1.2)', transform: 'scale(1.25)'}} />
    <div style={{position: 'absolute', inset: '4%'}}>
      <SmartImg
        src={src}
        label={label}
        fit="contain"
        style={{borderRadius: 18, boxShadow: '0 30px 80px rgba(0,0,0,.7)'}}
      />
    </div>
  </AbsoluteFill>
);

const VillagePoints: React.FC<{start: number; step: number; pop: number}> = ({start, step, pop: popDur}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {VILLAGE_POINTS.map((pt, i) => {
        const local = frame - start - i * step;
        const pop = interpolate(local, [0, popDur], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
        const ring = ((frame + i * 7) % 54) / 54;
        const size = pt.hub ? 30 : 18;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${pt.x}%`,
              top: `${pt.y}%`,
              width: 0,
              height: 0,
              opacity: pop > 0 ? 1 : 0,
            }}
          >
            <div
              style={{
                position: 'absolute',
                width: size * 2.6,
                height: size * 2.6,
                left: -size * 1.3,
                top: -size * 1.3,
                borderRadius: '50%',
                border: `3px solid ${pt.hub ? COLORS.red : COLORS.gold}`,
                transform: `scale(${0.3 + ring * 1.1})`,
                opacity: (1 - ring) * pop,
              }}
            />
            <div
              style={{
                position: 'absolute',
                width: size,
                height: size,
                left: -size / 2,
                top: -size / 2,
                borderRadius: '50%',
                background: pt.hub
                  ? `radial-gradient(circle, #fff, ${COLORS.red})`
                  : `radial-gradient(circle at 35% 30%, #fff6c9, ${COLORS.gold} 60%, #b07c00)`,
                boxShadow: `0 0 ${pt.hub ? 34 : 20}px ${pt.hub ? COLORS.red : COLORS.gold}`,
                transform: `scale(${pop})`,
              }}
            />
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Phase 1 — traversée nuageuse (0 → 35 %)                             */
/* ------------------------------------------------------------------ */

type CloudSpec = {
  delay: number;
  span: number;
  x: number;
  y: number;
  w: number;
  h: number;
  s0: number;
  s1: number;
  blur0: number;
  blur1: number;
  peak: number;
  dx: number;
  dy: number;
};

/** 3 couches de nuages en parallaxe : elles s'écartent et balayent la caméra. */
const CLOUDS: CloudSpec[] = [
  {delay: -8, span: 160, x: 30, y: 46, w: 86, h: 48, s0: 0.8, s1: 3.2, blur0: 6, blur1: 30, peak: 0.96, dx: -36, dy: -16},
  {delay: 16, span: 152, x: 72, y: 60, w: 76, h: 44, s0: 0.8, s1: 2.9, blur0: 10, blur1: 38, peak: 0.86, dx: 40, dy: -10},
  {delay: 44, span: 124, x: 50, y: 24, w: 94, h: 50, s0: 0.9, s1: 3.2, blur0: 16, blur1: 46, peak: 0.72, dx: 6, dy: 34},
];

const CLOUD_BG = [
  'radial-gradient(ellipse 30% 42% at 22% 56%, rgba(255,255,255,.95), rgba(255,255,255,0) 68%)',
  'radial-gradient(ellipse 34% 46% at 46% 42%, rgba(255,255,255,.98), rgba(255,255,255,0) 70%)',
  'radial-gradient(ellipse 28% 38% at 68% 56%, rgba(255,255,255,.92), rgba(255,255,255,0) 68%)',
  'radial-gradient(ellipse 40% 34% at 55% 68%, rgba(255,255,255,.88), rgba(255,255,255,0) 72%)',
  'radial-gradient(ellipse 24% 30% at 82% 44%, rgba(255,255,255,.85), rgba(255,255,255,0) 66%)',
].join(',');

const Clouds: React.FC<{f: (n: number) => number}> = ({f}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {CLOUDS.map((c, i) => {
        const a = Math.max(0, f(c.delay));
        const b = f(c.delay + c.span);
        if (b <= a) return null;
        const q = interpolate(frame, [a, b], [0, 1], clamp);
        if (q <= 0 || q >= 1) return null;
        const op = c.peak * interpolate(q, [0, 0.15, 0.7, 1], [0, 1, 1, 0], clamp);
        const scale = (c.s0 + (c.s1 - c.s0) * q).toFixed(3);
        const blur = (c.blur0 + (c.blur1 - c.blur0) * q).toFixed(1);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${c.x}%`,
              top: `${c.y}%`,
              width: `${c.w}%`,
              height: `${c.h}%`,
              transform: `translate(calc(-50% + ${(c.dx * q).toFixed(2)}%), calc(-50% + ${(c.dy * q).toFixed(2)}%)) scale(${scale})`,
              filter: `blur(${blur}px) drop-shadow(0 14px 30px rgba(96,120,158,.55))`,
              opacity: op,
              background: CLOUD_BG,
              pointerEvents: 'none',
            }}
          />
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Phase 2 — ligne de vol lumineuse vers Fifinda                       */
/* ------------------------------------------------------------------ */

/** Localités successives (extérieur → centre) jusqu'au point rouge de Fifinda. */
const FLIGHT_POINTS = [33, 27, 21, 15, 9, 3, 0].map((i) => VILLAGE_POINTS[i]);
const FLIGHT_D = 'M ' + FLIGHT_POINTS.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' L ');

const FlightLine: React.FC<{start: number; end: number}> = ({start, end}) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [start, end], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  if (draw <= 0) return null;
  const cometOp = interpolate(frame, [end - 4, end + 16], [1, 0], clamp);
  const base = {
    d: FLIGHT_D,
    fill: 'none' as const,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    pathLength: 100,
  };
  return (
    <svg viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      <path
        {...base}
        stroke={COLORS.gold}
        strokeWidth={1.2}
        strokeDasharray={100}
        strokeDashoffset={100 * (1 - draw)}
        opacity={0.95}
        style={{filter: 'drop-shadow(0 0 4px rgba(255,215,80,.95))'}}
      />
      <path {...base} stroke="#fffbe8" strokeWidth={0.5} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} opacity={0.95} />
      {cometOp > 0 && (
        <path
          {...base}
          stroke="#ffffff"
          strokeWidth={2}
          strokeDasharray="7 100"
          strokeDashoffset={7 - 100 * draw}
          opacity={cometOp}
          style={{filter: 'drop-shadow(0 0 7px rgba(255,255,255,.98))'}}
        />
      )}
    </svg>
  );
};

/**
 * Plongée satellite 3D à travers les nuages :
 * Cameroun (incliné, percée des nuages) → Sud/Océan → littoral → 36 villages
 * → zoom exponentiel sur Fifinda → voile lumineux → façade de la Mairie.
 * S'adapte au format 16:9 ou 9:16 et à la durée donnée.
 */
export const MapJourney: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  const f = (n: number) => Math.round((n * dur) / BASE);
  const layers = buildLayers(dur);
  const villages = layers[3];
  const mairie = layers[5];

  // Boîte carrée des villages (points calés dessus)
  const box = vertical ? width * 0.9 : height * 0.82;
  const boxLeft = vertical ? (width - box) / 2 : width * 0.05;
  const boxTop = vertical ? height * 0.1 : (height - box) / 2 - 30;

  // Phase 1 : inclinaison satellite 18° → 0° sur 0 → 35 % (le bord du plan reste visible).
  const tilt = interpolate(frame, [0, f(158)], [18, 0], {...clamp, easing: Easing.inOut(Easing.quad)});

  // Halo atmosphérique à chaque passage de carte.
  const bump = (a: number, b: number) => interpolate(frame, [a, (a + b) / 2, b], [0, 1, 0], clamp);
  const haloP = Math.max(
    bump(f(84), f(130)),
    bump(f(160), f(206)),
    bump(f(220), f(266)),
    bump(f(340), f(386)),
  );

  // Les lignes dorées se dissolvent pendant la plongée finale (le plan de la Mairie doit être propre).
  const lineOut = interpolate(frame, [f(352), f(374)], [1, 0], clamp);

  // Phase 3 : voile nuageux blanc/doré qui s'ouvre sur la façade.
  const veilIn = interpolate(frame, [f(366), f(396)], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const veilOut = interpolate(frame, [f(398), f(424)], [1, 0], {...clamp, easing: Easing.out(Easing.quad)});
  const veil = Math.min(veilIn, veilOut);
  const veilScale = interpolate(frame, [f(366), f(424)], [0.85, 1.9], clamp);

  // HUD localisation
  const activeIdx = layers.reduce((acc, l, i) => (frame >= l.from ? i : acc), 0);
  const hudLabel = layers[activeIdx].hud[lang === 'fr' ? 0 : 1];
  const hudKey = frame - layers[activeIdx].from;
  const hudIn = interpolate(hudKey, [0, 14], [0, 1], clamp);

  const reticle = interpolate(frame, [mairie.from - FADE, mairie.from + 10], [0.85, 0], clamp);
  const pulse = (frame % 60) / 60;

  const panelP = interpolate(frame, [villages.from + 10, villages.from + 30], [0, 1], clamp)
    * interpolate(frame, [villages.to - 25, villages.to - 5], [1, 0], clamp);
  const panelSpring = useSpringIn(villages.from + 10);

  return (
    <AbsoluteFill style={{background: COLORS.ink, fontFamily: FONT_STACK, overflow: 'hidden'}}>
      {/* Espace 3D : la carte s'incline comme un relief vu du ciel. */}
      <AbsoluteFill style={{perspective: 1200, perspectiveOrigin: '50% 40%', zIndex: 1}}>
        <AbsoluteFill
          style={{
            transform: `rotateX(${tilt.toFixed(2)}deg)`,
            transformOrigin: '50% 50%',
          }}
        >
          {layers.map((l, i) => {
            const start = l.from - (i === 0 ? 0 : FADE);
            const fadeStart = l.fadeFrom ?? start;
            if (frame < fadeStart) return null;
            const opacity = i === 0 ? 1 : interpolate(frame, [fadeStart, l.from], [0, 1], clamp);
            const p = interpolate(frame, [l.pFrom ?? start, l.pTo ?? l.to + FADE], [0, 1], {
              ...clamp,
              easing: l.easing ?? Easing.inOut(Easing.cubic),
            });
            const scale = l.s0 + (l.s1 - l.s0) * p;
            const tx = (l.panX ?? 0) * p;
            const ty = (l.panY ?? 0) * p;
            // Flou cinétique : la carte arrive floutée puis se stabilise.
            const kinIn = i === 0 ? 0 : interpolate(frame, [fadeStart, l.from, l.from + 14], [8, 4, 0], clamp);
            const next = i < layers.length - 1 ? layers[i + 1] : null;
            const kinOut = next
              ? interpolate(frame, [next.from - FADE - 6, next.from, next.from + 8], [0, 7, 0], clamp)
              : 0;
            const kin = Math.max(kinIn, kinOut);
            return (
              <AbsoluteFill
                key={l.key}
                style={{
                  opacity,
                  zIndex: i,
                  filter: kin > 0.1 ? `blur(${kin.toFixed(1)}px) saturate(1.12)` : undefined,
                }}
              >
                <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${scale})`, transformOrigin: l.origin}}>
                  {l.kind === 'map' && <MapBody src={l.src} label={l.label} />}
                  {l.kind === 'photo' && (
                    <Photo src={l.src} label={l.label} dur={mairie.to - mairie.from + 40} from={1.0} to={1.06} />
                  )}
                  {l.kind === 'villages' && (
                    <AbsoluteFill style={{background: COLORS.ink}}>
                      <SmartImg src={l.src} label={l.label} style={{filter: 'blur(30px) brightness(.35)', transform: 'scale(1.25)'}} />
                      <div
                        style={{
                          position: 'absolute',
                          left: boxLeft,
                          top: boxTop,
                          width: box,
                          height: box,
                          borderRadius: 24,
                          overflow: 'hidden',
                          border: `5px solid ${COLORS.gold}`,
                          boxShadow: '0 30px 80px rgba(0,0,0,.7)',
                          background: COLORS.navy,
                        }}
                      >
                        <SmartImg src={l.src} label={l.label} fit="cover" />
                        <AbsoluteFill style={{background: 'rgba(3,44,77,.18)'}} />
                        <FlightLine start={villages.from + f(16)} end={Math.min(villages.to - f(10), layers[4].from - FADE - 6)} />
                        <VillagePoints start={villages.from + f(8)} step={f(2)} pop={f(12)} />
                      </div>
                    </AbsoluteFill>
                  )}
                </AbsoluteFill>
              </AbsoluteFill>
            );
          })}

          {/* Itinéraire animé reliant le littoral, les villages et Fifinda. */}
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 45, pointerEvents: 'none'}}>
            <path d="M120 760 C280 680 340 520 470 560 S650 430 760 470 S820 340 870 300" fill="none" stroke={COLORS.gold} strokeWidth="7" strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - interpolate(frame, [layers[1].from, layers[4].from], [0, 1], clamp))} opacity={0.9 * lineOut} />
            <path d="M120 760 C280 680 340 520 470 560 S650 430 760 470 S820 340 870 300" fill="none" stroke="#fff4b0" strokeWidth="2" strokeDasharray="1400" strokeDashoffset={1400 * (1 - interpolate(frame, [layers[1].from, layers[4].from], [0, 1], clamp))} opacity={0.9 * lineOut} />
          </svg>

          {/* Halo atmosphérique des transitions (flou cinétique perçu). */}
          {haloP > 0.01 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 46,
                pointerEvents: 'none',
                mixBlendMode: 'screen',
                background:
                  'radial-gradient(ellipse at 50% 44%, rgba(214,238,255,.62), rgba(140,190,255,.26) 42%, rgba(120,170,255,0) 72%)',
                opacity: haloP * 0.9,
              }}
            />
          )}
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Halo RDPC/Fifinda lors du zoom final — s'efface sous le voile. */}
      <div style={{position: 'absolute', left: '87%', top: '30%', width: 100, height: 100, zIndex: 47, borderRadius: '50%', border: `5px solid ${COLORS.red}`, boxShadow: `0 0 0 ${12 + pulse * 28}px ${COLORS.gold}55, 0 0 55px ${COLORS.red}`, transform: `translate(-50%,-50%) scale(${0.8 + pulse * 0.4})`, opacity: interpolate(frame, [f(358), f(376)], [0, 1], clamp) * interpolate(frame, [f(388), f(397)], [1, 0], clamp), pointerEvents: 'none'}} />

      {/* Réticule de zoom */}
      <AbsoluteFill style={{zIndex: 50, alignItems: 'center', justifyContent: 'center', opacity: reticle, pointerEvents: 'none'}}>
        <div
          style={{
            width: 220,
            height: 220,
            borderRadius: '50%',
            border: `3px solid ${COLORS.gold}`,
            transform: `scale(${1 + pulse * 0.25})`,
            opacity: 1 - pulse * 0.6,
            boxShadow: `0 0 30px ${COLORS.gold}88`,
          }}
        />
        <div style={{position: 'absolute', width: 60, height: 3, background: COLORS.gold}} />
        <div style={{position: 'absolute', width: 3, height: 60, background: COLORS.gold}} />
      </AbsoluteFill>

      {/* Panneau compteur — grille 2×3 en 16:9 : les six chiffres du zoom */}
      <div
        style={{
          position: 'absolute',
          zIndex: 60,
          ...(vertical
            ? {left: 50, right: 50, top: boxTop + box + 40, display: 'flex', flexDirection: 'row', gap: 26}
            : {
                left: boxLeft + box + 70,
                right: 80,
                top: height * 0.18,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 18,
              }),
          opacity: panelP,
          transform: `translateX(${vertical ? 0 : (1 - panelSpring) * 120}px) translateY(${vertical ? (1 - panelSpring) * 80 : 0}px)`,
        }}
      >
        {vertical ? (
          <>
            <StatBlock color={COLORS.gold} big={120} label={tr(lang, 'villages', 'villages')}>
              <Counter to={COMMUNE_STATS.villages} start={villages.from + 14} dur={60} />
            </StatBlock>
            <StatBlock color={COLORS.white} big={90} label={tr(lang, 'habitants', 'inhabitants')}>
              <Counter to={COMMUNE_STATS.habitants} start={villages.from + 14} dur={80} />
            </StatBlock>
          </>
        ) : (
          <>
            <StatBlock color={COLORS.gold} big={100} label={tr(lang, 'km² de superficie', 'km² of area')}>
              <BigCount to={2254} start={villages.from + 10} dur={70} />
            </StatBlock>
            <StatBlock color={COLORS.white} big={100} label={tr(lang, 'km de littoral', 'km of coastline')}>
              <BigCount to={30} start={villages.from + 14} dur={55} />
            </StatBlock>
            <StatBlock color={COLORS.green} big={100} label={tr(lang, 'fleuves majeurs', 'major rivers')}>
              <BigCount to={2} start={villages.from + 18} dur={45} />
            </StatBlock>
            <StatBlock color={COLORS.gold} big={100} label={tr(lang, 'hectares arables', 'arable hectares')}>
              <BigCount to={5000} start={villages.from + 22} dur={75} />
            </StatBlock>
            <StatBlock color={COLORS.white} big={100} label={tr(lang, 'chefferies', 'chieftaincies')}>
              <BigCount to={COMMUNE_STATS.villages} start={villages.from + 14} dur={60} />
            </StatBlock>
            <StatBlock color={COLORS.green} big={100} label={tr(lang, 'habitants', 'inhabitants')}>
              <BigCount to={COMMUNE_STATS.habitants} start={villages.from + 14} dur={80} />
            </StatBlock>
          </>
        )}
      </div>

      {/* Traversée nuageuse (phase 1) : les couches passent devant la caméra. */}
      <AbsoluteFill style={{zIndex: 70, pointerEvents: 'none'}}>
        <Clouds f={f} />
      </AbsoluteFill>

      {/* Voile nuageux lumineux (phase 3) : le flash s'ouvre sur la Mairie. */}
      {veil > 0.003 && (
        <div
          style={{
            position: 'absolute',
            inset: -60,
            zIndex: 75,
            pointerEvents: 'none',
            transform: `scale(${veilScale.toFixed(3)})`,
            opacity: veil,
            filter: 'blur(3px)',
            background:
              'radial-gradient(circle at 50% 46%, rgba(255,255,255,1) 0%, rgba(255,249,228,.99) 42%, rgba(255,238,192,.93) 66%, rgba(255,246,222,.88) 100%)',
          }}
        />
      )}

      {/* HUD localisation */}
      <div
        style={{
          position: 'absolute',
          left: vertical ? 50 : 70,
          top: vertical ? 90 : 56,
          zIndex: 80,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          background: 'rgba(2,10,20,.88)',
          border: `2px solid ${COLORS.gold}`,
          borderRadius: 999,
          padding: '12px 30px 12px 22px',
          color: COLORS.white,
          fontWeight: 900,
          fontSize: vertical ? 34 : 36,
          letterSpacing: 2,
          opacity: hudIn,
          transform: `translateY(${(1 - hudIn) * -16}px)`,
          boxShadow: '0 10px 30px rgba(0,0,0,.5)',
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: COLORS.red,
            boxShadow: `0 0 ${10 + pulse * 18}px ${COLORS.red}`,
          }}
        />
        {hudLabel}
      </div>

      {/* Progression du zoom */}
      <div
        style={{
          position: 'absolute',
          left: vertical ? 50 : 70,
          top: vertical ? 170 : 140,
          zIndex: 81,
          display: 'flex',
          gap: 8,
        }}
      >
        {layers.map((l, i) => (
          <div
            key={l.key}
            style={{
              width: 56,
              height: 8,
              borderRadius: 4,
              background: i <= activeIdx ? COLORS.gold : 'rgba(255,255,255,.3)',
            }}
          />
        ))}
      </div>

      {/* Duo logo RDPC + Blason sur la façade */}
      <div style={{position: 'absolute', right: vertical ? 50 : 80, top: vertical ? 70 : 50, zIndex: 90}}>
        {frame >= mairie.from + 5 && <LogoDuo size={vertical ? 130 : 150} delay={mairie.from + 5} />}
      </div>
    </AbsoluteFill>
  );
};

const StatBlock: React.FC<{
  color: string;
  big: number;
  label: string;
  children: React.ReactNode;
}> = ({color, big, label, children}) => (
  <div
    style={{
      background: 'rgba(2,10,20,.82)',
      border: `3px solid ${color}`,
      borderRadius: 24,
      padding: '10px 34px 18px',
      boxShadow: '0 20px 50px rgba(0,0,0,.55)',
      flex: 1,
    }}
  >
    <div style={{fontSize: big, fontWeight: 900, color, lineHeight: 1.05}}>{children}</div>
    <div style={{fontSize: big * 0.27, fontWeight: 800, color: COLORS.white, letterSpacing: 4, textTransform: 'uppercase'}}>
      {label}
    </div>
  </div>
);
