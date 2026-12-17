import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {clamp, fmtInt, useSpringIn} from '../lib/anim';
import type {Speaker} from '../data/subtitles';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, tr, type Lang} from '../theme';
import {Backdrop, Chip, Counter, Photo, PillarBadge, Vignette} from './Common';
import {FlowVideoSlot, type FlowScene} from './FlowVideoSlot';
import {SmartImg} from './SmartImg';

/* ------------------------------------------------------------------ */
/* Sous-plan rythmé : entrée 12 frames (fondu ou glissement) +        */
/* recouvrement de 12 frames sur le plan suivant.                      */
/* ------------------------------------------------------------------ */

export type ShotMode = 'fade' | 'slideL' | 'slideR';

const ShotBody: React.FC<{mode: ShotMode; first: boolean; children: React.ReactNode}> = ({
  mode,
  first,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = first
    ? 1
    : interpolate(frame, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const style: React.CSSProperties =
    mode === 'fade'
      ? {opacity: p, transform: `scale(${(1.05 - 0.05 * p).toFixed(4)})`}
      : {transform: `translateX(${((1 - p) * (mode === 'slideR' ? 100 : -100)).toFixed(2)}%)`};
  return <AbsoluteFill style={{...style, overflow: 'hidden'}}>{children}</AbsoluteFill>;
};

/**
 * Un sous-plan plein écran. `from` = entrée (locale à la séquence),
 * `to` = entrée du plan suivant (ou fin de séquence) : le plan reste
 * visible 12 frames de plus pour permettre le recouvrement.
 */
export const Shot: React.FC<{
  from: number;
  to: number;
  mode?: ShotMode;
  name?: string;
  /** Locuteur actif : badge discret en haut au centre pendant les dialogues. */
  speaker?: Speaker;
  /** Libellé override (ex. « Jeune pêcheur »). */
  speakerLabel?: string;
  children: React.ReactNode;
}> = ({from, to, mode = 'fade', name, speaker, speakerLabel, children}) => (
  <Sequence from={from} durationInFrames={Math.max(2, to - from + 12)} name={name}>
    <ShotBody mode={mode} first={from === 0}>
      {children}
    </ShotBody>
    {speaker && speaker !== 'narrator' && (
      <SpeakerBadge speaker={speaker} label={speakerLabel} />
    )}
  </Sequence>
);

/* ------------------------------------------------------------------ */
/* Texte de plan : bloc calé hors sous-titres (bas ≥ 165 px)           */
/* ------------------------------------------------------------------ */

const ShotText: React.FC<{
  kicker?: string;
  title: React.ReactNode;
  sub?: string;
  stat?: React.ReactNode;
  chips?: string[];
  lang: Lang;
  pos?: 'bl' | 'tl';
  width?: number;
  titleSize?: number;
  accent?: string;
  before?: React.ReactNode;
}> = ({kicker, title, sub, stat, chips, pos = 'bl', width = 1040, titleSize = 86, accent = COLORS.gold, before}) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [4, 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        ...(pos === 'bl' ? {bottom: 215} : {top: 74}),
        width,
        fontFamily: FONT_STACK,
        opacity: inP,
        transform: `translateY(${(1 - inP) * 36}px)`,
        pointerEvents: 'none',
      }}
    >
      {before}
      {kicker ? (
        <div
          style={{
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 6,
            color: accent,
            textShadow: '0 3px 12px rgba(0,0,0,.8)',
            marginBottom: 12,
          }}
        >
          {kicker}
        </div>
      ) : null}
      {stat ? (
        <div
          style={{
            marginBottom: 8,
            fontSize: 132,
            fontWeight: 900,
            lineHeight: 1,
            color: COLORS.gold,
            fontVariantNumeric: 'tabular-nums',
            textShadow: '0 8px 26px rgba(0,0,0,.55)',
          }}
        >
          {stat}
        </div>
      ) : null}
      <div style={{fontSize: titleSize, fontWeight: 900, lineHeight: 1.03, color: COLORS.white, letterSpacing: -1, textShadow: '0 8px 30px rgba(0,0,0,.75)'}}>
        {title}
      </div>
      {sub ? (
        <div style={{fontSize: 33, fontWeight: 700, color: 'rgba(255,255,255,.94)', marginTop: 14, textShadow: '0 4px 16px rgba(0,0,0,.8)', lineHeight: 1.25}}>
          {sub}
        </div>
      ) : null}
      {chips && chips.length ? (
        <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18}}>
          {chips.map((c, i) => (
            <Chip key={c} delay={14 + i * 9} size={22} color={[COLORS.green, COLORS.blue, COLORS.red, COLORS.gold][i % 4]}>
              {c}
            </Chip>
          ))}
        </div>
      ) : null}
    </div>
  );
};

/** Dégradé de lisibilité en bas (ou en haut) de l'écran. */
const Scrim: React.FC<{pos?: 'bl' | 'tl'; strength?: number}> = ({pos = 'bl', strength = 1}) => (
  <AbsoluteFill
    style={{
      background:
        pos === 'bl'
          ? `linear-gradient(180deg, rgba(2,10,20,.45) 0%, rgba(2,10,20,0) 30%, rgba(2,10,20,0) 46%, rgba(2,10,20,${0.92 * strength}) 100%)`
          : `linear-gradient(180deg, rgba(2,10,20,${0.88 * strength}) 0%, rgba(2,10,20,0) 34%)`,
      pointerEvents: 'none',
    }}
  />
);

/* ------------------------------------------------------------------ */
/* Plan personnage animé plein écran (FlowVideoSlot)                  */
/* ------------------------------------------------------------------ */
/* Respiration continue + cartes-villages flottants (anti-temps-mort)  */
/* ------------------------------------------------------------------ */

/** Y de respiration (px) : micro-mouvement sinusoïdal, jamais figé. */
export const useBreathY = (seed = 0, amp = 5, period = 46): number => {
  const frame = useCurrentFrame();
  return Math.sin((frame / period + seed) * Math.PI * 2) * amp;
};

const VILLAGES = ['Fifinda', 'Bonguen', 'Bipaga 1', 'Bidou', 'Pama', 'Bella', 'Elogbatindi', 'Nkollo'];

type Spot = {left?: string; right?: string; top: string};

/** Marges sûres (en %) : x ≤ 10 % / ≥ 87 % (côtés) et y hors zone sous-titres. */
const FULL_SPOTS: Spot[] = [
  {left: '3%', top: '6%'}, {right: '4%', top: '5%'}, {right: '3%', top: '28%'}, {left: '2%', top: '31%'},
  {left: '3%', top: '62%'}, {right: '4%', top: '60%'}, {left: '2%', top: '84%'}, {right: '3%', top: '84%'},
];
const PANEL_SPOTS: Spot[] = [
  {left: '4%', top: '4%'}, {right: '4%', top: '3%'}, {left: '36%', top: '10%'},
];

/**
 * Cartes de villages en parallaxe douce — comble les temps morts entre
 * deux prises de parole sans entrer dans la zone sous-titres (bas) ni
 * sur le bloc de texte central.
 */
export const VillageFloat: React.FC<{variant?: 'full' | 'panel'; delay?: number}> = ({
  variant = 'full',
  delay = 4,
}) => {
  const frame = useCurrentFrame();
  const spots = variant === 'full' ? FULL_SPOTS : PANEL_SPOTS;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {spots.map((spot, i) => {
        const p = interpolate(frame, [delay + i * 5, delay + i * 5 + 18], [0, 1], clamp);
        const dx = Math.sin(frame / (44 + (i % 4) * 9) + i * 1.7) * 10;
        const dy = Math.cos(frame / (52 + (i % 3) * 11) + i * 2.3) * 7;
        return (
          <div
            key={VILLAGES[i]}
            style={{
              position: 'absolute',
              ...spot,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 15px',
              borderRadius: 999,
              background: 'rgba(2,10,20,.62)',
              border: '1.5px solid rgba(255,211,78,.5)',
              color: 'rgba(255,255,255,.86)',
              fontFamily: FONT_STACK,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 1.4,
              whiteSpace: 'nowrap',
              opacity: 0.62 * p,
              transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`,
            }}
          >
            <span style={{width: 7, height: 7, borderRadius: '50%', background: COLORS.gold}} />
            {VILLAGES[i]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */

export const FlowHero: React.FC<{
  scene: FlowScene;
  lang: Lang;
  dur: number;
  title: string;
  kicker?: string;
  sub?: string;
  chips?: string[];
  badge?: {n: number; label: string; color: string};
  hint?: string;
  pos?: 'bl' | 'tl';
  titleSize?: number;
}> = ({scene, lang, dur, title, kicker, sub, chips, badge, hint, pos = 'bl', titleSize}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, Math.max(1, dur)], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: COLORS.ink}}>
      {/* Léger mouvement de caméra sur le slot plein écran. */}
      <AbsoluteFill style={{transform: `scale(${(1.0 + p * 0.055).toFixed(4)}) translateX(${(-p * 1.1).toFixed(2)}%)`, transformOrigin: '50% 44%'}}>
        <FlowVideoSlot scene={scene} hint={hint} />
      </AbsoluteFill>
      <Scrim pos={pos} />
      <Vignette strength={0.5} />
      <ShotText
        lang={lang}
        kicker={kicker}
        title={title}
        sub={sub}
        chips={chips}
        pos={pos}
        width={1100}
        titleSize={titleSize ?? (badge ? 76 : 86)}
        before={
          badge ? (
            <div style={{marginBottom: 16}}>
              <PillarBadge n={badge.n} label={badge.label} color={badge.color} size={26} delay={6} />
            </div>
          ) : null
        }
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Plan photo réelle plein écran, traitement Avant / Après             */
/* ------------------------------------------------------------------ */

export const PhotoShot: React.FC<{
  src: string;
  label: string;
  dur: number;
  lang: Lang;
  title: React.ReactNode;
  kicker?: string;
  sub?: string;
  stat?: React.ReactNode;
  chips?: string[];
  kbFrom?: number;
  kbTo?: number;
  position?: string;
  avantApres?: boolean;
  pos?: 'bl' | 'tl';
  accent?: string;
  titleSize?: number;
}> = ({
  src,
  label,
  dur,
  lang,
  title,
  kicker,
  sub,
  stat,
  chips,
  kbFrom = 1.04,
  kbTo = 1.16,
  position,
  avantApres = true,
  pos = 'bl',
  accent = COLORS.gold,
  titleSize = 86,
}) => {
  const frame = useCurrentFrame();
  const wipeEnd = Math.max(24, Math.min(48, Math.round(dur * 0.55)));
  const wipe = avantApres
    ? interpolate(frame, [8, wipeEnd], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)})
    : 1;
  const chipAvant = interpolate(wipe, [0, 0.12, 0.5, 0.62], [0, 1, 1, 0], clamp);
  const chipApres = interpolate(wipe, [0.42, 0.58], [0, 1], clamp);
  const by = useBreathY(0.62, 4);
  const grade = (vivid: boolean): React.CSSProperties =>
    vivid
      ? {filter: 'saturate(1.18) brightness(1.05) contrast(1.04)'}
      : {filter: 'saturate(0.38) brightness(0.8) contrast(0.92)'};
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: COLORS.ink}}>
      <AbsoluteFill style={grade(false)}>
        <Photo src={src} label={label} dur={dur} from={kbFrom} to={kbTo} position={position} />
      </AbsoluteFill>
      {avantApres ? (
        <AbsoluteFill style={{...grade(true), clipPath: `inset(0 ${((1 - wipe) * 100).toFixed(2)}% 0 0)`}}>
          <Photo src={src} label={label} dur={dur} from={kbFrom} to={kbTo} position={position} />
        </AbsoluteFill>
      ) : null}
      {avantApres && wipe < 0.995 ? (
        <div
          style={{
            position: 'absolute',
            left: `${(wipe * 100).toFixed(2)}%`,
            top: 0,
            bottom: 0,
            width: 5,
            marginLeft: -2,
            background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.95), rgba(255,255,255,0))',
            boxShadow: `0 0 26px ${COLORS.gold}`,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {avantApres && (chipAvant > 0 || chipApres > 0) ? (
        <>
          <div
            style={{
              position: 'absolute',
              top: 64,
              left: 90,
              fontFamily: FONT_STACK,
              fontWeight: 900,
              fontSize: 24,
              letterSpacing: 5,
              padding: '8px 22px',
              borderRadius: 999,
              border: '2px solid rgba(255,255,255,.6)',
              background: 'rgba(2,10,20,.72)',
              color: 'rgba(255,255,255,.85)',
              opacity: chipAvant,
              transform: `translateY(${by.toFixed(1)}px)`,
            }}
          >
            AVANT
          </div>
          <div
            style={{
              position: 'absolute',
              top: 64,
              right: 90,
              fontFamily: FONT_STACK,
              fontWeight: 900,
              fontSize: 24,
              letterSpacing: 5,
              padding: '8px 22px',
              borderRadius: 999,
              border: `2px solid ${COLORS.gold}`,
              background: COLORS.gold,
              color: COLORS.ink,
              opacity: chipApres,
              transform: `translateY(${by.toFixed(1)}px)`,
            }}
          >
            APRÈS
          </div>
        </>
      ) : null}
      <Scrim pos={pos} />
      <Vignette strength={0.45} />
      <ShotText lang={lang} kicker={kicker} title={title} sub={sub} stat={stat} chips={chips} pos={pos} accent={accent} titleSize={titleSize} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Plan infographie chiffrée plein écran                               */
/* ------------------------------------------------------------------ */

export const StatShot: React.FC<{
  lang: Lang;
  kicker?: string;
  title: string;
  sub?: string;
  color?: string;
  bgFrom?: string;
  bgTo?: string;
  visual?: React.ReactNode;
  big?: React.ReactNode;
  children?: React.ReactNode;
  chips?: string[];
  /** Variante : fond carte sombre, fiche technique claire, ou photo incrustée. */
  variant?: 'dark' | 'light' | 'photo';
  /** Photo de fond (requis si variant="photo"). */
  photoSrc?: string;
  /** Alignement du bloc de contenu. */
  align?: 'center' | 'left';
}> = ({
  kicker,
  title,
  sub,
  color = COLORS.gold,
  bgFrom = '#0A2C4A',
  bgTo = COLORS.ink,
  visual,
  big,
  children,
  chips,
  variant = 'dark',
  photoSrc,
  align = 'center',
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [6, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const by = useBreathY(0.13, 5);
  const light = variant === 'light';
  const kickerColor = light ? '#A26400' : color;
  const bigColor = light ? '#A26400' : color;
  const titleColor = light ? COLORS.ink : COLORS.white;
  const titleShadow = light ? '0 4px 18px rgba(6,18,31,.18)' : '0 6px 24px rgba(0,0,0,.6)';
  const subColor = light ? 'rgba(6,18,31,.78)' : 'rgba(255,255,255,.9)';
  return (
    <AbsoluteFill style={{overflow: 'hidden', fontFamily: FONT_STACK}}>
      {variant === 'light' ? (
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 20%, #FAF6EA, #ECE3CE 75%)'}}>
          <AbsoluteFill
            style={{
              opacity: 0.07,
              backgroundImage:
                'linear-gradient(rgba(6,18,31,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(6,18,31,.7) 1px, transparent 1px)',
              backgroundSize: '70px 70px',
              transform: `translate(${(frame * 0.4) % 70}px, ${(frame * 0.25) % 70}px)`,
            }}
          />
          <AbsoluteFill
            style={{background: 'radial-gradient(circle at 85% 90%, rgba(245,183,0,.20), transparent 45%)'}}
          />
        </AbsoluteFill>
      ) : variant === 'photo' && photoSrc ? (
        <>
          <Photo src={photoSrc} label={kicker ?? title} dur={150} from={1.04} to={1.14} />
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(180deg, rgba(4,12,22,.80), rgba(4,12,22,.62) 48%, rgba(4,12,22,.86))',
            }}
          />
          <Vignette strength={0.45} />
        </>
      ) : (
        <>
          <Backdrop from={bgFrom} to={bgTo} accent={color} />
          <Vignette strength={0.5} />
        </>
      )}
      <VillageFloat variant="full" />
      <AbsoluteFill
        style={{
          alignItems: align === 'left' ? 'flex-start' : 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 18,
          paddingBottom: 120,
          paddingLeft: align === 'left' ? 170 : 0,
          paddingRight: align === 'left' ? 170 : 0,
          opacity: p,
          transform: `translateY(${((1 - p) * 50 + by).toFixed(1)}px)`,
        }}
      >
        {kicker ? (
          <div style={{fontSize: 27, fontWeight: 900, letterSpacing: 7, color: kickerColor}}>{kicker}</div>
        ) : null}
        <div style={{display: 'flex', alignItems: 'center', gap: 46}}>
          {visual ? <div style={{flexShrink: 0}}>{visual}</div> : null}
          {big ? (
            <div
              style={{
                fontSize: 210,
                fontWeight: 900,
                lineHeight: 1,
                color: bigColor,
                textShadow: light ? '0 6px 20px rgba(6,18,31,.15)' : '0 12px 44px rgba(0,0,0,.6)',
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }}
            >
              {big}
            </div>
          ) : null}
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: titleColor,
            textAlign: align === 'left' ? 'left' : 'center',
            maxWidth: 1560,
            lineHeight: 1.1,
            textShadow: titleShadow,
          }}
        >
          {title}
        </div>
        {sub ? (
          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: subColor,
              textAlign: align === 'left' ? 'left' : 'center',
              maxWidth: 1300,
              lineHeight: 1.3,
            }}
          >
            {sub}
          </div>
        ) : null}
        {children}
        {chips && chips.length ? (
          <div style={{display: 'flex', gap: 14, marginTop: 8}}>
            {chips.map((c, i) => (
              <Chip key={c} delay={20 + i * 10} size={24} color={[COLORS.green, COLORS.blue, COLORS.red, COLORS.gold][i % 4]}>
                {c}
              </Chip>
            ))}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */

export const SplitShot: React.FC<{
  ratio?: number; // % de gauche, défaut 50
  left: React.ReactNode;
  right: React.ReactNode;
}> = ({ratio = 50, left, right}) => {
  const frame = useCurrentFrame();
  const l = interpolate(frame, [2, 20], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const r = interpolate(frame, [6, 24], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: COLORS.ink, display: 'flex', flexDirection: 'row'}}>
      <div style={{position: 'relative', width: `${ratio}%`, height: '100%', overflow: 'hidden', opacity: l, transform: `translateX(${(-(1 - l) * 6).toFixed(2)}%)`}}>
        {left}
      </div>
      <div style={{position: 'relative', width: `${100 - ratio}%`, height: '100%', overflow: 'hidden', opacity: r, transform: `translateX(${((1 - r) * 6).toFixed(2)}%)`}}>
        {right}
      </div>
      {/* liseré central */}
      <div style={{position: 'absolute', left: `${ratio}%`, top: 0, bottom: 0, width: 5, marginLeft: -2, background: COLORS.gold, boxShadow: `0 0 22px ${COLORS.gold}aa`, opacity: l * r}} />
    </AbsoluteFill>
  );
};

/** Contenu « photo » pour une moitié de split-screen (Ken Burns dans le panneau). */
export const PanelPhoto: React.FC<{
  src: string;
  label: string;
  dur: number;
  kbFrom?: number;
  kbTo?: number;
  position?: string;
  grade?: boolean;
}> = ({src, label, dur, kbFrom = 1.05, kbTo = 1.18, position, grade = true}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: COLORS.ink, filter: grade ? 'saturate(1.1) brightness(.96)' : undefined}}>
    <Photo src={src} label={label} dur={dur} from={kbFrom} to={kbTo} position={position} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(2,10,20,.25), rgba(2,10,20,0) 40%)', pointerEvents: 'none'}} />
  </AbsoluteFill>
);

/** Contenu « statistique » pour une moitié de split-screen. */
export const PanelStat: React.FC<{
  lang: Lang;
  kicker?: string;
  big: React.ReactNode;
  title: string;
  sub?: string;
  color?: string;
  bgFrom?: string;
  bgTo?: string;
  visual?: React.ReactNode;
  children?: React.ReactNode;
}> = ({kicker, big, title, sub, color = COLORS.gold, bgFrom = '#0A2C4A', bgTo = COLORS.ink, visual, children}) => {
  const p = useSpringIn(6);
  const by = useBreathY(0.41, 4);
  return (
    <AbsoluteFill style={{overflow: 'hidden', fontFamily: FONT_STACK}}>
      <Backdrop from={bgFrom} to={bgTo} accent={color} />
      <VillageFloat variant="panel" />
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 16,
          padding: '60px 54px 185px',
          textAlign: 'center',
          opacity: Math.min(1, p * 1.5),
          transform: `translateY(${((1 - p) * 40 + by).toFixed(1)}px)`,
        }}
      >
        {kicker ? <div style={{fontSize: 24, fontWeight: 900, letterSpacing: 6, color}}>{kicker}</div> : null}
        {visual ? <div>{visual}</div> : null}
        <div style={{fontSize: 150, fontWeight: 900, lineHeight: 1, color, textShadow: '0 10px 36px rgba(0,0,0,.6)', fontVariantNumeric: 'tabular-nums'}}>{big}</div>
        <div style={{fontSize: 44, fontWeight: 900, color: COLORS.white, lineHeight: 1.15, textShadow: '0 5px 18px rgba(0,0,0,.6)'}}>{title}</div>
        {sub ? <div style={{fontSize: 27, fontWeight: 700, color: 'rgba(255,255,255,.9)', lineHeight: 1.3}}>{sub}</div> : null}
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* V4 : badge locuteur, compteurs progressifs, schéma de transparence   */
/* ------------------------------------------------------------------ */

const SPEAKER_META: Record<Speaker, {fr: string; en: string; color: string}> = {
  narrator: {fr: 'NARRATEUR', en: 'NARRATOR', color: COLORS.gold},
  femme: {fr: 'FEMME COMMERÇANTE', en: 'TRADER WOMAN', color: COLORS.green},
  jeune: {fr: 'JEUNE', en: 'YOUTH', color: COLORS.blue},
  bagyeli: {fr: 'BAGYELI', en: 'BAGYELI', color: COLORS.white},
  aine: {fr: 'AÎNÉ', en: 'ELDER', color: COLORS.red},
};

/** Badge discret du locuteur actif — haut du cadre, jamais sur les visages. */
export const SpeakerBadge: React.FC<{
  speaker: Speaker;
  label?: string;
  style?: React.CSSProperties;
  delay?: number;
}> = ({speaker, label, style, delay = 4}) => {
  const frame = useCurrentFrame();
  const meta = SPEAKER_META[speaker];
  const pop = useSpringIn(delay);
  const fade = interpolate(frame, [delay, delay + 8], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 40,
        transform: `translateX(-50%) translateY(${((1 - pop) * -16).toFixed(1)}px)`,
        opacity: fade,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 26px',
        borderRadius: 999,
        background: 'rgba(2,10,20,.82)',
        border: `2px solid ${meta.color}`,
        color: COLORS.white,
        fontWeight: 900,
        fontSize: 24,
        letterSpacing: 3,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        boxShadow: '0 10px 30px rgba(0,0,0,.5)',
        pointerEvents: 'none',
        zIndex: 65,
        ...style,
      }}
    >
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: '50%',
          background: meta.color,
          boxShadow: `0 0 ${(8 + pop * 8).toFixed(0)}px ${meta.color}`,
        }}
      />
      {label ?? meta.fr}
    </div>
  );
};

/** Compteur progressif entre deux valeurs (46 → 80, 500 → 3 000, 1 042…). */
export const CountRange: React.FC<{
  from: number;
  to: number;
  /** Frame locale de début du décompte. */
  start?: number;
  /** Durée du décompte en frames. */
  dur?: number;
  suffix?: string;
  suffixSize?: number;
}> = ({from, to, start = 10, dur = 55, suffix, suffixSize = 96}) => {
  const frame = useCurrentFrame();
  const v = Math.round(
    interpolate(frame, [start, start + dur], [from, to], {...clamp, easing: Easing.out(Easing.cubic)}),
  );
  return (
    <>
      {fmtInt(v)}
      {suffix && <span style={{fontSize: suffixSize}}>{suffix}</span>}
    </>
  );
};

const TF_STEPS = ['PCD', 'PIA', 'CIPM', 'SIMBA'] as const;

/** Schéma animé : PCD → PIA → CIPM → SIMBA → Comité Citoyen. */
export const TransparencyFlow: React.FC<{lang: Lang; delay?: number; tone?: 'dark' | 'light'}> = ({
  lang,
  delay = 6,
  tone = 'dark',
}) => {
  const frame = useCurrentFrame();
  const steps: string[] = [...TF_STEPS, tr(lang, 'comité citoyen', 'citizen committee')];
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', justifyContent: 'center'}}>
      {steps.map((s, i) => {
        const t0 = delay + i * 13;
        const inP = interpolate(frame, [t0, t0 + 12], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
        const arrowP = i > 0 ? interpolate(frame, [t0 - 6, t0], [0, 1], clamp) : 0;
        const last = i === steps.length - 1;
        const pulse = last ? 0.5 + 0.5 * Math.sin(frame / 9) : 0;
        return (
          <React.Fragment key={s}>
            {i > 0 && (
              <span
                style={{
                  color: tone === 'light' ? '#A26400' : COLORS.gold,
                  fontWeight: 900,
                  fontSize: 30,
                  opacity: arrowP,
                  transform: `translateX(${((1 - arrowP) * -8).toFixed(1)}px)`,
                }}
              >
                {'> '}
              </span>
            )}
            <div
              style={{
                padding: '12px 24px',
                borderRadius: 14,
                background: last
                  ? tone === 'light'
                    ? `rgba(11,165,95,${(0.34 + pulse * 0.16).toFixed(2)})`
                    : `rgba(11,165,95,${(0.16 + pulse * 0.14).toFixed(2)})`
                  : 'rgba(2,10,20,.8)',
                border: `2px solid ${last ? COLORS.green : COLORS.gold}`,
                color: last && tone === 'light' ? '#0A3D22' : COLORS.white,
                fontWeight: 900,
                fontSize: 24,
                letterSpacing: 2,
                textTransform: 'uppercase',
                opacity: inP,
                transform: `scale(${(0.86 + inP * 0.14).toFixed(3)})`,
                boxShadow: last
                  ? `0 0 ${(16 + pulse * 14).toFixed(0)}px rgba(11,165,95,.5)`
                  : '0 8px 24px rgba(0,0,0,.45)',
                whiteSpace: 'nowrap',
              }}
            >
              {s}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Grand titre cinétique plein écran (final)                           */
/* ------------------------------------------------------------------ */

export const KineticTitle: React.FC<{
  lines: {text: string; color?: string; delay: number}[];
  bgSrc?: string;
  bgLabel?: string;
  bgAt?: number;
  dur: number;
  kicker?: string;
}> = ({lines, bgSrc, bgLabel, bgAt, dur, kicker}) => {
  const frame = useCurrentFrame();
  const bgP = bgAt == null ? 0 : interpolate(frame, [bgAt, bgAt + 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: COLORS.ink, fontFamily: FONT_STACK}}>
      {bgSrc ? (
        <AbsoluteFill style={{opacity: 0.34 * bgP, transform: `scale(${(1.06 + (frame / Math.max(1, dur)) * 0.06).toFixed(4)})`}}>
          <Photo src={bgSrc} label={bgLabel ?? ''} dur={dur} from={1.06} to={1.18} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 40%, rgba(3,44,77,.75), rgba(2,10,20,.92) 75%)'}} />
      {/* particules dorées */}
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {Array.from({length: 26}, (_, i) => {
          const x = ((i * 37) % 100) + Math.sin(frame / 40 + i) * 2;
          const y = ((i * 53 + frame * (0.3 + (i % 5) * 0.12)) % 110) - 5;
          const s = 3 + (i % 4) * 2;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: s,
                height: s,
                borderRadius: '50%',
                background: COLORS.gold,
                opacity: 0.3 + (i % 3) * 0.2,
                boxShadow: `0 0 ${s * 2}px ${COLORS.gold}`,
              }}
            />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', paddingLeft: 130, gap: 6}}>
        {kicker ? <KineticLine text={kicker} delay={2} size={30} color={COLORS.gold} letter={8} /> : null}
        {lines.map((l, i) => (
          <KineticLine key={i} text={l.text} delay={l.delay} color={l.color} />
        ))}
      </AbsoluteFill>
      <Vignette strength={0.55} />
    </AbsoluteFill>
  );
};

const KineticLine: React.FC<{text: string; delay: number; size?: number; color?: string; letter?: number}> = ({
  text,
  delay,
  size = 118,
  color = COLORS.white,
  letter = -1,
}) => {
  const p = useSpringIn(delay, {damping: 15, stiffness: 100});
  return (
    <div
      style={{
        fontSize: size,
        fontWeight: 900,
        lineHeight: 1.02,
        color,
        letterSpacing: letter,
        textShadow: '0 10px 34px rgba(0,0,0,.7)',
        opacity: p,
        transform: `translateY(${((1 - p) * 54).toFixed(1)}px)`,
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Carton final (S.O.S) et signature de fin                           */
/* ------------------------------------------------------------------ */

export const SosCard: React.FC<{lang: Lang; delay?: number}> = ({lang, delay = 0}) => {
  const fp = useSpringIn(delay + 10, {damping: 14, stiffness: 90});
  const sos = useSpringIn(delay + 26, {damping: 10, stiffness: 120});
  const by = useBreathY(0.27, 4);
  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 24,
        fontFamily: FONT_STACK,
        background: 'radial-gradient(ellipse at center, rgba(3,44,77,.85), rgba(2,10,20,.96))',
      }}
    >
      <div style={{opacity: Math.min(1, fp * 1.4), transform: `scale(${(0.7 + fp * 0.3).toFixed(3)})`}}>
        <LogoDuoInline delay={delay + 4} />
      </div>
      <div
        style={{
          fontSize: 148,
          fontWeight: 900,
          lineHeight: 1,
          color: COLORS.gold,
          letterSpacing: 4,
          transform: `translateY(${by.toFixed(1)}px) scale(${(0.6 + sos * 0.4).toFixed(3)})`,
          opacity: sos,
          textShadow: '0 10px 40px rgba(0,0,0,.7)',
        }}
      >
        S.O.S <span style={{color: COLORS.white}}>2027–2032</span>
      </div>
      <div style={{display: 'flex', gap: 22, transform: `translateY(${((1 - fp) * 50 + by).toFixed(1)}px)`, opacity: fp}}>
        {[
          [tr(lang, 'Services', 'Services'), COLORS.blue],
          [tr(lang, 'Opportunités', 'Opportunities'), COLORS.green],
          [tr(lang, 'Souveraineté', 'Sovereignty'), COLORS.red],
        ].map(([label, color]) => (
          <div
            key={label}
            style={{
              background: color,
              color: COLORS.white,
              fontWeight: 900,
              fontSize: 44,
              padding: '10px 36px',
              borderRadius: 16,
              border: `3px solid ${COLORS.gold}`,
              boxShadow: '0 10px 30px rgba(0,0,0,.5)',
            }}
          >
            {label}
          </div>
        ))}
      </div>
      <div style={{fontSize: 50, fontWeight: 800, color: COLORS.white, opacity: fp, transform: `translateY(${by.toFixed(1)}px)`}}>
        {tr(lang, 'Commune de Lokoundjé • Mairie de Fifinda', 'Lokoundjé Municipality • Fifinda Town Hall')}
      </div>
      <div style={{display: 'flex', width: 700 * fp, height: 10, borderRadius: 5, overflow: 'hidden'}}>
        <div style={{flex: 1, background: COLORS.blue}} />
        <div style={{flex: 1, background: COLORS.green}} />
        <div style={{flex: 1, background: COLORS.gold}} />
        <div style={{flex: 1, background: COLORS.red}} />
      </div>
    </AbsoluteFill>
  );
};

const LogoDuoInline: React.FC<{delay: number}> = ({delay}) => {
  const a = useSpringIn(delay, {damping: 12, stiffness: 120});
  const b = useSpringIn(delay + 8, {damping: 12, stiffness: 120});
  const badge = (p: number, src: string, label: string): React.ReactNode => (
    <div
      style={{
        width: 170,
        height: 170,
        borderRadius: '50%',
        background: COLORS.white,
        border: `7px solid ${COLORS.gold}`,
        boxShadow: '0 14px 40px rgba(0,0,0,.55)',
        overflow: 'hidden',
        transform: `scale(${p})`,
        opacity: Math.min(1, p * 2),
      }}
    >
      <SmartImg src={src} label={label} fit="contain" style={{padding: 11, boxSizing: 'border-box'}} />
    </div>
  );
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 44}}>
      {badge(a, ASSETS.logoRdpc, 'Logo RDPC')}
      {badge(b, ASSETS.blason, 'Blason Fifinda')}
    </div>
  );
};

/** Compteur géant réutilisable dans les StatShot. */
export const BigCount: React.FC<{
  to: number;
  start?: number;
  dur?: number;
  suffix?: string;
  suffixSize?: number;
}> = ({to, start = 10, dur = 55, suffix, suffixSize = 96}) => (
  <>
    <Counter to={to} start={start} dur={dur} />
    {suffix ? <span style={{fontSize: suffixSize}}>{suffix}</span> : null}
  </>
);

/** Repère visuel « localité » pour l'infographie des annexes. */
export const PinIcon: React.FC<{color?: string; delay?: number}> = ({color = COLORS.gold, delay = 8}) => {
  const p = useSpringIn(delay, {damping: 12, stiffness: 110});
  return (
    <svg width={190} height={210} viewBox="0 0 190 210" style={{transform: `scale(${p})`, opacity: Math.min(1, p * 1.6)}}>
      <ellipse cx={95} cy={186} rx={64} ry={16} fill="rgba(0,0,0,.4)" />
      <path
        d="M95 8 C50 8 22 40 22 78 C22 128 95 196 95 196 C95 196 168 128 168 78 C168 40 140 8 95 8 Z"
        fill={color}
        stroke="#fff3b0"
        strokeWidth={6}
      />
      <circle cx={95} cy={76} r={30} fill={COLORS.ink} />
      <text x={95} y={88} textAnchor="middle" fontSize={40} fontWeight={900} fill={COLORS.white}>
        4
      </text>
    </svg>
  );
};

/** Éclair simple pour « électricité ». */
export const BoltIcon: React.FC<{color?: string}> = ({color = COLORS.gold}) => (
  <svg width={150} height={200} viewBox="0 0 150 200">
    <path d="M85 8 L30 112 H70 L58 192 L128 78 H84 Z" fill={color} stroke="#fff3b0" strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

/** Route simple pour « routes ». */
export const RoadIcon: React.FC<{color?: string}> = ({color = '#57D982'}) => (
  <svg width={190} height={170} viewBox="0 0 190 170">
    <path d="M40 168 L74 8 H116 L150 168 Z" fill="rgba(255,255,255,.14)" stroke={color} strokeWidth={5} />
    {[24, 66, 108, 150].map((y, i) => (
      <rect key={y} x={91 - (6 + i * 1.5)} y={y} width={12 + i * 3} height={14} rx={4} fill={COLORS.gold} opacity={0.9} />
    ))}
  </svg>
);

/* ------------------------------------------------------------------ */
/* Visuels d'infographie partagés                                      */
/* ------------------------------------------------------------------ */

export const Ring: React.FC<{delay: number; value: number; color: string; children: React.ReactNode}> = ({
  delay,
  value,
  color,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 60], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const r = 92;
  const c = 2 * Math.PI * r;
  return (
    <div style={{position: 'relative', width: 220, height: 220}}>
      <svg width={220} height={220} viewBox="0 0 220 220" style={{transform: 'rotate(-90deg)'}}>
        <circle cx={110} cy={110} r={r} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth={22} />
        <circle
          cx={110}
          cy={110}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value * p)}
        />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {children}
      </div>
    </div>
  );
};

export const Wave: React.FC<{delay?: number}> = ({delay = 6}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 70], [0, 1], clamp);
  const pts = Array.from({length: 41}, (_, i) => {
    const x = (i / 40) * 240;
    const y = 90 + Math.sin(i * 0.55 + frame / 9) * 16 + Math.sin(i * 0.2) * 14;
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');
  return (
    <svg width={240} height={200} viewBox="0 0 240 200">
      <path d={pts} pathLength={1} fill="none" stroke={COLORS.gold} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={`${pts} L 240 200 L 0 200 Z`} fill={COLORS.gold} opacity={0.18 * p} />
      <rect x={0} y={150} width={240 * p} height={8} rx={4} fill={COLORS.white} opacity={0.8} />
      <circle cx={240 * p} cy={154} r={11} fill={COLORS.red} />
    </svg>
  );
};

export const Coins: React.FC<{delay?: number}> = ({delay = 6}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={220} height={210} viewBox="0 0 220 210">
      {Array.from({length: 6}, (_, i) => {
        const p = interpolate(frame, [delay + i * 7, delay + i * 7 + 14], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.back(2)),
        });
        const y = 168 - i * 24 - (1 - p) * 120;
        return (
          <g key={i} opacity={p}>
            <ellipse cx={110} cy={y + 14} rx={78} ry={24} fill="#9A6B00" />
            <rect x={32} y={y - 2} width={156} height={16} fill="#C99200" />
            <ellipse cx={110} cy={y} rx={78} ry={24} fill={COLORS.gold} stroke="#fff3b0" strokeWidth={3} />
            <text x={110} y={y + 7} textAnchor="middle" fontSize={22} fontWeight={900} fill="#7A5500">F</text>
          </g>
        );
      })}
    </svg>
  );
};

export const People: React.FC<{delay?: number}> = ({delay = 6}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={250} height={190} viewBox="0 0 250 190">
      {Array.from({length: 10}, (_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const p = interpolate(frame, [delay + i * 6, delay + i * 6 + 14], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.back(2.5)),
        });
        const cx = 25 + col * 50;
        const cy = 40 + row * 88;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${p})`} opacity={p}>
            <circle cx={0} cy={-12} r={13} fill={COLORS.white} />
            <path d="M -19 38 L -19 10 Q -19 0 -9 0 L 9 0 Q 19 0 19 10 L 19 38 Z" fill={i % 2 ? COLORS.gold : COLORS.white} />
          </g>
        );
      })}
    </svg>
  );
};

/** Téléphone simple pour « à portée de téléphone ». */
export const PhoneIcon: React.FC<{color?: string}> = ({color = COLORS.green}) => (
  <svg width={170} height={260} viewBox="0 0 170 260">
    <rect x={14} y={8} width={142} height={244} rx={26} fill="rgba(255,255,255,.1)" stroke={color} strokeWidth={7} />
    <rect x={30} y={44} width={110} height={150} rx={8} fill={COLORS.ink} stroke="rgba(255,255,255,.35)" strokeWidth={3} />
    <rect x={42} y={60} width={86} height={14} rx={7} fill={color} opacity={0.9} />
    <rect x={42} y={86} width={64} height={10} rx={5} fill="rgba(255,255,255,.7)" />
    <rect x={42} y={106} width={76} height={10} rx={5} fill="rgba(255,255,255,.5)" />
    <circle cx={85} cy={222} r={14} fill={color} />
    <rect x={64} y={24} width={42} height={7} rx={4} fill="rgba(255,255,255,.5)" />
  </svg>
);
