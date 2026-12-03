import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlueprintReveal, FloatingBadge } from '../../../shared';
import { FONTS, PALETTE, VERANDAS_SEGMENTS } from './theme';
import { METRICS, fidelityById, fmtDec, fmtInt, fmtMillions, fmtScore } from './metrics';

/**
 * ArchiCamHeroLoop — boucle hero 14 s (420 f @ 30 fps, 1920×1080, SANS audio
 * ni sous-titres) pour la page d'accueil web de l'app.
 *
 * <video autoplay loop muted playsinline> : la boucle est parfaite — la frame
 * finale (419) retrouve EXACTEMENT l'état de la frame 0 (papier + trame + plan
 * posé, aucun trait tracé, aucun texte) : le plan et la grille seuls restent,
 * tout le reste s'est fondu. Cible < 4 Mo (rendu sans piste audio, crf 21).
 *
 * Déroulé (tout est sourcé : planches réelles, metrics.json, narration S6) :
 *   0–105   le plan d'exécution se révèle et se trace (cotes 11,60 × 11,60 m)
 *   105–215 surgissement de la maquette aérienne (218,3 m² habitables nets)
 *   215–330 rendu fidèle (score 0,855) + bandeau métrés FCFA réels
 *   330–420 signature « Dessinez. Chiffrez. Impressionnez. » puis retour
 *           en fondu vers l'état initial → boucle.
 *
 * Silence assumé : lecture en autoplay muet sur le web ; aucune piste audio à
 * synchroniser, donc aucune dépendance aux WAV locaux pour le rendu.
 */
export const ArchiCamHeroLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = (from: number, to: number): number =>
    interpolate(frame, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Le plan : visible au départ, s'efface pour les images, REVIENT pour la boucle.
  const planOpacity =
    frame < 95 ? 1 : frame < 115 ? 1 - fade(95, 115) : frame < 385 ? 0 : frame < 410 ? fade(385, 410) : 1;
  // Le tracé animé ne joue qu'une fois (jamais sur la reprise de fin).
  const blueprintOpacity = frame < 90 ? 1 : 1 - fade(90, 97);
  const wordmarkIn = fade(8, 30);
  const wordmarkOut = 1 - fade(84, 98);

  const aerialOpacity = fade(95, 115) * (1 - fade(205, 225));
  const aerialScale = interpolate(frame, [95, 225], [1.03, 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderOpacity = fade(205, 225) * (1 - fade(318, 338));

  const outroPop = spring({ frame: frame - 328, fps, config: { damping: 26, stiffness: 110 } });
  const outroOpacity = fade(325, 345) * (1 - fade(382, 400));
  const underlineP = fade(344, 366);
  const taglineP = fade(356, 380);

  const livingFidelity = fidelityById('photor-salle-a-manger');
  if (!livingFidelity) {
    throw new Error('Audit de fidélité manquant dans generated/metrics.json : photor-salle-a-manger — relancer npm run sync-metrics');
  }

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.paper }}>
      {/* Trame de papier technique, permanente (présente en frame 0 comme en 419) */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${PALETTE.border} 1px, transparent 1px), linear-gradient(90deg, ${PALETTE.border} 1px, transparent 1px)`,
          backgroundSize: '120px 120px',
          opacity: 0.35,
        }}
      />

      {/* ---------- Phase A : le plan d'exécution (état initial de la boucle) ---------- */}
      <AbsoluteFill style={{ opacity: planOpacity }}>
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
        <AbsoluteFill style={{ opacity: blueprintOpacity }}>
          <BlueprintReveal
            durationInFrames={80}
            transparentBg
            showGrid={false}
            lineColor="#14221C"
            accentColor="#C89B3C"
            segments={VERANDAS_SEGMENTS}
            widthLabel="11,60 m"
            heightLabel="11,60 m"
            dimBox={{ xMin: 724, yMin: 158, xMax: 1198, yMax: 754 }}
            label="PLAN D’EXÉCUTION R+1 · RÉSIDENCE DES VÉRANDAS · 11,60 × 11,60 M"
          />
        </AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            top: 52,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: wordmarkIn * wordmarkOut,
            fontFamily: FONTS.serif,
            fontSize: 30,
            letterSpacing: '0.34em',
            color: PALETTE.ink,
          }}
        >
          ARCHICAM STUDIO
        </div>
      </AbsoluteFill>

      {/* ---------- Phase B : surgissement de la maquette aérienne ---------- */}
      <AbsoluteFill style={{ opacity: aerialOpacity }}>
        <AbsoluteFill style={{ transform: `scale(${aerialScale})` }}>
          <Img
            src={staticFile('verandas/renders/vue-aerienne.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(20,34,28,0.5) 0%, rgba(20,34,28,0.08) 38%, rgba(20,34,28,0.7) 100%)',
            }}
          />
        </AbsoluteFill>
        <FloatingBadge
          label="RÉSIDENTIEL R+1 · DEUX NIVEAUX"
          sublabel={`${fmtDec(METRICS.surfaces.habitableNet)} m² habitables nets`}
          position="bottom-left"
          offsetX={56}
          offsetY={64}
          delayInFrames={100}
          accentColor={PALETTE.gold}
        />
      </AbsoluteFill>

      {/* ---------- Phase C : rendu fidèle + métrés réels ---------- */}
      <AbsoluteFill style={{ opacity: renderOpacity }}>
        <Img
          src={staticFile('verandas/images/photor-salle-a-manger.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(20,34,28,0.45) 0%, rgba(20,34,28,0.0) 42%, rgba(20,34,28,0.82) 100%)',
          }}
        />
        <FloatingBadge
          label={`RENDU FIDÈLE · SCORE ${fmtScore(livingFidelity.score)}`}
          sublabel="Murs et ouvertures verrouillés"
          position="top-left"
          offsetX={56}
          offsetY={52}
          delayInFrames={212}
          accentColor={PALETTE.gold}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 58,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 18,
            opacity: fade(228, 248),
          }}
        >
          {[
            { k: 'HABITABLES NETS', v: `${fmtDec(METRICS.surfaces.habitableNet)} m²` },
            { k: 'FOURCHETTE BÂTI', v: `${fmtMillions(METRICS.estimate.built.low)} – ${fmtMillions(METRICS.estimate.built.high)} M FCFA` },
            { k: 'TARIF MOYEN', v: `${fmtInt(METRICS.estimate.perM2)} FCFA/m²` },
          ].map((chip) => (
            <div
              key={chip.k}
              style={{
                padding: '12px 22px',
                borderRadius: 8,
                backgroundColor: 'rgba(20,34,28,0.72)',
                border: `1px solid rgba(200,155,60,0.5)`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: FONTS.mono, fontSize: 11, letterSpacing: '0.16em', color: 'rgba(245,242,235,0.75)' }}>
                {chip.k}
              </div>
              <div style={{ fontFamily: FONTS.serif, fontSize: 22, fontWeight: 700, color: PALETTE.paper, marginTop: 4 }}>
                {chip.v}
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* ---------- Phase D : signature, puis retour à l'état initial (boucle) ---------- */}
      <AbsoluteFill style={{ opacity: outroOpacity }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateY(${(1 - outroPop) * 26}px)`,
          }}
        >
          <div style={{ fontFamily: FONTS.serif, fontSize: 74, letterSpacing: '0.22em', color: PALETTE.ink }}>
            ARCHICAM STUDIO
          </div>
          <div
            style={{
              width: 220 * underlineP,
              height: 3,
              backgroundColor: PALETTE.gold,
              marginTop: 26,
              borderRadius: 2,
            }}
          />
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 21,
              letterSpacing: '0.3em',
              color: PALETTE.inkMuted,
              marginTop: 30,
              opacity: taglineP,
            }}
          >
            DESSINEZ · CHIFFREZ · IMPRESSIONNEZ
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              letterSpacing: '0.26em',
              color: PALETTE.gold,
              fontWeight: 700,
              marginTop: 20,
              opacity: fade(368, 392),
            }}
          >
            TOUS VOS PROJETS · UN SEUL ATELIER
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
