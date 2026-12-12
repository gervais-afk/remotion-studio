import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COMMUNE_STATS, FIFINDA_ORIGIN, VILLAGE_POINTS} from '../data/villages';
import {clamp, fmtInt, useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, tr, type Lang} from '../theme';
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
    {key: 'fif', src: ASSETS.mapSud, label: 'Zoom Fifinda I & II', kind: 'map', from: f(345), to: f(410), s0: 1, s1: 4.2, origin: FIFINDA_ORIGIN, hud: ['FIFINDA I & II', 'FIFINDA I & II']},
    {key: 'mai', src: ASSETS.mairie, label: 'Façade Hôtel de Ville de Fifinda', kind: 'photo', from: f(395), to: f(450), s0: 1.28, s1: 1.02, origin: '50% 50%', panX: -70, panY: 0, hud: ['HÔTEL DE VILLE • FIFINDA', 'FIFINDA TOWN HALL']},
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

const VillagePoints: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {VILLAGE_POINTS.map((pt, i) => {
        const local = frame - start - i * 3;
        const pop = interpolate(local, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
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

/**
 * Zoom cartographique continu :
 * Cameroun → Sud/Océan → littoral → 36 villages → Fifinda → façade de la Mairie.
 * S'adapte automatiquement au format 16:9 ou 9:16 et à la durée donnée.
 */
export const MapJourney: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const vertical = height > width;
  const layers = buildLayers(dur);
  const villages = layers[3];
  const mairie = layers[5];

  // Boîte carrée des villages (points calés dessus)
  const box = vertical ? width * 0.9 : height * 0.82;
  const boxLeft = vertical ? (width - box) / 2 : width * 0.05;
  const boxTop = vertical ? height * 0.1 : (height - box) / 2 - 30;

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
      {layers.map((l, i) => {
        const start = l.from - (i === 0 ? 0 : FADE);
        if (frame < start) return null;
        const opacity = i === 0 ? 1 : interpolate(frame, [start, l.from], [0, 1], clamp);
        const p = interpolate(frame, [start, l.to + FADE], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        });
        const scale = l.s0 + (l.s1 - l.s0) * p;
        const tx = (l.panX ?? 0) * p;
        const ty = (l.panY ?? 0) * p;
        return (
          <AbsoluteFill key={l.key} style={{opacity, zIndex: i}}>
            <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${scale})`, transformOrigin: l.origin}}>
              {l.kind === 'map' && <MapBody src={l.src} label={l.label} />}
              {l.kind === 'photo' && (
                <Photo src={l.src} label={l.label} dur={mairie.to - mairie.from + 40} from={1.0} to={1.08} />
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
                    <VillagePoints start={l.from + 8} />
                  </div>
                </AbsoluteFill>
              )}
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}

      {/* Itinéraire animé reliant le littoral, les villages et Fifinda. */}
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 45, pointerEvents: 'none'}}>
        <path d="M120 760 C280 680 340 520 470 560 S650 430 760 470 S820 340 870 300" fill="none" stroke={COLORS.gold} strokeWidth="7" strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - interpolate(frame, [layers[1].from, layers[4].from], [0, 1], clamp))} opacity={0.9} />
        <path d="M120 760 C280 680 340 520 470 560 S650 430 760 470 S820 340 870 300" fill="none" stroke="#fff4b0" strokeWidth="2" strokeDasharray="1400" strokeDashoffset={1400 * (1 - interpolate(frame, [layers[1].from, layers[4].from], [0, 1], clamp))} opacity={0.9} />
      </svg>
      {/* Halo RDPC/Fifinda lors du zoom final. */}
      <div style={{position: 'absolute', left: '87%', top: '30%', width: 100, height: 100, zIndex: 46, borderRadius: '50%', border: `5px solid ${COLORS.red}`, boxShadow: `0 0 0 ${12 + pulse * 28}px ${COLORS.gold}55, 0 0 55px ${COLORS.red}`, transform: `translate(-50%,-50%) scale(${0.8 + pulse * 0.4})`, opacity: interpolate(frame, [mairie.from - 15, mairie.from + 4], [0, 1], clamp), pointerEvents: 'none'}} />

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

      {/* Panneau compteur : 36 villages • 21 094 habitants */}
      <div
        style={{
          position: 'absolute',
          zIndex: 60,
          ...(vertical
            ? {left: 50, right: 50, top: boxTop + box + 40}
            : {left: boxLeft + box + 70, right: 80, top: height * 0.22}),
          opacity: panelP,
          transform: `translateX(${vertical ? 0 : (1 - panelSpring) * 120}px) translateY(${vertical ? (1 - panelSpring) * 80 : 0}px)`,
          display: 'flex',
          flexDirection: vertical ? 'row' : 'column',
          gap: 26,
        }}
      >
        <StatBlock color={COLORS.gold} big={vertical ? 120 : 190} label={tr(lang, 'villages', 'villages')}>
          <Counter to={COMMUNE_STATS.villages} start={villages.from + 14} dur={60} />
        </StatBlock>
        <StatBlock color={COLORS.white} big={vertical ? 90 : 150} label={tr(lang, 'habitants', 'inhabitants')}>
          <Counter to={COMMUNE_STATS.habitants} start={villages.from + 14} dur={80} />
        </StatBlock>
        {!vertical && (
          <div
            style={{
              fontWeight: 900,
              fontSize: 38,
              color: COLORS.white,
              background: COLORS.green,
              borderRadius: 16,
              padding: '14px 26px',
              width: 'fit-content',
              boxShadow: '0 10px 30px rgba(0,0,0,.5)',
            }}
          >
            {COMMUNE_STATS.villages} {tr(lang, 'villages', 'villages')} • {fmtInt(COMMUNE_STATS.habitants)}{' '}
            {tr(lang, 'habitants', 'inhabitants')}
          </div>
        )}
      </div>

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
          zIndex: 80,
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
