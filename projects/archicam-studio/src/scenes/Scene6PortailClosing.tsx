import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedCursor, AppWindowFrame, FloatingBadge } from '../../../../shared';
import { SfxCue } from '../SfxCue';
import { FONTS, PALETTE } from '../theme';
import { METRICS, fmtDec, fmtMillions, fmtScore } from '../metrics';
import capturesData from '../generated/captures.json';

/** L5 — séquence vidéo réelle du visiteur (coupe C / vue éclatée X) si générée
 * localement (mp4 gitignés) ; repli sur la capture PNG sinon. */
interface CapturedClip {
  file: string;
  durationSeconds: number;
  description: string;
}

const viewerClip = (capturesData as { videos: Record<string, CapturedClip | undefined> }).videos.viewerCoupeEclate;

/** Score de fidélité maximal parmi les rendus « faithful » du manifeste réel. */
const bestFidelityScore = Math.max(
  ...METRICS.fidelity.filter((entry) => entry.verdict === 'faithful').map((entry) => entry.score),
);

export const Scene6PortailClosing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 1 (0 -> 178) : Fenêtre visiteur + carte portail privé + curseur qui valide le dossier
  // Phase 2 (178 -> 332) : Outro calme Architectural Luxury ArchiCam Studio
  const toOutro = interpolate(frame, [168, 192], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const approved = frame >= 110;
  const checkSpring = spring({
    frame: frame - 110,
    fps,
    config: { damping: 20, stiffness: 150 },
  });

  const logoSpring = spring({
    frame: frame - 186,
    fps,
    config: { damping: 24, stiffness: 100 },
  });

  const tags = [
    'Croquis & Plan 2D',
    'Éditeur R+1 Temps Réel',
    'Veo 3.1 & Visite 3D',
    'Métré FCFA & Portail Client',
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink, overflow: 'hidden' }}>
      <SfxCue from={110} file="impact" volume={0.28} />

      {/* PHASE 1 : Interface Outils + Portail de validation client */}
      <AbsoluteFill
        style={{
          opacity: 1 - toOutro,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#101D18',
        }}
      >
        <AppWindowFrame
          url="http://127.0.0.1:8000/index.html?project=residence-verandas"
          title="ArchiCam Studio · Portail Client & Livrables"
          darkChrome
          width={1680}
          height={860}
          enterDelay={0}
        >
          <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#101D18' }}>
            {viewerClip ? (
              /* Vraie visite filmée : navigation guidée, coupe, vue éclatée */
              <OffthreadVideo
                src={staticFile(viewerClip.file)}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Img
                src={staticFile('verandas/captures/viewer_tools_open.png')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}

            {/* Carte flottante de validation portail client */}
            <div
              style={{
                position: 'absolute',
                right: 48,
                top: 130,
                width: 430,
                backgroundColor: 'rgba(245, 242, 235, 0.97)',
                color: PALETTE.ink,
                borderRadius: 14,
                padding: '24px 26px',
                border: `2px solid ${approved ? PALETTE.gold : PALETTE.border}`,
                boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
              }}
            >
              <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: PALETTE.gold, fontWeight: 700, letterSpacing: '0.16em' }}>
                PORTAIL CLIENT PRIVÉ · RÉSIDENCE DES VÉRANDAS
              </div>
              <div style={{ fontFamily: FONTS.serif, fontSize: 24, fontWeight: 700, marginTop: 6 }}>
                Dossier APD &amp; Choix finitions
              </div>
              <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8, fontFamily: FONTS.sans, fontSize: 14 }}>
                <div>✓ Plans RDC &amp; Étage R+1 ({fmtDec(METRICS.surfaces.habitableNet)} m²)</div>
                <div>✓ Rendus fidèles vérifiés (score jusqu’à {fmtScore(bestFidelityScore)})</div>
                <div>✓ Estimation FCFA ({fmtMillions(METRICS.estimate.built.low)} M – {fmtMillions(METRICS.estimate.built.high)} M)</div>
              </div>

              <div
                style={{
                  marginTop: 18,
                  padding: '13px 18px',
                  borderRadius: 8,
                  backgroundColor: approved ? '#1E3A2F' : PALETTE.ink,
                  color: approved ? PALETTE.gold : PALETTE.paper,
                  fontFamily: FONTS.sans,
                  fontSize: 15,
                  fontWeight: 700,
                  textAlign: 'center',
                  border: `1.5px solid ${PALETTE.gold}`,
                  transform: approved ? `scale(${1 + (1 - Math.abs(1 - checkSpring)) * 0.03})` : 'scale(1)',
                }}
              >
                {approved ? '✓ Dossier validé & signé par le client' : 'Valider le dossier complet →'}
              </div>
            </div>

            {/* Curseur synthétique masqué lorsque la vraie visite est filmée */}
            {!viewerClip && (
              <AnimatedCursor
                fromX={680}
                fromY={480}
                toX={1420}
                toY={336}
                startFrame={42}
                durationInFrames={54}
                clickFrameOffset={66}
                accentColor={PALETTE.gold}
                hideAfterDuration={18}
              />
            )}
          </div>
        </AppWindowFrame>

        <FloatingBadge
          label="VALIDATION CLIENT EN LIGNE"
          sublabel="Lien privé · Zéro friction"
          position="top-left"
          offsetX={56}
          offsetY={44}
          delayInFrames={6}
          accentColor={PALETTE.gold}
        />
      </AbsoluteFill>

      {/* PHASE 2 : Closing Architectural Luxury */}
      <AbsoluteFill
        style={{
          opacity: toOutro,
          background: `radial-gradient(circle at 50% 42%, #1D3128 0%, ${PALETTE.ink} 75%)`,
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 80px 70px 80px',
        }}
      >
        <div
          style={{
            textAlign: 'center',
            maxWidth: 1100,
            transform: `translateY(${(1 - logoSpring) * 28}px)`,
            opacity: logoSpring,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '8px 20px',
              borderRadius: 999,
              border: `1px solid rgba(200,155,60,0.55)`,
              fontFamily: FONTS.mono,
              fontSize: 13,
              letterSpacing: '0.26em',
              color: PALETTE.gold,
              fontWeight: 700,
              marginBottom: 24,
            }}
          >
            DU CROQUIS PAPIER À LA MAQUETTE CLIENT
          </div>

          <h1
            style={{
              fontFamily: FONTS.serif,
              fontSize: 82,
              letterSpacing: '0.06em',
              color: PALETTE.paper,
              margin: 0,
              fontWeight: 700,
            }}
          >
            ARCHICAM STUDIO
          </h1>

          <div
            style={{
              width: 140,
              height: 3,
              backgroundColor: PALETTE.gold,
              margin: '26px auto',
              borderRadius: 2,
            }}
          />

          <p
            style={{
              fontFamily: FONTS.serif,
              fontSize: 30,
              color: 'rgba(245,242,235,0.9)',
              margin: 0,
              fontStyle: 'italic',
            }}
          >
            Dessinez, chiffrez, impressionnez.
          </p>

          {/* La promesse : tous les projets du cabinet, organisés au même endroit */}
          <div
            style={{
              marginTop: 22,
              fontFamily: FONTS.mono,
              fontSize: 14,
              letterSpacing: '0.3em',
              color: PALETTE.gold,
              fontWeight: 700,
              opacity: interpolate(frame, [216, 240], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            TOUS VOS PROJETS · UN SEUL ATELIER
          </div>

          <div
            style={{
              marginTop: 40,
              display: 'flex',
              justifyContent: 'center',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            {tags.map((tag) => (
              <span
                key={tag}
                style={{
                  padding: '10px 18px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: `1px solid rgba(200,155,60,0.35)`,
                  fontFamily: FONTS.sans,
                  fontSize: 14,
                  fontWeight: 600,
                  color: PALETTE.paper,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
