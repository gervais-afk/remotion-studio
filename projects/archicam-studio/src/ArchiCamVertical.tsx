import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BackgroundMusicWithDucking, BlueprintReveal, FloatingBadge } from '../../../shared';
import { FONTS, PALETTE, VERANDAS_SEGMENTS } from './theme';
import { METRICS, MaterialRow, fidelityById, fmtDec, fmtInt, fmtMillions, fmtScore, materialById } from './metrics';

/**
 * ArchiCamVertical — déclinaison 9:16 (1080×1920, 720 f = 24 s) pour réseaux
 * sociaux. RE-STAGÉE verticalement (pas de recadrage brutal du 16:9) :
 * typographie verticale dédiée + le plan 2D remis à l'échelle dans un stage
 * 16:9 réduit (les coordonnées calibrées de VERANDAS_SEGMENTS restent exactes).
 *
 * Musique seule (thème 48 kHz, ducking inutile sans voix) ; texte incrusté
 * pour la lecture sans son — chaque phrase vient des labels/narrations/métrés
 * RÉELS (aucune invention) :
 *   0–180    « De la feuille au volume 3D » (label S1) + plan tracé coté
 *   180–360  maquette aérienne + 218,3 m² habitables nets (metrics.json)
 *   360–540  « le métré, en un clic » (narration S5) + bordereau FCFA réel
 *   540–720  rendu fidèle 0,855 (manifeste) + signature finale
 */

const material = (id: string): MaterialRow => {
  const row = materialById(id);
  if (!row) {
    throw new Error(`Poste matériaux manquant dans generated/metrics.json : ${id} — relancer npm run sync-metrics`);
  }
  return row;
};

export const ArchiCamVertical: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = (from: number, to: number): number =>
    interpolate(frame, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Fondu croisé entre beats (12 frames de chevauchement).
  const b1 = 1 - fade(168, 180);
  const b2 = fade(168, 180) * (1 - fade(348, 360));
  const b3 = fade(348, 360) * (1 - fade(528, 540));
  const b4 = fade(528, 540);

  const planTrace = fade(14, 128);
  const titleIn = spring({ frame: frame - 6, fps, config: { damping: 24, stiffness: 120 } });
  const aerialScale = interpolate(frame, [180, 360], [1.06, 1.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const metricRow = (i: number) => fade(382 + i * 14, 402 + i * 14);
  const rangePop = spring({ frame: frame - 448, fps, config: { damping: 20, stiffness: 130 } });
  const finalIn = fade(640, 664);

  const gridRows = [
    { label: 'Parpaings creux 20', qty: `${fmtInt(material('parpaing-20').quantity)} u`, unit: `${fmtInt(material('parpaing-20').unitPrice)} FCFA/u` },
    { label: 'Parpaings de 15', qty: `${fmtInt(material('parpaing-15').quantity)} u`, unit: `${fmtInt(material('parpaing-15').unitPrice)} FCFA/u` },
    { label: 'Carrelage 40×40', qty: `${fmtDec(material('carrelage').quantity)} m²`, unit: `${fmtInt(material('carrelage').unitPrice)} FCFA/m²` },
    { label: 'Couverture dalle', qty: `${fmtDec(material('couverture').quantity)} m²`, unit: `${fmtInt(material('couverture').unitPrice)} FCFA/m²` },
  ];

  const diningFidelity = fidelityById('photor-salle-a-manger');
  if (!diningFidelity) {
    throw new Error('Audit de fidélité manquant dans generated/metrics.json : photor-salle-a-manger — relancer npm run sync-metrics');
  }

  const paperGrid: React.CSSProperties = {
    backgroundImage: `linear-gradient(${PALETTE.border} 1px, transparent 1px), linear-gradient(90deg, ${PALETTE.border} 1px, transparent 1px)`,
    backgroundSize: '120px 120px',
    opacity: 0.3,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paper }}>
      {/* Musique seule — pas de voix off dans cette déclinaison (texte incrusté) */}
      <BackgroundMusicWithDucking
        musicSrc={staticFile('audio/archicam_theme.wav')}
        speechSegments={[]}
        normalVolume={0.38}
        loop={false}
      />

      {/* ---------- BEAT 1 : de la feuille au volume 3D ---------- */}
      <AbsoluteFill style={{ opacity: b1 }}>
        <AbsoluteFill style={paperGrid} />
        <div
          style={{
            position: 'absolute',
            top: 168,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: titleIn,
            fontFamily: FONTS.mono,
            fontSize: 20,
            letterSpacing: '0.3em',
            color: PALETTE.gold,
            fontWeight: 700,
          }}
        >
          ARCHICAM STUDIO
        </div>
        <div
          style={{
            position: 'absolute',
            top: 236,
            left: 70,
            right: 70,
            textAlign: 'center',
            opacity: titleIn,
            fontFamily: FONTS.serif,
            fontSize: 62,
            lineHeight: 1.14,
            color: PALETTE.ink,
            fontWeight: 700,
          }}
        >
          De la feuille
          <br />
          au volume 3D
        </div>

        {/* Stage 16:9 mis à l'échelle : coordonnées du plan inchangées */}
        <div
          style={{
            position: 'absolute',
            left: -180,
            top: 560,
            width: 1920,
            height: 1080,
            transform: 'scale(0.75)',
            transformOrigin: 'top left',
          }}
        >
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Img
              src={staticFile('verandas/planches/063306.webp')}
              style={{
                height: 790,
                width: 'auto',
                objectFit: 'contain',
                borderRadius: 8,
                boxShadow: '0 24px 60px rgba(20,34,28,0.16)',
                filter: 'contrast(1.04)',
              }}
            />
          </div>
          <AbsoluteFill style={{ opacity: planTrace }}>
            <BlueprintReveal
              durationInFrames={110}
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
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 130,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: fade(96, 124),
            fontFamily: FONTS.mono,
            fontSize: 22,
            letterSpacing: '0.14em',
            color: PALETTE.inkMuted,
          }}
        >
          RÉSIDENCE DES VÉRANDAS · R+1 · {fmtInt(METRICS.counts.walls)} MURS · {fmtInt(METRICS.counts.rooms)} PIÈCES
        </div>
      </AbsoluteFill>

      {/* ---------- BEAT 2 : la maquette aérienne ---------- */}
      <AbsoluteFill style={{ opacity: b2 }}>
        <AbsoluteFill style={{ transform: `scale(${aerialScale})` }}>
          <Img
            src={staticFile('verandas/renders/vue-aerienne.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(20,34,28,0.4) 0%, rgba(20,34,28,0.05) 34%, rgba(20,34,28,0.86) 100%)',
          }}
        />
        <div style={{ position: 'absolute', bottom: 300, left: 80, right: 80, textAlign: 'center' }}>
          <div style={{ fontFamily: FONTS.serif, fontSize: 88, fontWeight: 700, color: PALETTE.paper, lineHeight: 1.05 }}>
            {fmtDec(METRICS.surfaces.habitableNet)} m²
          </div>
          <div style={{ fontFamily: FONTS.mono, fontSize: 24, letterSpacing: '0.2em', color: PALETTE.gold, marginTop: 18, fontWeight: 700 }}>
            HABITABLES NETS · DEUX NIVEAUX
          </div>
        </div>
      </AbsoluteFill>

      {/* ---------- BEAT 3 : le métré, en un clic ---------- */}
      <AbsoluteFill style={{ opacity: b3 }}>
        <AbsoluteFill style={paperGrid} />
        <div
          style={{
            position: 'absolute',
            top: 190,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: FONTS.serif,
            fontSize: 58,
            color: PALETTE.ink,
            fontWeight: 700,
            opacity: fade(366, 388),
          }}
        >
          Le métré, en un clic
        </div>
        <div
          style={{
            position: 'absolute',
            top: 292,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: FONTS.mono,
            fontSize: 19,
            letterSpacing: '0.24em',
            color: PALETTE.inkMuted,
            opacity: fade(374, 396),
          }}
        >
          QUANTITÉS CALCULÉES DEPUIS LE PLAN
        </div>

        <div
          style={{
            position: 'absolute',
            top: 420,
            left: 90,
            right: 90,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {gridRows.map((r, i) => (
            <div
              key={r.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                padding: '20px 28px',
                borderRadius: 10,
                backgroundColor: PALETTE.white,
                border: `1px solid ${PALETTE.border}`,
                opacity: metricRow(i),
                transform: `translateX(${(1 - metricRow(i)) * -22}px)`,
                boxShadow: '0 12px 30px rgba(20,34,28,0.08)',
              }}
            >
              <span style={{ fontFamily: FONTS.sans, fontSize: 26, color: PALETTE.ink }}>{r.label}</span>
              <span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 28, fontWeight: 700, color: PALETTE.ink }}>{r.qty}</span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 17, color: PALETTE.inkMuted, marginLeft: 12 }}>{r.unit}</span>
              </span>
            </div>
          ))}
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 210,
            left: 70,
            right: 70,
            textAlign: 'center',
            opacity: rangePop,
            transform: `translateY(${(1 - rangePop) * 30}px)`,
            padding: '34px 20px',
            borderRadius: 14,
            backgroundColor: PALETTE.ink,
            border: `1.5px solid rgba(200,155,60,0.5)`,
          }}
        >
          <div style={{ fontFamily: FONTS.mono, fontSize: 17, letterSpacing: '0.2em', color: PALETTE.gold, fontWeight: 700 }}>
            FOURCHETTE BÂTI · LEFISK · {fmtInt(METRICS.estimate.perM2)} FCFA/M²
          </div>
          <div style={{ fontFamily: FONTS.serif, fontSize: 52, fontWeight: 700, color: '#FFFFFF', marginTop: 12 }}>
            {fmtMillions(METRICS.estimate.built.low)} – {fmtMillions(METRICS.estimate.built.high)} M FCFA
          </div>
        </div>
      </AbsoluteFill>

      {/* ---------- BEAT 4 : rendu fidèle + signature ---------- */}
      <AbsoluteFill style={{ opacity: b4 }}>
        <Img
          src={staticFile('verandas/images/photor-salle-a-manger.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(20,34,28,0.5) 0%, rgba(20,34,28,0.06) 38%, rgba(20,34,28,0.92) 72%)',
          }}
        />
        <FloatingBadge
          label={`RENDU FIDÈLE · SCORE ${fmtScore(diningFidelity.score)}`}
          sublabel="Murs et ouvertures verrouillés"
          position="top-left"
          offsetX={48}
          offsetY={120}
          delayInFrames={546}
          accentColor={PALETTE.gold}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 260,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: finalIn,
            transform: `translateY(${(1 - finalIn) * 24}px)`,
          }}
        >
          <div style={{ fontFamily: FONTS.serif, fontSize: 54, letterSpacing: '0.2em', color: PALETTE.paper }}>
            ARCHICAM STUDIO
          </div>
          <div
            style={{
              width: 180 * fade(656, 680),
              height: 3,
              backgroundColor: PALETTE.gold,
              margin: '26px auto 0 auto',
              borderRadius: 2,
            }}
          />
          <div style={{ fontFamily: FONTS.mono, fontSize: 22, letterSpacing: '0.28em', color: PALETTE.gold, marginTop: 30, fontWeight: 700 }}>
            DESSINEZ · CHIFFREZ · IMPRESSIONNEZ
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              letterSpacing: '0.24em',
              color: 'rgba(245,242,235,0.85)',
              marginTop: 18,
              opacity: fade(676, 700),
            }}
          >
            TOUS VOS PROJETS · UN SEUL ATELIER
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
