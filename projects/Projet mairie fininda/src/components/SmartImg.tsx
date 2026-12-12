import React, {useCallback, useEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {COLORS, FONT_STACK} from '../theme';

type Props = {
  src: string;
  /** Description humaine du visuel (utilisée dans le repli si le fichier manque). */
  label?: string;
  fit?: 'cover' | 'contain';
  position?: string;
  style?: React.CSSProperties;
};

/**
 * <img> robuste pour Remotion :
 *  - attend le chargement avant de rendre la frame (delayRender),
 *  - ne plante jamais si le fichier est absent : affiche un repli élégant.
 */
export const SmartImg: React.FC<Props> = ({
  src,
  label = 'visuel',
  fit = 'cover',
  position = 'center',
  style,
}) => {
  const [failed, setFailed] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Chargement ${label}`, {timeoutInMilliseconds: 20000}),
  );
  const released = useRef(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const release = useCallback(() => {
    if (!released.current) {
      released.current = true;
      continueRender(handle);
    }
  }, [handle]);

  useEffect(() => {
    if (imgRef.current?.complete) release();
    return release;
  }, [release]);

  if (failed) {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(135deg, ${COLORS.navy}, ${COLORS.blue} 60%, ${COLORS.green})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 10,
          color: 'rgba(255,255,255,0.75)',
          fontFamily: FONT_STACK,
          textAlign: 'center',
          padding: 24,
          ...style,
        }}
      >
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 3}}>VISUEL</div>
        <div style={{fontSize: 22}}>{label}</div>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={label}
      onLoad={release}
      onError={() => {
        setFailed(true);
        release();
      }}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: fit,
        objectPosition: position,
        ...style,
      }}
    />
  );
};
