import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FloatingBadge } from '../../../../shared';
import { SfxCue } from '../SfxCue';
import { FONTS, PALETTE } from '../theme';
import { METRICS, MaterialRow, materialById, fmtDec, fmtInt, fmtMillions } from '../metrics';

/** Poste du bordereau sourcé de CostEstimate.estimate (generated/metrics.json) — jamais inventé. */
const material = (id: string): MaterialRow => {
  const row = materialById(id);
  if (!row) {
    throw new Error(`Poste matériaux manquant dans generated/metrics.json : ${id} — relancer npm run sync-metrics`);
  }
  return row;
};

export const Scene5DevisEtPlanche: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEnter = spring({ frame: frame - 6, fps, config: { damping: 24, stiffness: 120 } });
  const rightEnter = spring({ frame: frame - 18, fps, config: { damping: 24, stiffness: 110 } });

  const sheetZoom = interpolate(frame, [90, 290], [1.0, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const parpaings20 = material('parpaing-20');
  const parpaings15 = material('parpaing-15');
  const carrelageRow = material('carrelage');
  const couvertureRow = material('couverture');

  const overallRange = METRICS.estimate.overall
    ? `${fmtMillions(METRICS.estimate.overall.low)} M – ${fmtMillions(METRICS.estimate.overall.high)} M FCFA`
    : null;

  const rows = [
    { label: 'Parpaings creux 20 (ext.)', qty: `${fmtInt(parpaings20.quantity)} u`, unit: `${fmtInt(parpaings20.unitPrice)} FCFA/u` },
    { label: 'Parpaings de 15 (cloisons)', qty: `${fmtInt(parpaings15.quantity)} u`, unit: `${fmtInt(parpaings15.unitPrice)} FCFA/u` },
    { label: 'Carrelage grès cérame 40×40', qty: `${fmtDec(carrelageRow.quantity)} m²`, unit: `${fmtInt(carrelageRow.unitPrice)} FCFA/m²` },
    { label: 'Toiture dalle béton armé', qty: `${fmtDec(couvertureRow.quantity)} m²`, unit: `${fmtInt(couvertureRow.unitPrice)} FCFA/m²` },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.paper,
        padding: '96px 64px 128px 64px',
        display: 'flex',
        flexDirection: 'row',
        gap: 36,
        alignItems: 'stretch',
      }}
    >
      <SfxCue from={20} file="impact" volume={0.22} />

      {/* COLONNE GAUCHE : Métré réel & Chiffrage FCFA (Résidence des Vérandas) */}
      <div
        style={{
          flex: 1.05,
          backgroundColor: PALETTE.ink,
          color: PALETTE.paper,
          borderRadius: 16,
          padding: '34px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 24px 64px rgba(20,34,28,0.22)',
          border: `1.5px solid rgba(200,155,60,0.45)`,
          transform: `translateY(${(1 - leftEnter) * 28}px)`,
          opacity: leftEnter,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              letterSpacing: '0.18em',
              color: PALETTE.gold,
              fontWeight: 700,
            }}
          >
            ESTIMATION ARCHITECTURALE · RÉSIDENCE DES VÉRANDAS
          </div>
          <h2
            style={{
              fontFamily: FONTS.serif,
              fontSize: 36,
              margin: '10px 0 8px 0',
              color: PALETTE.paper,
              lineHeight: 1.15,
            }}
          >
            Chiffrage &amp; Bordereau FCFA
          </h2>
          <p style={{ fontFamily: FONTS.sans, fontSize: 15, color: 'rgba(245,242,235,0.78)', margin: 0 }}>
            Quantités calculées automatiquement depuis les {fmtInt(METRICS.counts.walls)} murs et {fmtInt(METRICS.counts.rooms)} pièces du modèle R+1.
          </p>

          {/* Chiffre clé budget */}
          <div
            style={{
              marginTop: 22,
              padding: '18px 22px',
              borderRadius: 12,
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `1px solid rgba(200,155,60,0.4)`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: PALETTE.gold, letterSpacing: '0.14em' }}>
                FOURCHETTE BÂTI (LEFISK · {fmtInt(METRICS.estimate.perM2)} FCFA/m²)
              </div>
              <div style={{ fontFamily: FONTS.serif, fontSize: 30, fontWeight: 700, color: '#FFFFFF', marginTop: 4 }}>
                {fmtMillions(METRICS.estimate.built.low)} M – {fmtMillions(METRICS.estimate.built.high)} M FCFA
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 13, color: 'rgba(245,242,235,0.7)', marginTop: 3 }}>
                {overallRange ? `Global avec études & extérieurs : ${overallRange}` : null}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: 'rgba(245,242,235,0.68)' }}>
                HABITABLE NETTE
              </div>
              <div style={{ fontFamily: FONTS.serif, fontSize: 28, fontWeight: 700, color: PALETTE.gold }}>
                {fmtDec(METRICS.surfaces.habitableNet)} m²
              </div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: 'rgba(245,242,235,0.68)' }}>
                H.O. {fmtDec(METRICS.surfaces.horsOeuvre)} m²
              </div>
            </div>
          </div>

          {/* Postes matériaux clés */}
          <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {rows.map((r, i) => {
              const rowAlpha = interpolate(frame, [34 + i * 10, 50 + i * 10], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={r.label}
                  style={{
                    opacity: rowAlpha,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span style={{ fontFamily: FONTS.sans, fontSize: 15, color: PALETTE.paper }}>{r.label}</span>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 700, color: PALETTE.gold }}>
                      {r.qty}
                    </span>
                    <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: 'rgba(245,242,235,0.62)' }}>
                      {r.unit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            color: 'rgba(245,242,235,0.62)',
            letterSpacing: '0.08em',
          }}
        >
          EXPORTABLE EN BORDEREAU CSV / DEVIS PDF / CAHIER DE PLANS
        </div>
      </div>

      {/* COLONNE DROITE : Planche Maquette finale de la Villa F3 (72 m²) */}
      <div
        style={{
          flex: 0.95,
          backgroundColor: PALETTE.white,
          borderRadius: 16,
          padding: 18,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(20,34,28,0.14)',
          border: `1.5px solid ${PALETTE.border}`,
          transform: `translateY(${(1 - rightEnter) * 28}px)`,
          opacity: rightEnter,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            paddingBottom: 10,
            borderBottom: `1px solid ${PALETTE.border}`,
          }}
        >
          <div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: PALETTE.gold, fontWeight: 700, letterSpacing: '0.16em' }}>
              PLANCHE CLIENT · VILLA F3 À LA MAIN
            </div>
            <div style={{ fontFamily: FONTS.serif, fontSize: 22, color: PALETTE.ink, fontWeight: 700 }}>
              Planche de synthèse 72 m² (8 × 9 m)
            </div>
          </div>
          <span
            style={{
              padding: '6px 12px',
              borderRadius: 999,
              backgroundColor: PALETTE.ink,
              color: PALETTE.gold,
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            PRÊTE À IMPRIMER
          </span>
        </div>

        <div style={{ flex: 1, overflow: 'hidden', borderRadius: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF8F3' }}>
          <Img
            src={staticFile('f3-main/05_planche_maquette.jpeg')}
            style={{
              height: '100%',
              width: 'auto',
              objectFit: 'contain',
              transform: `scale(${sheetZoom})`,
            }}
          />
        </div>
      </div>

      <FloatingBadge
        label="DEVIS FCFA & PLANCHE SYNTHÈSE"
        sublabel="Zéro tableur manuel · Calcul géométrique"
        position="top-left"
        offsetX={64}
        offsetY={34}
        delayInFrames={4}
        accentColor={PALETTE.gold}
      />
    </AbsoluteFill>
  );
};
