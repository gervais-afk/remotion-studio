import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource-variable/outfit';
import {Photo} from '../components/Common';
import {FlowNetwork} from '../components/FlowNetwork';
import {FlowVideoSlot} from '../components/FlowVideoSlot';
import {subtitles, type SixShots, type WhatsAppTrack} from '../data/subtitles';
import {clamp, useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, sec, tr, type Lang} from '../theme';

const {gold, white} = COLORS;
const DISSOLVE = 12;
const themes = {
  eauSante: {fr: 'Eau & santé', en: 'Water & health', base: '#04294A', accent: '#65DBF8',
    icon: 'M32 5 C27 14 12 29 12 40 A20 20 0 0 0 52 40 C52 29 37 14 32 5Z M32 29V47 M23 38H41'},
  numBagyeli: {fr: 'Services numériques', en: 'Digital services', base: '#092359', accent: '#92CCFF',
    icon: 'M21 5H43Q48 5 48 10V54Q48 59 43 59H21Q16 59 16 54V10Q16 5 21 5Z M28 11H36 M24 32L30 38L41 25 M30 52H34'},
  emploiLittoral: {fr: 'Emploi & littoral', en: 'Jobs & coastline', base: '#063B31', accent: '#8BEEBA',
    icon: 'M31 57V36C31 15 43 10 58 9C58 29 48 36 31 36Z M31 48C31 32 21 26 6 26C6 42 15 48 31 48Z M31 36L45 22'},
  proximite: {fr: 'Proximité', en: 'Local government', base: '#102948', accent: '#FFAF8A',
    icon: 'M5 23L32 6L59 23Z M13 30V48 M26 30V48 M38 30V48 M51 30V48 M8 50H56 M4 58H60'},
  conclusion: {fr: 'Ensemble, on avance', en: 'Together we move forward', base: '#0A1B2E', accent: '#E6C27A',
    icon: 'M32 6L39 24L59 26L44 39L48 59L32 49L16 59L20 39L5 26L25 24Z'},
};

/** La signature et le filet en forme de vague restent en place entre les plans. */
const Masthead: React.FC = () => (
  <div style={{position: 'absolute', top: 100, left: 70, right: 70, display: 'flex', alignItems: 'center', gap: 16}}>
    <svg viewBox="0 0 48 60" width={44} height={55} fill={gold}>
      <path fillRule="evenodd" d="M24 59C17 50 2 35 2 22A22 22 0 0 1 46 22C46 35 31 50 24 59Z M24 9L28 18L38 19L30 26L32 36L24 30L16 36L18 26L10 19L20 18Z" />
    </svg>
    <div style={{fontSize: 45, fontWeight: 850, letterSpacing: 4}}>LOKOUNDJÉ</div>
    <div style={{marginLeft: 'auto', fontSize: 54, fontWeight: 900, color: gold, letterSpacing: -2}}>S.O.S</div>
    <div style={{fontSize: 35, fontWeight: 650}}>2027–2032</div>
  </div>
);

const Shoreline: React.FC<{track: WhatsAppTrack; lang: Lang}> = ({track, lang}) => {
  const frame = useCurrentFrame();
  const theme = themes[track];
  const drift = 18 * Math.sin(frame / 54);
  return (
    <>
      <svg width={1080} height={212} style={{position: 'absolute', top: 850}}>
        <path d={`M-10 92 Q270 ${232 - drift} 640 91 T1100 51 V220 H-10Z`} fill={theme.accent} />
        <path d={`M-10 120 C350 ${260 + drift} 690 ${-20 - drift} 1100 88 V220 H-10Z`} fill={theme.base} stroke={gold} strokeWidth={13} />
      </svg>
      <div style={{position: 'absolute', top: 855, right: 72, width: 146, height: 146, borderRadius: '50%',
        background: gold, border: `10px solid ${theme.base}`, display: 'grid', placeItems: 'center',
        boxSizing: 'border-box', transform: `translateY(${drift * 0.32}px)`}}>
        <svg width={80} height={80} viewBox="0 0 64 64">
          <path d={theme.icon} stroke={theme.base} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </div>
      <div style={{position: 'absolute', top: 1040, left: 72, fontSize: 35, fontWeight: 750, letterSpacing: 6,
        textTransform: 'uppercase', color: theme.accent}}>
        {theme[lang]}
      </div>
      <svg width={1080} height={340} style={{position: 'absolute', bottom: 0}}>
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M-20 ${110 + i * 29} C360 ${400 + drift} 700 ${20 + i * 42} 1100 ${100 + i * 24}`}
            stroke={theme.accent} strokeOpacity={0.19} strokeWidth={2.5} fill="none" />
        ))}
      </svg>
    </>
  );
};

type Shot = {visual: React.ReactNode; title: string; detail: string};

const ShotContent: React.FC<Shot & {first: boolean; last: boolean; dur: number}> = ({
  visual, title, detail, first, last, dur,
}) => {
  const frame = useCurrentFrame();
  const enter = first ? 1 : interpolate(frame, [0, DISSOLVE], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const exit = last ? 0 : interpolate(frame, [dur - 8, dur], [0, 1], clamp);
  const lift = useSpringIn(3);
  const titleSize = title.length <= 7 ? 174 : title.length <= 11 ? 144 : 116;
  const detailSize = detail.length <= 13 ? 110 : detail.length <= 17 ? 96 : 82;
  const numeric = /^\d/.test(title);
  return (
    <>
      <div style={{position: 'absolute', top: 210, width: 1080, height: 840, overflow: 'hidden', opacity: enter}}>
        {visual}
      </div>
      <div style={{position: 'absolute', left: 68, top: 1100, height: 316, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', whiteSpace: 'nowrap', gap: 12, lineHeight: 1.03,
        opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 60 - 30 * exit}px)`}}>
        <div style={{fontSize: titleSize, fontWeight: 850, letterSpacing: '-0.025em', color: numeric ? gold : white}}>{title}</div>
        <div style={{fontSize: detailSize, fontWeight: 760, letterSpacing: '-0.018em', color: numeric ? white : gold,
          transform: `translateX(${(1 - lift) * (first ? 18 : 48)}px)`}}>{detail}</div>
      </div>
    </>
  );
};

export const WhatsAppScenes: React.FC<{lang: Lang; track: WhatsAppTrack; shots: SixShots<Shot>}> = ({lang, track, shots}) => (
  <AbsoluteFill style={{background: themes[track].base, color: white, fontFamily: `"Outfit Variable", ${FONT_STACK}`}}>
    <Masthead />
    {shots.map((shot, i) => {
      const {start, end} = subtitles[lang][track][i];
      const dur = sec(end) - sec(start);
      const last = i === shots.length - 1;
      return (
        <Sequence key={start} name={shot.title} from={sec(start)} durationInFrames={dur + (last ? 0 : DISSOLVE)}>
          <ShotContent {...shot} first={i === 0} last={last} dur={dur} />
        </Sequence>
      );
    })}
    <Shoreline track={track} lang={lang} />
  </AbsoluteFill>
);

export const Still: React.FC<Omit<React.ComponentProps<typeof Photo>, 'dur'>> = (props) => {
  const {durationInFrames} = useVideoConfig();
  return <Photo dur={durationInFrames} from={1.01} to={1.13} {...props} />;
};

/**
 * Cadrage fixe sur les deux adultes de Bipaga 1. Le recadrage asset
 * (x105–380, y0–170 + bords miroir) exclut l'enfant : aucun pixel sous y170.
 */
export const BipagaPortrait: React.FC = () => (
  <Still src={ASSETS.bagyeliPortrait} label="Bipaga 1" position="left center" origin="49.8% 100%" from={1} to={1.06} />
);

export const VillageNetwork: React.FC = () => (
  <AbsoluteFill style={{background: COLORS.navy}}>
    <Still src={ASSETS.mairie} label="Fifinda" />
    <AbsoluteFill style={{background: 'rgba(1,22,58,.84)'}} />
    {/* Amorcer le tracé pour voir les 36 points avant le changement de plan. */}
    <Sequence from={-45}>
      <FlowNetwork width={1080} height={730} />
    </Sequence>
  </AbsoluteFill>
);

export const Gathering: React.FC<{lang: Lang}> = ({lang}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [sec(1.3), sec(1.8)], [0, 1], clamp);
  return (
    <>
      <Still src={ASSETS.echarpes} label={tr(lang, 'Écharpes RDPC', 'CPDM sashes')} />
      <FlowVideoSlot scene="E" style={{opacity}} />
    </>
  );
};
