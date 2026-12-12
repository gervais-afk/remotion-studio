import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FloatingBadge } from '../../../../shared';
import { SfxCue } from '../SfxCue';
import { FONTS, PALETTE } from '../theme';
import { FidelityEntry, fidelityById, fmtScore } from '../metrics';

/** Score de fidélité sourcé du manifest.json réel (generated/metrics.json) — jamais inventé. */
const fidelity = (id: string): FidelityEntry => {
  const entry = fidelityById(id);
  if (!entry) {
    throw new Error(`Audit de fidélité manquant dans generated/metrics.json : ${id} — relancer npm run sync-metrics`);
  }
  return entry;
};

export const Scene4Photorealisme: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const diningFidelity = fidelity('photor-salle-a-manger');
  const livingFidelity = fidelity('photor-sejour-veranda');

  // Partie 1 (0 -> 165) : Swipe Avant/Après Salle à manger (Three.js r13 -> photor-salle-a-manger, 0.855)
  // Partie 2 (165 -> 345) : Séjour Véranda Avant/Après + Cuisine (0.756) & Villa F3 Intérieur 3D
  const wipe = interpolate(frame, [24, 125], [8, 92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const toPart2 = interpolate(frame, [156, 178], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const wipe2 = interpolate(frame, [186, 295], [14, 88], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const galleryPop = spring({
    frame: frame - 178,
    fps,
    config: { damping: 24, stiffness: 110 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#101C17', overflow: 'hidden' }}>
      <SfxCue from={24} file="whoosh" volume={0.22} />
      <SfxCue from={162} file="whoosh" volume={0.20} />

      {/* PARTIE 1 : Swipe Géométrie 3D vs Rendu IA Fidèle Salle à Manger */}
      <AbsoluteFill style={{ opacity: 1 - toPart2 }}>
        <Img
          src={staticFile('verandas/renders/r13.jpg')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />

        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${wipe}%)` }}>
          <Img
            src={staticFile('verandas/images/photor-salle-a-manger.png')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>

        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${wipe}%`,
            width: 4,
            backgroundColor: PALETTE.gold,
            boxShadow: '0 0 24px rgba(200,155,60,0.8)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: 120,
            left: 56,
            padding: '10px 18px',
            borderRadius: 8,
            backgroundColor: 'rgba(20,34,28,0.88)',
            border: `1px solid ${PALETTE.border}`,
            fontFamily: FONTS.mono,
            fontSize: 13,
            color: PALETTE.paper,
            fontWeight: 700,
          }}
        >
          AVANT · MAQUETTE THREE.JS EXACTE
        </div>
        <div
          style={{
            position: 'absolute',
            top: 120,
            right: 56,
            padding: '10px 18px',
            borderRadius: 8,
            backgroundColor: 'rgba(20,34,28,0.92)',
            border: `1.5px solid ${PALETTE.gold}`,
            fontFamily: FONTS.mono,
            fontSize: 13,
            color: PALETTE.gold,
            fontWeight: 700,
          }}
        >
          APRÈS · FIDELITY SCORE {fmtScore(diningFidelity.score)}{diningFidelity.verdict === 'faithful' ? ' (CONFORME)' : ''}
        </div>
      </AbsoluteFill>

      {/* PARTIE 2 : Séjour & Véranda (Avant/Après) + Galerie pièces vérifiées */}
      <AbsoluteFill
        style={{
          opacity: toPart2,
          padding: '84px 64px 128px 64px',
          display: 'flex',
          flexDirection: 'row',
          gap: 28,
          alignItems: 'center',
        }}
      >
        {/* Grand comparatif Séjour Véranda */}
        <div
          style={{
            flex: 1.45,
            height: 670,
            borderRadius: 14,
            overflow: 'hidden',
            border: `1.5px solid rgba(200,155,60,0.45)`,
            boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
            position: 'relative',
          }}
        >
          <Img
            src={staticFile('verandas/images/interieur-sejour-reference.jpg')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${wipe2}%)` }}>
            <Img
              src={staticFile('verandas/images/photor-sejour-veranda.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `${wipe2}%`,
              width: 3,
              backgroundColor: PALETTE.gold,
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 18,
              padding: '7px 14px',
              borderRadius: 6,
              backgroundColor: 'rgba(20,34,28,0.9)',
              fontFamily: FONTS.mono,
              fontSize: 12,
              color: PALETTE.gold,
              fontWeight: 700,
            }}
          >
            SÉJOUR &amp; VÉRANDA · FIDELITY SCORE {fmtScore(livingFidelity.score)}
          </div>
        </div>

        {/* Colonne droite : Cuisine Vérandas + Maquette 3D F3 meublée */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            transform: `translateX(${(1 - galleryPop) * 32}px)`,
            opacity: galleryPop,
          }}
        >
          {[
            {
              title: 'Cuisine Vérandas',
              score: `Score ${fmtScore(fidelity('photor-cuisine').score)}`,
              img: 'verandas/images/photor-cuisine.png',
            },
            {
              title: 'Suite parentale R+1',
              score: `Score ${fmtScore(fidelity('photor-suite-parentale').score)}`,
              img: 'verandas/images/photor-suite-parentale.png',
            },
          ].map((card) => (
            <div
              key={card.title}
              style={{
                borderRadius: 12,
                overflow: 'hidden',
                backgroundColor: '#192922',
                border: `1px solid rgba(255,255,255,0.12)`,
              }}
            >
              <Img
                src={staticFile(card.img)}
                style={{ width: '100%', height: 248, objectFit: 'cover' }}
              />
              <div
                style={{
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontFamily: FONTS.serif, fontSize: 19, color: PALETTE.paper, fontWeight: 700 }}>
                  {card.title}
                </span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: PALETTE.gold, fontWeight: 700 }}>
                  {card.score}
                </span>
              </div>
            </div>
          ))}
        </div>
      </AbsoluteFill>

      <FloatingBadge
        label="FIDELITY CHECK · ZÉRO HALLUCINATION"
        sublabel="Murs et ouvertures verrouillés"
        position="top-left"
        offsetX={56}
        offsetY={44}
        delayInFrames={8}
        accentColor={PALETTE.gold}
      />
    </AbsoluteFill>
  );
};
