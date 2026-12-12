import React, {useEffect, useState} from 'react';
import {Audio, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Lang} from '../theme';

const useAvailable = (src: string) => {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(src, {method: 'HEAD'}).then((r) => { if (alive) setAvailable(r.ok); }).catch(() => { if (alive) setAvailable(false); });
    return () => { alive = false; };
  }, [src]);
  return available;
};

const Track: React.FC<{src: string; volume: (frame: number, duration: number) => number}> = ({src, volume}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const available = useAvailable(src);
  return available ? <Audio src={src} volume={volume(frame, durationInFrames)} /> : null;
};

/** Optional audio files are probed with HEAD; missing tracks never break a render. */
export const AudioTrack: React.FC<{lang: Lang}> = ({lang}) => {
  const fade = (frame: number, duration: number, level: number) =>
    level * interpolate(frame, [0, 45, duration - 45, duration], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <>
    <Track src="/audio/music.mp3" volume={(f, d) => fade(f, d, 0.18)} />
    <Track src={`/audio/voice-${lang}.mp3`} volume={(f, d) => fade(f, d, 1)} />
  </>;
};
