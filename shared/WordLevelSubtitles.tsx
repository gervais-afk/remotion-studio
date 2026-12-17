import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export interface WordToken {
  word: string;
  startMs?: number;
  endMs?: number;
  startFrame?: number;
  endFrame?: number;
}

export interface WordLevelSubtitlesProps {
  words?: WordToken[];
  rawText?: string;
  totalDurationInFrames: number;
  startFrameOffset?: number;
  badgeLabel?: string;
  accentColor?: string;
  badgeColor?: string;
  variant?: 'boxed' | 'bare';
  fontSize?: number;
}

export const WordLevelSubtitles: React.FC<WordLevelSubtitlesProps> = ({
  words,
  rawText,
  totalDurationInFrames,
  startFrameOffset = 10,
  badgeLabel,
  accentColor = '#C89B3C',
  badgeColor = '#E6C27A',
  variant = 'boxed',
  fontSize = 22,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wordTokens: WordToken[] = React.useMemo(() => {
    if (words && words.length > 0) {
      return words.map((w) => {
        const sFrame = w.startFrame !== undefined ? w.startFrame : Math.round(((w.startMs || 0) / 1000) * fps);
        const eFrame = w.endFrame !== undefined ? w.endFrame : Math.round(((w.endMs || 0) / 1000) * fps);
        return { ...w, startFrame: sFrame, endFrame: Math.max(sFrame + 2, eFrame) };
      });
    }
    if (!rawText) return [];
    const rawList = rawText.split(/\s+/).filter(Boolean);
    const activeFrames = Math.max(1, totalDurationInFrames - startFrameOffset - 15);
    const framesPerWord = Math.max(1, activeFrames / rawList.length);
    return rawList.map((word, idx) => {
      const s = Math.round(startFrameOffset + idx * framesPerWord);
      return { word, startFrame: s, endFrame: Math.round(s + framesPerWord) };
    });
  }, [words, rawText, totalDurationInFrames, startFrameOffset, fps]);

  const containerOpacity = interpolate(
    frame,
    [0, 12, Math.max(13, totalDurationInFrames - 12), Math.max(14, totalDurationInFrames)],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const translateY = interpolate(frame, [0, 12], [20, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: variant === 'bare' ? 'relative' : 'absolute',
        bottom: variant === 'bare' ? undefined : 32,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: variant === 'bare' ? 1 : containerOpacity,
        transform: variant === 'bare' ? undefined : `translateY(${translateY}px)`,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: variant === 'bare' ? 'transparent' : 'rgba(18, 27, 23, 0.88)',
          backdropFilter: 'blur(16px)',
          border: variant === 'bare' ? 'none' : `1px solid ${accentColor}44`,
          borderRadius: 18,
          padding: variant === 'bare' ? 0 : '10px 24px 12px 24px',
          maxWidth: variant === 'bare' ? '100%' : '82%',
          boxShadow: variant === 'bare' ? 'none' : '0 10px 30px rgba(0, 0, 0, 0.45)',
        }}
      >
        {badgeLabel && (
          <div style={{ fontSize: 11, fontWeight: 700, color: badgeColor, letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 4 }}>
            {badgeLabel}
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '5px 8px', lineHeight: 1.4 }}>
          {wordTokens.map((token, idx) => {
            const sFrame = token.startFrame ?? 0;
            const eFrame = token.endFrame ?? sFrame + 4;
            const isCurrentlySpoken = frame >= sFrame && frame <= eFrame;
            const hasBeenSpoken = frame > eFrame;

            return (
              <span
                key={idx}
                style={{
                  fontSize,
                  fontWeight: isCurrentlySpoken ? 700 : 500,
                  color: isCurrentlySpoken ? badgeColor : hasBeenSpoken ? '#FFFFFF' : 'rgba(255, 255, 255, 0.48)',
                  backgroundColor: isCurrentlySpoken ? `${accentColor}2A` : 'transparent',
                  padding: isCurrentlySpoken ? '1px 6px' : '1px 0',
                  borderRadius: 6,
                  display: 'inline-block',
                }}
              >
                {token.word}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
