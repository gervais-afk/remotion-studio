import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlueprintReveal, FloatingBadge } from '../../../shared';
import { FONTS, PALETTE, VERANDAS_SEGMENTS } from './theme';
import { METRICS, MaterialRow, fidelityById, fmtInt, fmtMillions, materialById } from './metrics';
import { HouseThreeScene } from './three/HouseModel';

/**
 * Fil rouge « Un plan, quatre vies » — 15 s (450 f @ 30 fps, 1920×1080, MUET) :
 * le MÊME plan traversé dans un seul mouvement continu, quatre vies successives.
 *
 *   VIE 1 (0–96)    LE PLAN   : planche réelle 063306, tracé BlueprintReveal coté 11,60 m
 *   VIE 2 (96–210)  LE VOLUME : extrusion R3F depuis project.json (murs qui montent, camera qui orbite)
 *   VIE 3 (210–330) L'IMAGE   : le rendu photoréaliste de la salle à manger (r13, score réel 0,855)
 *   VIE 4 (330–450) LE PRIX   : le bordereau FCFA réel — compteur parpaings + fourchette LeFisk
 *
 * Continuité du mouvement : la même mise à l'échelle (1,03 → 1,13) et le même
 * léger panoramique traversent les vies 1 → 3 — c'est UN plan, pas quatre
 * diapositives. Toutes les valeurs sont sourcées (house.json, metrics.json) ;
 * aucune métrique inventée ; aucun appel API au rendu.
 */
const material = (id: string): MaterialRow => {
  const row = materialById(id);
  if (!row) {
    throw new Error(`Poste matériaux manquant dans generated/metrics.json : ${id} — relancer npm run sync-metrics`);
  }
  return row;
};

const BEAT = { plan: 0, volume: 96, image: 210, price: 330 };
const TOTAL = 450;

const fade = (frame: number, from: number, to: number): number =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const ArchiCamPlanQuatreVies: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Le mouvement continu : échelle + panoramique constants à travers les vies.
  const motionScale = interpolate(frame, [0, 330], [1.03, 1.13], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const motionPan = interpolate(frame, [0, 330], [0, -26], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const vie1 = 1 - fade(frame, BEAT.volume - 12, BEAT.volume + 10);
  const vie2 = fade(frame, BEAT.volume - 12, BEAT.volume + 10) * (1 - fade(frame, BEAT.image - 12, BEAT.image + 10));
  const vie3 = fade(frame, BEAT.image - 12, BEAT.image + 10) * (1 - fade(frame, BEAT.price - 12, BEAT.price + 10));
  const vie4 = fade(frame, BEAT.price - 12, BEAT.price + 10);

  const elevationProgress = interpolate(frame, [BEAT.volume + 6, BEAT.volume + 96], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const parpaings = material('parpaing-20');
  const counter = fade(frame, 340, 402);
  const parpaingCount = Math.round(parpaings.quantity * counter);
  const lowM = (METRICS.estimate.built.low / 1e6) * counter;
  const highM = (METRICS.estimate.built.high / 1e6) * counter;

  const diningFidelity = fidelityById('photor-salle-a-manger');
  if (!diningFidelity) {
    throw new Error('Audit de fidélité manquant dans generated/metrics.json : photor-salle-a-manger — relancer npm run sync-metrics');
  }

  const chipEnter = (i: number) =>
    spring({ frame: frame - (BEAT.plan + i * 4), fps, config: { damping: 22, stiffness: 130 } });

  const priceCard = spring({ frame: frame - 336, fps, config: { damping: 24, stiffness: 120 } });

  const chips = [
    { at: BEAT.plan, label: 'VIE 1 · LE PLAN' },
    { at: BEAT.volume, label: 'VIE 2 · LE VOLUME' },
    { at: BEAT.image, label: "VIE 3 · L'IMAGE" },
    { at: BEAT.price, label: 'VIE 4 · LE PRIX' },
  ];
  const activeChip = [...chips].reverse().find((c) => frame >= c.at) ?? chips[0];

  const paperGrid: React.CSSProperties = {
    backgroundImage: `linear-gradient(${PALETTE.border} 1px, transparent 1px), linear-gradient(90deg, ${PALETTE.border} 1px, transparent 1px)`,
    backgroundSize: '120px 120px',
    opacity: 0.32,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paper, overflow: 'hidden' }}>
      <AbsoluteFill style={paperGrid} />

      {/* ---------- VIE 1 : LE PLAN (planche réelle, tracé coté) ---------- */}
      <AbsoluteFill
        style={{
          opacity: vie1,
          transform: `scale(${motionScale}) translateX(${motionPan}px)`,
        }}
      >
        <AbsoluteFill
          style={{ alignItems: 'center', justifyContent: 'center', display: 'flex' }}
        >
          <Img
            src={staticFile('verandas/planches/063306.webp')}
            style={{ height: 780, width: 'auto', objectFit: 'contain', borderRadius: 8, filter: 'contrast(1.04)' }}
          />
        </AbsoluteFill>
        <BlueprintReveal
          durationInFrames={82}
          transparentBg
          showGrid={false}
          lineColor="#14221C"
          accentColor="#C89B3C"
          segments={VERANDAS_SEGMENTS}
          widthLabel="11,60 m"
          heightLabel="11,60 m"
          dimBox={{ xMin: 724, yMin: 158, xMax: 1198, yMax: 754 }}
          label="PLAN D’EXÉCUTION R+1 · 11,60 × 11,60 M"
        />
      </AbsoluteFill>

      {/* ---------- VIE 2 : LE VOLUME (extrusion R3F depuis project.json) ---------- */}
      <AbsoluteFill style={{ opacity: vie2 }}>
        <HouseThreeScene
          hour={interpolate(frame, [BEAT.volume, BEAT.image], [9, 16], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}
          elevationProgress={elevationProgress}
          cameraMode="reveal"
          width={1920}
          height={1080}
          style={{ transform: `scale(${motionScale}) translateX(${motionPan}px)` }}
        />
      </AbsoluteFill>

      {/* ---------- VIE 3 : L'IMAGE (rendu fidèle de la salle à manger) ---------- */}
      <AbsoluteFill style={{ opacity: vie3 }}>
        <AbsoluteFill
          style={{
            transform: `scale(${motionScale}) translateX(${motionPan}px)`,
          }}
        >
          <Img
            src={staticFile('verandas/images/photor-salle-a-manger.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(20,34,28,0.42) 0%, rgba(20,34,28,0.0) 40%, rgba(20,34,28,0.55) 100%)',
            }}
          />
        </AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            bottom: 64,
            left: 72,
            fontFamily: FONTS.mono,
            fontSize: 15,
            letterSpacing: '0.18em',
            color: PALETTE.gold,
            fontWeight: 700,
            opacity: fade(frame, BEAT.image + 10, BEAT.image + 30),
          }}
        >
          MÊME GÉOMÉTRIE · SCORE {diningFidelity.score.toFixed(3).replace('.', ',')} · SALLE À MANGER RÉELLE
        </div>
      </AbsoluteFill>

      {/* ---------- VIE 4 : LE PRIX (bordereau FCFA réel) ---------- */}
      <AbsoluteFill style={{ opacity: vie4 }}>
        <AbsoluteFill style={paperGrid} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateY(${(1 - priceCard) * 30}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              letterSpacing: '0.3em',
              color: PALETTE.gold,
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            LE MÊME PLAN, QUATRE VIES
          </div>

          <div
            style={{
              width: 980,
              padding: '34px 40px',
              borderRadius: 16,
              backgroundColor: PALETTE.white,
              border: `1.5px solid ${PALETTE.border}`,
              boxShadow: '0 26px 64px rgba(20,34,28,0.16)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingBottom: 16,
                borderBottom: `1px solid ${PALETTE.border}`,
              }}
            >
              <span style={{ fontFamily: FONTS.serif, fontSize: 26, fontWeight: 700, color: PALETTE.ink }}>
                Bordereau &amp; fourchette — Résidence des Vérandas
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: PALETTE.inkMuted, letterSpacing: '0.14em' }}>
                COSTESTIMATE · RÉEL
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                padding: '22px 4px 14px 4px',
                fontFamily: FONTS.sans,
                fontSize: 18,
                color: PALETTE.ink,
              }}
            >
              <span>{parpaings.label}</span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 30, fontWeight: 700, color: PALETTE.ink }}>
                {fmtInt(parpaingCount)} u
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                padding: '10px 4px',
                fontFamily: FONTS.sans,
                fontSize: 18,
                color: PALETTE.ink,
              }}
            >
              <span>Fourchette bâti · LeFisk · {fmtInt(METRICS.estimate.perM2)} FCFA/m²</span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 30, fontWeight: 700, color: PALETTE.gold }}>
                {fmtMillions(lowM)} M – {fmtMillions(highM)} M FCFA
              </span>
            </div>

            <div
              style={{
                marginTop: 10,
                paddingTop: 14,
                borderTop: `1px solid ${PALETTE.border}`,
                fontFamily: FONTS.mono,
                fontSize: 11,
                color: PALETTE.inkMuted,
                letterSpacing: '0.1em',
              }}
            >
              QUANTITÉS CALCULÉES DEPUIS LES {fmtInt(METRICS.counts.walls)} MURS · {fmtInt(METRICS.counts.rooms)} PIÈCES · HABITABLE NET {METRICS.surfaces.habitableNet.toFixed(1).replace('.', ',')} M²
            </div>
          </div>

          <div
            style={{
              marginTop: 34,
              fontFamily: FONTS.serif,
              fontSize: 30,
              letterSpacing: '0.2em',
              color: PALETTE.ink,
              opacity: fade(frame, 402, 428),
            }}
          >
            ARCHICAM STUDIO
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: FONTS.mono,
              fontSize: 14,
              letterSpacing: '0.26em',
              color: PALETTE.gold,
              fontWeight: 700,
              opacity: fade(frame, 410, 434),
            }}
          >
            DESSINEZ · CHIFFREZ · IMPRESSIONNEZ
          </div>
        </div>
      </AbsoluteFill>

      {/* ---------- Chip de vie active (fil rouge) ---------- */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          transform: `translateY(${(1 - chipEnter(1)) * 14}px)`,
          opacity: vie4 < 1 ? chipEnter(1) : 0,
        }}
      >
        <FloatingBadge
          label={activeChip.label}
          sublabel="UN PLAN · QUATRE VIES · UN SEUL ATELIER"
          position="top-left"
          offsetX={64}
          offsetY={46}
          delayInFrames={0}
          accentColor={PALETTE.gold}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
