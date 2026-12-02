import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AppWindowFrame, FloatingBadge } from '../../../../shared';
import { SfxCue } from '../SfxCue';
import { FONTS, PALETTE } from '../theme';

export const Scene3VisiteAndVeo: React.FC = () => {
  const frame = useCurrentFrame();

  const beatBStart = 122;
  const beatCStart = 246;

  const beatCOpacity = interpolate(frame, [beatCStart - 10, beatCStart + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Simulation course solaire Jour -> Soir sur Résidence des Vérandas (frames 255 -> 390)
  const duskMix = interpolate(frame, [265, 365], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const solarHour = Math.round(
    interpolate(frame, [265, 365], [9, 19], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  let activeBadge = 'VEO 3.1 FAST · CROQUIS STYLO → 3D MEUBLÉE';
  let activeSub = 'Villa F3 (72 m²) · Géométrie préservée';
  if (frame >= beatBStart && frame < beatCStart) {
    activeBadge = 'VEO 3.1 FAST · SURVOL FAÇADE VILLA F3';
    activeSub = 'Lumière dorée & végétation animée';
  } else if (frame >= beatCStart) {
    activeBadge = 'VISITE 3D & COURSE SOLAIRE';
    activeSub = 'Résidence des Vérandas · Parcours guidé R+1';
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E1915', overflow: 'hidden' }}>
      <SfxCue from={beatBStart} file="whoosh" volume={0.22} />
      <SfxCue from={beatCStart} file="whoosh" volume={0.22} />

      {/* BEAT A (0 -> 130) : Clip Veo 1 — Croquis à la main -> Maquette 3D F3 */}
      {frame < beatBStart + 16 && (
        <Sequence from={0} durationInFrames={beatBStart + 16} layout="none">
          <AbsoluteFill
            style={{
              opacity: interpolate(frame, [beatBStart - 8, beatBStart + 12], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            <OffthreadVideo
              src={staticFile('f3-main/veo_f3_croquis_vers_3d.mp4')}
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* BEAT B (122 -> 258) : Clip Veo 2 — Façade F3 vivante */}
      {frame >= beatBStart - 4 && frame < beatCStart + 16 && (
        <Sequence from={beatBStart} durationInFrames={beatCStart - beatBStart + 16} layout="none">
          <AbsoluteFill
            style={{
              opacity: interpolate(frame, [beatBStart, beatBStart + 12, beatCStart - 8, beatCStart + 12], [0, 1, 1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            <OffthreadVideo
              src={staticFile('f3-main/veo_f3_facade_vivante.mp4')}
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* BEAT C (246 -> 405) : Parcours réel Three.js Vérandas + Transition Solaire Jour->Soir */}
      {frame >= beatCStart - 10 && (
        <AbsoluteFill
          style={{
            opacity: beatCOpacity,
            padding: '84px 56px 124px 56px',
            display: 'flex',
            flexDirection: 'row',
            gap: 26,
            alignItems: 'center',
          }}
        >
          {/* Vidéo parcours réel Three.js */}
          <div style={{ flex: 1.35, height: '100%', display: 'flex', alignItems: 'center' }}>
            <AppWindowFrame
              url="http://127.0.0.1:8000/index.html?project=residence-verandas"
              title="Visite 3D interactive · Résidence des Vérandas"
              darkChrome
              width={980}
              height={680}
              enterDelay={0}
            >
              <Sequence from={beatCStart - 10} layout="none">
                <OffthreadVideo
                  src={staticFile('verandas/videos/visite-cinematique-20261122T121841818Z.mp4')}
                  muted
                  startFrom={115}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Sequence>
            </AppWindowFrame>
          </div>

          {/* Transition Soleil Matin -> Soir */}
          <div
            style={{
              flex: 1,
              height: 680,
              borderRadius: 14,
              overflow: 'hidden',
              position: 'relative',
              border: `1.5px solid rgba(200,155,60,0.45)`,
              boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
            }}
          >
            <Img
              src={staticFile('verandas/renders/vue-aerienne.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <Img
              src={staticFile('verandas/renders/soir-aerien.jpg')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: duskMix,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 18,
                right: 18,
                padding: '8px 14px',
                borderRadius: 8,
                backgroundColor: 'rgba(20, 34, 28, 0.90)',
                border: `1px solid ${PALETTE.gold}`,
                fontFamily: FONTS.mono,
                fontSize: 13,
                color: PALETTE.gold,
                fontWeight: 700,
              }}
            >
              COURSE SOLAIRE · {String(solarHour).padStart(2, '0')}H00
            </div>
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '18px 20px',
                background: 'linear-gradient(180deg, transparent, rgba(14,25,21,0.92))',
              }}
            >
              <div style={{ fontFamily: FONTS.serif, fontSize: 22, color: PALETTE.paper, fontWeight: 700 }}>
                Éclairage architectural &amp; ombres
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 13, color: 'rgba(245,242,235,0.82)', marginTop: 4 }}>
                Simulation du rayonnement selon l’orientation et l’heure du jour.
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      <FloatingBadge
        label={activeBadge}
        sublabel={activeSub}
        position="top-left"
        offsetX={52}
        offsetY={42}
        delayInFrames={4}
        accentColor={PALETTE.gold}
      />
    </AbsoluteFill>
  );
};
