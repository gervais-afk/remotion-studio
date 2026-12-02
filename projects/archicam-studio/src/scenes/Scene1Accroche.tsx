import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlueprintReveal, CameraShake, FloatingBadge } from '../../../../shared';
import { SfxCue } from '../SfxCue';
import { F3_SKETCH_SEGMENTS, FONTS, PALETTE, VERANDAS_SEGMENTS } from '../theme';

export const Scene1Accroche: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase A (0 -> 150) : Croquis stylo F3 -> Plan 2D coté -> élévation 3D meublée F3
  // Phase B (150 -> 305) : Plan Vérandas 11,60x11,60m -> surgissement vue aérienne 3D
  const isPhaseB = frame >= 150;

  const f3PlanWipe = interpolate(frame, [62, 102], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const f3ToVerandas = interpolate(frame, [145, 166], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const verandas3dReveal = interpolate(frame, [215, 255], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const aerialScale = interpolate(frame, [215, 305], [1.08, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const titleSpring = spring({
    frame: frame - 18,
    fps,
    config: { damping: 24, stiffness: 120 },
  });

  return (
    <CameraShake triggerFrames={[218]} intensity={4} durationInFrames={12}>
      <AbsoluteFill style={{ backgroundColor: PALETTE.paper, overflow: 'hidden' }}>
        <SfxCue from={216} file="impact" volume={0.28} />

        {/* PHASE A : Villa Individuelle F3 (croquis à la main -> plan 2D coté) */}
        <AbsoluteFill style={{ opacity: 1 - f3ToVerandas }}>
          {/* Fond discret architectural */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(200,155,60,0.08), transparent 55%)',
            }}
          />

          {/* Carte centrée du croquis tracé à la main */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Img
              src={staticFile('f3-main/01_croquis_main.png')}
              style={{
                height: 760,
                width: 'auto',
                objectFit: 'contain',
                borderRadius: 8,
                boxShadow: '0 24px 60px rgba(20,34,28,0.16)',
                border: `2px solid ${PALETTE.border}`,
              }}
            />
          </div>

          {/* Rideau horizontal vers le plan 2D vectoriel coté */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              clipPath: `inset(0 ${100 - f3PlanWipe}% 0 0)`,
            }}
          >
            <Img
              src={staticFile('f3-main/02_plan_2d_cote.jpeg')}
              style={{
                height: 780,
                width: 'auto',
                objectFit: 'contain',
                borderRadius: 8,
                boxShadow: '0 24px 60px rgba(20,34,28,0.18)',
                border: `2px solid ${PALETTE.gold}`,
              }}
            />
          </div>

          {/* Surimpression BlueprintReveal sur les murs exacts du croquis F3 */}
          <BlueprintReveal
            durationInFrames={54}
            transparentBg
            showGrid={false}
            lineColor="#14221C"
            accentColor="#C89B3C"
            segments={F3_SKETCH_SEGMENTS}
            widthLabel="8,00 m"
            heightLabel="9,00 m"
            dimBox={{ xMin: 686, yMin: 206, xMax: 1234, yMax: 856 }}
            label="CROQUIS MANUEL F3 · CALIBRÉ 8,00 × 9,00 M (72 M²)"
          />
        </AbsoluteFill>

        {/* PHASE B : Résidence des Vérandas (plan RDC -> élévation 3D directe) */}
        <AbsoluteFill style={{ opacity: f3ToVerandas }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 1 - verandas3dReveal * 0.75,
            }}
          >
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

          {frame >= 145 && (
            <div style={{ position: 'absolute', inset: 0, opacity: 1 - verandas3dReveal }}>
              <BlueprintReveal
                durationInFrames={64}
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
            </div>
          )}

          {/* Surgissement plein cadre de la maquette 3D */}
          <AbsoluteFill
            style={{
              opacity: verandas3dReveal,
              transform: `scale(${aerialScale})`,
            }}
          >
            <Img
              src={staticFile('verandas/renders/vue-aerienne.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(20,34,28,0.52) 0%, rgba(20,34,28,0.06) 35%, rgba(20,34,28,0.72) 100%)',
              }}
            />
          </AbsoluteFill>
        </AbsoluteFill>

        {/* Cartouche d'accroche sobre en haut à gauche */}
        <div
          style={{
            position: 'absolute',
            top: 44,
            left: 52,
            maxWidth: 460,
            padding: '16px 22px',
            borderRadius: 12,
            backgroundColor: 'rgba(20, 34, 28, 0.90)',
            border: `1px solid rgba(200, 155, 60, 0.45)`,
            backdropFilter: 'blur(8px)',
            transform: `translateY(${(1 - titleSpring) * 18}px)`,
            opacity: titleSpring,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              letterSpacing: '0.2em',
              color: PALETTE.gold,
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            ARCHICAM STUDIO · SCÉNARIO MIXTE
          </div>
          <div
            style={{
              fontFamily: FONTS.serif,
              fontSize: 24,
              lineHeight: 1.25,
              color: PALETTE.paper,
              fontWeight: 700,
            }}
          >
            {isPhaseB
              ? 'Plan R+1 · Élévation 3D immédiate'
              : 'D’un simple croquis au plan coté 1/50'}
          </div>
        </div>

        <FloatingBadge
          label={isPhaseB ? 'RÉSIDENCE DES VÉRANDAS · 218,3 M²' : 'VILLA INDIVIDUELLE F3 · 72 M²'}
          sublabel={isPhaseB ? 'Modèle R+1 · 22 murs calibrés' : 'Croquis stylo bleu → plan coté'}
          position="top-right"
          offsetX={52}
          offsetY={44}
          delayInFrames={14}
          accentColor={PALETTE.gold}
        />
      </AbsoluteFill>
    </CameraShake>
  );
};
