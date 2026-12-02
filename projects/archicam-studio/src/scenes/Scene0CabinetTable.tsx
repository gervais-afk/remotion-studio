import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONTS, PALETTE } from '../theme';
import { MaterialRow, fmtDec, fmtInt, materialById } from '../metrics';

/**
 * S0 — « La table du cabinet » : la tension avant la résolution.
 *
 * Ouverture narrative du film (arc problème → réponse) : vue de dessus d'une
 * table d'atelier un vendredi soir — le plan raturé, le métré recopié sous
 * tableur, les relances qui s'empilent — puis la bascule : un revers nettoie
 * la table et laisse la feuille blanche où naît le croquis (raccord avec S1).
 *
 * Contraintes respectées :
 * - 100 % programmatique (aucun asset binaire, aucune capture) ;
 * - charte Calm Architectural Luxury : l'or (unique accent) marque la douleur
 *   (rature, #REF!, tampon) puis la révélation finale, et rien d'autre ;
 * - aucun emoji ; quantités du tableur = VRAI métré de metrics.json
 *   (CostEstimate.estimate), jamais inventées ;
 * - beats calés en FRACTIONS de la durée de scène : robuste quelle que soit la
 *   durée de la voix off générée (narration.json régénéré par le script TTS).
 *
 * Beats (fraction de la durée D) :
 *   0,00–0,30  A. le plan se trace, se rature (MODIF. CLIENT), se retrace en v2/v3
 *   0,26–0,55  B. le métré recopié sous tableur — une cellule décroche en #REF!
 *   0,50–0,76  C. les relances client s'empilent
 *   0,76–1,00  D. la bascule : tout sefface, reste la feuille blanche + croquis
 */

const material = (id: string): MaterialRow => {
  const row = materialById(id);
  if (!row) {
    throw new Error(`Poste matériaux manquant dans generated/metrics.json : ${id} — relancer npm run sync-metrics`);
  }
  return row;
};

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Segments du plan « v1 » tracés à la table (repère SVG 640×520). */
const V1_WALLS: Segment[] = [
  { x1: 70, y1: 90, x2: 570, y2: 90 },
  { x1: 570, y1: 90, x2: 570, y2: 430 },
  { x1: 570, y1: 430, x2: 250, y2: 430 },
  { x1: 250, y1: 430, x2: 250, y2: 210 },
  { x1: 70, y1: 210, x2: 70, y2: 90 },
  { x1: 300, y1: 90, x2: 300, y2: 210 },
];

/** Croquis final « feuille blanche » (repère SVG 560×360). */
const SKETCH_PATHS = [
  'M 110 260 L 110 150 L 300 150 L 300 260 L 110 260',
  'M 88 150 L 200 78 L 322 150',
  'M 180 260 L 180 202 L 224 202 L 224 260',
];

const MAIL_SUBJECTS = [
  'RE: RE: Validation plan – final_v4.pdf',
  'RE: RE: RE: Plan final_v4_CORRIGÉ.pdf',
  'Relance client – présentation lundi',
];

export const Scene0CabinetTable: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();

  const win = (a: number, b: number): [number, number] => [Math.round(a * D), Math.round(b * D)];
  /** Progression 0→1 sur la fenêtre fractionnaire [a, b]. */
  const frac = (a: number, b: number): number =>
    interpolate(frame, win(a, b), [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const springAt = (a: number, config = { damping: 22, stiffness: 130 }): number =>
    spring({ frame: frame - Math.round(a * D), fps, config });

  // ---- Beat A : le plan raturé -------------------------------------------
  const trace = (i: number): number => frac(0.03 + i * 0.017, 0.047 + i * 0.017);
  const strikeP = frac(0.15, 0.185);
  const stampPop = springAt(0.155, { damping: 16, stiffness: 200 });
  const retrace = (i: number): number => frac(0.2 + i * 0.012, 0.214 + i * 0.012);
  const versionIndex =
    frame < win(0.15, 0.16)[0] ? 0 : frame < win(0.23, 0.24)[0] ? 1 : 2;

  // ---- Beat B : le métré sous tableur (vraies quantités metrics.json) ----
  const sheetPop = springAt(0.26);
  const gridRows = [
    { label: 'Parpaings creux 20', qty: `${fmtInt(material('parpaing-20').quantity)} u`, pu: `${fmtInt(material('parpaing-20').unitPrice)}` },
    { label: 'Parpaings de 15', qty: `${fmtInt(material('parpaing-15').quantity)} u`, pu: `${fmtInt(material('parpaing-15').unitPrice)}` },
    { label: 'Carrelage 40×40', qty: `${fmtDec(material('carrelage').quantity)} m²`, pu: `${fmtInt(material('carrelage').unitPrice)}` },
    { label: 'Couverture dalle', qty: `${fmtDec(material('couverture').quantity)} m²`, pu: `${fmtInt(material('couverture').unitPrice)}` },
  ];
  const refGlitch = frac(0.47, 0.5);
  const refShake = refGlitch > 0 ? Math.sin(frame * 2.1) * 4 * (1 - frac(0.5, 0.56)) : 0;

  // ---- Beat C : les relances ----------------------------------------------
  const mailPops = [springAt(0.52), springAt(0.58), springAt(0.64)];

  // ---- Beat D : la bascule -------------------------------------------------
  const sweepP = frac(0.76, 0.83);
  const clutterExit = frac(0.76, 0.82);
  const captionFade = 1 - frac(0.72, 0.77);
  const sketch = (i: number): number => frac(0.82 + i * 0.033, 0.855 + i * 0.033);
  const underlineP = frac(0.9, 0.94);
  const wordmarkP = frac(0.92, 0.97);

  const clutterStyle: React.CSSProperties = {
    opacity: 1 - clutterExit,
    transform: `translate(${clutterExit * 560}px, ${clutterExit * 170}px) rotate(${clutterExit * 7}deg)`,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paper, overflow: 'hidden' }}>
      {/* Grain de papier technique : trame discrète */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${PALETTE.border} 1px, transparent 1px), linear-gradient(90deg, ${PALETTE.border} 1px, transparent 1px)`,
          backgroundSize: '120px 120px',
          opacity: 0.35,
        }}
      />

      {/* Légende d'atelier */}
      <div
        style={{
          position: 'absolute',
          top: 46,
          left: 64,
          opacity: captionFade,
          fontFamily: FONTS.mono,
          fontSize: 13,
          letterSpacing: '0.22em',
          color: PALETTE.inkMuted,
        }}
      >
        ATELIER · VENDREDI SOIR
      </div>

      {/* La table : grande feuille posée au centre */}
      <div
        style={{
          position: 'absolute',
          left: 260,
          top: 130,
          width: 1400,
          height: 820,
          backgroundColor: PALETTE.paperWarm,
          borderRadius: 18,
          border: `1.5px solid ${PALETTE.border}`,
          boxShadow: '0 30px 70px rgba(20,34,28,0.10)',
        }}
      >
        {/* ---------- A. LE PLAN RATURÉ (moitié gauche) ---------- */}
        <div style={{ position: 'absolute', inset: 0, ...clutterStyle }}>
          <svg width={640} height={520} viewBox="0 0 640 520" style={{ position: 'absolute', left: 56, top: 64 }}>
            {/* v1 : encre, tracé séquentiel */}
            {V1_WALLS.map((s, i) => {
              const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
              return (
                <line
                  key={`v1-${i}`}
                  x1={s.x1}
                  y1={s.y1}
                  x2={s.x2}
                  y2={s.y2}
                  stroke={PALETTE.ink}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - trace(i))}
                />
              );
            })}
            {/* v2/v3 : reprise décalée, encre atténuée */}
            {V1_WALLS.map((s, i) => {
              const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
              return (
                <line
                  key={`v2-${i}`}
                  x1={s.x1 + 18}
                  y1={s.y1 + 12}
                  x2={s.x2 + 18}
                  y2={s.y2 + 12}
                  stroke={PALETTE.inkMuted}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - retrace(i))}
                />
              );
            })}
            {/* la rature : un trait d'or, seul accent de douleur */}
            <line
              x1={40}
              y1={320}
              x2={600}
              y2={150}
              stroke={PALETTE.gold}
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={Math.hypot(560, 170)}
              strokeDashoffset={Math.hypot(560, 170) * (1 - strikeP)}
            />
          </svg>

          {/* Tampon MODIF. CLIENT */}
          <div
            style={{
              position: 'absolute',
              left: 330,
              top: 268,
              padding: '8px 16px',
              border: `2.5px solid ${PALETTE.gold}`,
              borderRadius: 6,
              transform: `rotate(-8deg) scale(${0.6 + 0.4 * stampPop})`,
              opacity: stampPop,
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: '0.14em',
              color: PALETTE.gold,
              backgroundColor: 'rgba(245,242,235,0.86)',
            }}
          >
            MODIF. CLIENT
          </div>

          {/* Compteur de versions */}
          <div
            style={{
              position: 'absolute',
              right: 64,
              top: 40,
              padding: '7px 14px',
              borderRadius: 999,
              border: `1.5px solid ${versionIndex > 0 ? PALETTE.gold : PALETTE.border}`,
              color: versionIndex > 0 ? PALETTE.gold : PALETTE.inkMuted,
              fontFamily: FONTS.mono,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.18em',
            }}
          >
            VERSION {versionIndex + 1}
          </div>

          {/* ---------- B. LE MÉTRÉ RECOPIÉ SOUS TABLEUR (droite) ---------- */}
          <div
            style={{
              position: 'absolute',
              right: 64,
              top: 196,
              width: 560,
              backgroundColor: PALETTE.white,
              borderRadius: 10,
              border: `1px solid ${PALETTE.border}`,
              boxShadow: '0 18px 44px rgba(20,34,28,0.16)',
              overflow: 'hidden',
              transform: `translateY(${(1 - sheetPop) * 40}px)`,
              opacity: sheetPop,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 16px',
                borderBottom: `1px solid ${PALETTE.border}`,
                backgroundColor: 'rgba(20,34,28,0.04)',
              }}
            >
              <span style={{ fontFamily: FONTS.mono, fontSize: 12, letterSpacing: '0.12em', color: PALETTE.inkMuted }}>
                METRE_RECAP.xlsx
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 11, color: PALETTE.inkMuted }}>
                copié à la main
              </span>
            </div>
            {gridRows.map((r, i) => {
              const rowIn = interpolate(frac(0.3 + i * 0.045, 0.335 + i * 0.045), [0, 1], [0, 1]);
              const isGlitched = i === gridRows.length - 1;
              return (
                <div
                  key={r.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 16px',
                    borderBottom: i < gridRows.length - 1 ? `1px solid rgba(20,34,28,0.07)` : 'none',
                    opacity: rowIn,
                    transform: `translateX(${(1 - rowIn) * -14}px)`,
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    color: PALETTE.ink,
                  }}
                >
                  <span style={{ width: 220, fontFamily: FONTS.sans, fontSize: 14 }}>{r.label}</span>
                  <span style={{ width: 110, textAlign: 'right' }}>{r.qty}</span>
                  <span
                    style={{
                      width: 130,
                      textAlign: 'right',
                      color: isGlitched && refGlitch >= 1 ? PALETTE.gold : PALETTE.ink,
                      fontWeight: isGlitched && refGlitch >= 1 ? 700 : 400,
                      transform: isGlitched ? `translateX(${refShake}px)` : undefined,
                    }}
                  >
                    {isGlitched && refGlitch >= 1 ? '#REF!' : `${r.pu} FCFA`}
                  </span>
                </div>
              );
            })}
          </div>

          {/* ---------- C. LES RELANCES (gauche, s'empilent) ---------- */}
          {MAIL_SUBJECTS.map((subject, i) => {
            const pop = mailPops[i];
            return (
              <div
                key={subject}
                style={{
                  position: 'absolute',
                  left: 84 + i * 16,
                  top: 596 - i * 64,
                  width: 470,
                  padding: '12px 16px',
                  backgroundColor: PALETTE.white,
                  borderRadius: 8,
                  border: `1px solid ${PALETTE.border}`,
                  boxShadow: '0 10px 26px rgba(20,34,28,0.14)',
                  transform: `translateY(${(1 - pop) * 42}px) rotate(${(i - 1) * 2.4}deg) scale(${0.92 + 0.08 * pop})`,
                  opacity: pop,
                }}
              >
                <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: PALETTE.ink, overflow: 'hidden', whiteSpace: 'nowrap' }}>
                  {subject}
                </div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 11, color: PALETTE.inkMuted, marginTop: 3 }}>
                  Pièce jointe : plan_rev{4 + i}.pdf · non ouverte
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------- D. LA BASCULE ---------- */}
        {/* Le revers d'or qui balaie la table */}
        <div
          style={{
            position: 'absolute',
            inset: -80,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: -300,
              top: 320,
              width: 2200,
              height: 3,
              backgroundColor: PALETTE.gold,
              transform: `rotate(-14deg) translateX(${interpolate(sweepP, [0, 1], [-500, 2100])}px)`,
              opacity: sweepP > 0 && sweepP < 1 ? 1 : 0,
              boxShadow: '0 0 22px rgba(200,155,60,0.55)',
            }}
          />
        </div>

        {/* La feuille blanche : le croquis origine */}
        <svg width={560} height={360} viewBox="0 0 560 360" style={{ position: 'absolute', left: 420, top: 200 }}>
          {SKETCH_PATHS.map((d, i) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke={i === 1 ? PALETTE.inkMuted : PALETTE.ink}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - sketch(i)}
            />
          ))}
          <line
            x1={110}
            y1={308}
            x2={330}
            y2={308}
            stroke={PALETTE.gold}
            strokeWidth={3}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - underlineP}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: 420,
            top: 548,
            opacity: wordmarkP,
            fontFamily: FONTS.mono,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: '0.3em',
            color: PALETTE.ink,
          }}
        >
          ARCHICAM STUDIO
        </div>
      </div>
    </AbsoluteFill>
  );
};
