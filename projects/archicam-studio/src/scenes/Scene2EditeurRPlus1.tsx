import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedCursor, AppWindowFrame, FloatingBadge, ZoomFocusStage } from '../../../../shared';
import { SfxCue } from '../SfxCue';
import { FONTS, PALETTE } from '../theme';
import capturesData from '../generated/captures.json';

/**
 * L5 — Captures vidéo TEMPS RÉEL de l'application (scripts/capture_app_video.py).
 * Le manifeste src/generated/captures.json ne liste les vidéos que si elles ont
 * été générées localement (mp4 gitignés) : sinon repli sur les PNG statiques +
 * curseur guidé — le rendu ne casse jamais, quelle que soit la machine.
 */
interface CapturedClip {
  file: string;
  durationSeconds: number;
  description: string;
}

const capturedClips = (capturesData as { videos: Record<string, CapturedClip | undefined> }).videos;
const wallDrawingClip = capturedClips.editorWallDrawing;
const split3dClip = capturedClips.editorSplit3d;
const hasRealCaptures = Boolean(wallDrawingClip || split3dClip);

export const Scene2EditeurRPlus1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Curseur clique sur "Étage 1" vers frame 95 -> bascule RDC vers Étage 1
  const switchOpacity = interpolate(frame, [95, 112], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Mini carte comparative Villa F3 qui glisse en bas à droite au-dessus du fond
  const pipEnter = spring({
    frame: frame - 115,
    fps,
    config: { damping: 24, stiffness: 110 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0E1915',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <SfxCue from={94} file="tick" volume={0.35} />

      {/* Fond architectural subtil */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 25% 20%, rgba(200,155,60,0.14), transparent 55%), radial-gradient(circle at 80% 80%, rgba(44,66,55,0.45), transparent 60%)',
        }}
      />

      <AppWindowFrame
        url="http://127.0.0.1:8000/editor.html?project=residence-verandas"
        title="ArchiCam Studio · Éditeur 2D + 3D R+1 (Résidence des Vérandas)"
        darkChrome
        width={1720}
        height={880}
        enterDelay={0}
      >
        <ZoomFocusStage
          startFrame={120}
          holdEndFrame={235}
          exitEndFrame={285}
          targetScale={1.34}
          focusX={35}
          focusY={36}
          spotlightDim={0.28}
        >
          <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#0E1915' }}>
            {hasRealCaptures ? (
              <>
                {/* Vraie séquence filmée : tracé de mur à la souris, puis
                    navigation 2D+3D / étage / rotation — la souris réelle est
                    dans la vidéo (plus de curseur synthétique). */}
                {wallDrawingClip && (
                  <Sequence from={0} durationInFrames={168} layout="none">
                    <OffthreadVideo
                      src={staticFile(wallDrawingClip.file)}
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Sequence>
                )}
                {split3dClip && (
                  <Sequence
                    from={wallDrawingClip ? 168 : 0}
                    durationInFrames={wallDrawingClip ? 147 : 315}
                    layout="none"
                  >
                    <OffthreadVideo
                      src={staticFile(split3dClip.file)}
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Sequence>
                )}
              </>
            ) : (
              <>
                <Img
                  src={staticFile('verandas/captures/editor_2d3d_rdc.png')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <Img
                  src={staticFile('verandas/captures/editor_2d3d_etage1.png')}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: switchOpacity,
                  }}
                />

                {/* Curseur guidé jusqu'à l'onglet Étage 1 */}
                <AnimatedCursor
                  fromX={1160}
                  fromY={480}
                  toX={212}
                  toY={64}
                  startFrame={42}
                  durationInFrames={46}
                  clickFrameOffset={50}
                  accentColor={PALETTE.gold}
                  hideAfterDuration={18}
                />
              </>
            )}
          </div>
        </ZoomFocusStage>
      </AppWindowFrame>

      {/* Rappel croisé sur le projet Villa F3 coté à la main */}
      <div
        style={{
          position: 'absolute',
          right: 68,
          bottom: 122,
          width: 290,
          backgroundColor: 'rgba(20, 34, 28, 0.94)',
          border: `1.5px solid ${PALETTE.gold}`,
          borderRadius: 12,
          padding: 12,
          boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
          transform: `translateY(${(1 - pipEnter) * 40}px)`,
          opacity: pipEnter,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 10,
            fontWeight: 700,
            color: PALETTE.gold,
            letterSpacing: '0.14em',
            marginBottom: 8,
          }}
        >
          VILLA F3 · IMPORT CROQUIS 2D
        </div>
        <Img
          src={staticFile('f3-main/02_plan_2d_cote.jpeg')}
          style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 6 }}
        />
        <div
          style={{
            marginTop: 8,
            fontFamily: FONTS.sans,
            fontSize: 12,
            color: PALETTE.paper,
            opacity: 0.9,
          }}
        >
          Détection pièces, cotes 8×9 m et mobilier 3D temps réel.
        </div>
      </div>

      <FloatingBadge
        label="ÉDITEUR MULTI-NIVEAUX R+1"
        sublabel="Plan 2D + Maquette 3D temps réel"
        position="top-left"
        offsetX={56}
        offsetY={44}
        delayInFrames={12}
        accentColor={PALETTE.gold}
      />
    </AbsoluteFill>
  );
};
