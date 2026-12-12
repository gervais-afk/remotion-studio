import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  continueRender,
  delayRender,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {COLORS, FONT_STACK} from '../theme';

export type FlowScene = 'A' | 'B' | 'C' | 'D' | 'E';

type Props = {
  /** Slot Google Flow : A → public/flow/sceneA.mp4 … E → sceneE.mp4 */
  scene: FlowScene;
  /** Texte indicatif affiché dans le repli (ex. « Accroche : forage »). */
  hint?: string;
  style?: React.CSSProperties;
};

const probeCache = new Map<string, Promise<boolean>>();

/**
 * Vérifie l'existence réelle du MP4. (Les serveurs de dev renvoient souvent
 * index.html avec un code 200 pour un fichier manquant : on exclut text/html.)
 */
const probe = (url: string): Promise<boolean> => {
  let p = probeCache.get(url);
  if (!p) {
    p = fetch(url, {method: 'HEAD'})
      .then((r) => {
        const type = r.headers.get('content-type') ?? '';
        return r.ok && !type.includes('text/html');
      })
      .catch(() => false);
    probeCache.set(url, p);
  }
  return p;
};

/**
 * Emplacement pour un clip Google Flow.
 * - Si `public/flow/scene{X}.mp4` existe → lecture via <OffthreadVideo />.
 * - Sinon, si `public/flow/scene{X}.jpeg` existe → image clé animée (Ken Burns).
 * - Sinon → carte animée élégante indiquant le slot (le projet s'affiche sans erreur).
 * Le composant remplit son parent (position absolute, inset 0).
 */
export const FlowVideoSlot: React.FC<Props> = ({scene, hint, style}) => {
  const file = `flow/scene${scene}.mp4`;
  const imgFile = `flow/scene${scene}.jpeg`;
  const src = staticFile(file);
  const imgSrc = staticFile(imgFile);
  const [status, setStatus] = useState<'checking' | 'video' | 'image' | 'missing'>('checking');
  const [handle] = useState(() =>
    delayRender(`Sonde Flow ${scene}`, {timeoutInMilliseconds: 15000}),
  );
  const released = useRef(false);
  const release = useCallback(() => {
    if (!released.current) {
      released.current = true;
      continueRender(handle);
    }
  }, [handle]);

  useEffect(() => {
    let alive = true;
    probe(src).then(async (hasVideo) => {
      if (!alive) return;
      if (hasVideo) {
        setStatus('video');
        release();
        return;
      }
      const hasImage = await probe(imgSrc);
      if (!alive) return;
      setStatus(hasImage ? 'image' : 'missing');
      release();
    });
    return () => {
      alive = false;
      release();
    };
  }, [src, imgSrc, release]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: COLORS.ink,
        ...style,
      }}
    >
      {status === 'video' ? (
        <OffthreadVideo
          src={src}
          muted
          onError={() => setStatus('image')}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      ) : status === 'image' ? (
        <KenBurnsStill src={imgSrc} />
      ) : (
        <Fallback scene={scene} hint={hint} file={file} />
      )}
    </div>
  );
};

const KenBurnsStill: React.FC<{src: string}> = ({src}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.09], {
    extrapolateRight: 'clamp',
  });
  const panX = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, -1.5], {
    extrapolateRight: 'clamp',
  });
  return (
    <Img
      src={src}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transform: `scale(${scale}) translateX(${panX}%)`,
      }}
    />
  );
};

const Fallback: React.FC<{scene: FlowScene; hint?: string; file: string}> = ({
  scene,
  hint,
  file,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sheen = interpolate(frame % 120, [0, 120], [-60, 160]);
  const pulse = 1 + Math.sin(t * 3) * 0.06;
  const ring = (frame % 60) / 60;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        fontFamily: FONT_STACK,
        color: COLORS.white,
        background: `linear-gradient(${120 + Math.sin(t) * 20}deg, ${COLORS.navy}, ${COLORS.blue} 55%, ${COLORS.green})`,
      }}
    >
      {/* grille animée */}
      <div
        style={{
          position: 'absolute',
          inset: -40,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          transform: `translate(${(frame * 0.6) % 44}px, ${(frame * 0.3) % 44}px)`,
        }}
      />
      {/* reflet lumineux */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${sheen}%`,
          width: '24%',
          background:
            'linear-gradient(100deg, transparent, rgba(255,255,255,.22), transparent)',
          transform: 'skewX(-18deg)',
        }}
      />
      {/* centre : play pulsant */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4%',
          padding: '6%',
          textAlign: 'center',
        }}
      >
        <div style={{position: 'relative', width: '22%', aspectRatio: '1', minWidth: 54, maxWidth: 110}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: `3px solid ${COLORS.gold}`,
              transform: `scale(${1 + ring * 0.9})`,
              opacity: 1 - ring,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: COLORS.gold,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${pulse})`,
              boxShadow: '0 10px 30px rgba(0,0,0,.4)',
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                marginLeft: '12%',
                borderTop: '0.7em solid transparent',
                borderBottom: '0.7em solid transparent',
                borderLeft: `1.1em solid ${COLORS.ink}`,
                fontSize: 'clamp(14px, 3.2cqw, 30px)',
              }}
            />
          </div>
        </div>
        <div style={{fontWeight: 900, letterSpacing: 4, fontSize: 'clamp(13px, 2.4vmin, 30px)', color: COLORS.gold}}>
          GOOGLE FLOW · SCÈNE {scene}
        </div>
        {hint ? (
          <div style={{fontWeight: 600, fontSize: 'clamp(12px, 2vmin, 26px)', opacity: 0.95}}>{hint}</div>
        ) : null}
        <div
          style={{
            fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
            fontSize: 'clamp(11px, 1.7vmin, 22px)',
            background: 'rgba(0,0,0,.45)',
            padding: '4px 12px',
            borderRadius: 8,
            opacity: 0.9,
          }}
        >
          public/{file}
        </div>
      </div>
    </div>
  );
};
