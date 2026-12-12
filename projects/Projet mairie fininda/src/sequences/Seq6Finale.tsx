import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {BigTitle, Card, LogoDuo, Photo, PhotoCard, SceneFade, Vignette} from '../components/Common';
import {FlowVideoSlot} from '../components/FlowVideoSlot';
import {clamp, useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, sec, tr, type Lang} from '../theme';

/** Séquence 6 (110–135 s) — Final fédérateur + carton final RDPC / Blason. */
export const Seq6Finale: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const frame = useCurrentFrame();
  const cardAt = sec(15); // le carton final arrive à 15 s locales
  const phaseA = interpolate(frame, [cardAt - 12, cardAt + 10], [1, 0], clamp);
  const finale = interpolate(frame, [cardAt - 6, cardAt + 24], [0, 1], clamp);
  const fp = useSpringIn(cardAt + 10, {damping: 14, stiffness: 90});
  const sos = useSpringIn(cardAt + 30, {damping: 10, stiffness: 120});

  return (
    <SceneFade dur={dur} inF={16} outF={30}>
      {/* Fond : rassemblement devant l'Hôtel de Ville */}
      <Photo
        src={ASSETS.rassemblement}
        label="Rassemblement devant l'Hôtel de Ville"
        dur={dur}
        from={1.05}
        to={1.3}
        panX={-60}
        filter="brightness(.75) saturate(1.1)"
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(100deg, rgba(3,44,77,.93) 0%, rgba(3,44,77,.55) 55%, rgba(11,61,28,.5) 100%)`,
        }}
      />
      <Vignette strength={0.55} />

      {/* Particules dorées discrètes pour donner du relief à la montée finale. */}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: phaseA}}>
        {Array.from({length: 32}, (_, i) => {
          const x = random(`gold-x-${i}`) * 100;
          const y = (random(`gold-y-${i}`) * 110 - (frame * (0.12 + random(`gold-speed-${i}`) * 0.22)) % 110 + 110) % 110;
          const size = 3 + random(`gold-size-${i}`) * 6;
          return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: size, height: size, borderRadius: '50%', background: COLORS.gold, opacity: 0.25 + random(`gold-opacity-${i}`) * 0.5, boxShadow: `0 0 ${size * 2}px ${COLORS.gold}`}} />;
        })}
      </AbsoluteFill>

      {/* Phase A : fédérer */}
      <AbsoluteFill style={{opacity: phaseA, fontFamily: FONT_STACK}}>
        <div style={{position: 'absolute', left: 100, top: 190, width: 880}}>
          <BigTitle size={104} delay={10}>{tr(lang, 'UNE SEULE', 'ONE')}</BigTitle>
          <div style={{marginTop: 8}}>
            <BigTitle size={104} delay={22} color={COLORS.gold}>{tr(lang, 'COMMUNE.', 'MUNICIPALITY.')}</BigTitle>
          </div>
          <div style={{marginTop: 24}}>
            <BigTitle size={104} delay={sec(6)}>{tr(lang, 'UNE SEULE', 'ONE')}</BigTitle>
          </div>
          <div style={{marginTop: 8}}>
            <BigTitle size={104} delay={sec(6) + 12} color={COLORS.red}>{tr(lang, 'FAMILLE.', 'FAMILY.')}</BigTitle>
          </div>
        </div>

        <PhotoCard
          x={1060}
          y={70}
          w={780}
          h={440}
          rotate={-2}
          src={ASSETS.echarpes}
          label="Écharpes RDPC / OFRDPC / YCPDM"
          caption={tr(lang, 'RDPC • OFRDPC • YCPDM', 'CPDM • WCPDM • YCPDM')}
          dur={dur}
          from="right"
          delay={14}
          kbFrom={1.02}
          kbTo={1.14}
          panX={-20}
          border={COLORS.gold}
          captionSize={32}
        />
        <Card x={1250} y={545} w={590} h={320} rotate={1.5} delay={sec(3)} from="bottom" border={COLORS.white}>
          <FlowVideoSlot scene="E" hint={tr(lang, 'Final : rassemblement', 'Finale: the gathering')} />
        </Card>
      </AbsoluteFill>

      {/* Phase B : carton final */}
      <AbsoluteFill
        style={{
          opacity: finale,
          fontFamily: FONT_STACK,
          background: 'radial-gradient(ellipse at center, rgba(3,44,77,.88), rgba(2,10,20,.96))',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 22,
          paddingBottom: 90,
        }}
      >
        <LogoDuo size={210} delay={cardAt + 6} gap={50} />
        <div
          style={{
            fontSize: 150,
            fontWeight: 900,
            lineHeight: 1,
            color: COLORS.gold,
            letterSpacing: 4,
            transform: `scale(${0.6 + sos * 0.4})`,
            opacity: sos,
            textShadow: '0 10px 40px rgba(0,0,0,.7)',
          }}
        >
          S.O.S <span style={{color: COLORS.white}}>2027–2032</span>
        </div>
        <div style={{display: 'flex', gap: 22, transform: `translateY(${(1 - fp) * 50}px)`, opacity: fp}}>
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
        <div style={{fontSize: 52, fontWeight: 800, color: COLORS.white, opacity: fp, marginTop: 6}}>
          {tr(lang, "Commune de Lokoundjé • Mairie de Fifinda", 'Lokoundjé Municipality • Fifinda Town Hall')}
        </div>
        {/* filet tricolore */}
        <div style={{display: 'flex', width: 700 * fp, height: 10, borderRadius: 5, overflow: 'hidden'}}>
          <div style={{flex: 1, background: COLORS.blue}} />
          <div style={{flex: 1, background: COLORS.green}} />
          <div style={{flex: 1, background: COLORS.gold}} />
          <div style={{flex: 1, background: COLORS.red}} />
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};
