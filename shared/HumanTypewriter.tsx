import React from 'react';
import { random, useCurrentFrame } from 'remotion';

interface HumanTypewriterProps {
  text: string;
  startFrame?: number;
  seed?: string;
  cursorColor?: string;
}

export const HumanTypewriter: React.FC<HumanTypewriterProps> = ({
  text,
  startFrame = 5,
  seed = 'typing',
  cursorColor = '#C89B3C',
}) => {
  const frame = useCurrentFrame();

  const renderedText = React.useMemo(() => {
    if (frame < startFrame) return '';

    let currentFrameCount = startFrame;
    let charIndex = 0;

    while (charIndex < text.length && currentFrameCount <= frame) {
      const char = text[charIndex];
      const pseudoRand = random(`${seed}-${charIndex}`);
      let charDelay = 1 + Math.floor(pseudoRand * 2);

      if (char === '.' || char === '?' || char === '!') charDelay += 8;
      else if (char === ',' || char === ':' || char === '-') charDelay += 4;
      else if (char === ' ') charDelay += 1;

      currentFrameCount += charDelay;
      charIndex++;
    }

    return text.slice(0, charIndex);
  }, [text, frame, startFrame, seed]);

  const isComplete = renderedText.length >= text.length;
  const showCursor = !isComplete && Math.floor(frame / 8) % 2 === 0;

  return (
    <span>
      {renderedText}
      {showCursor && (
        <span style={{ color: cursorColor, fontWeight: 900, marginLeft: '2px' }}>|</span>
      )}
    </span>
  );
};
