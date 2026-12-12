import React from 'react';
import {Backdrop, BigTitle, Card, Counter, PhotoCard, PillarBadge, SceneFade} from '../components/Common';
import {FlowVideoSlot} from '../components/FlowVideoSlot';
import {useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, sec, tr, type Lang} from '../theme';

const Tile: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay: number;
  color: string;
  children: React.ReactNode;
}> = ({x, y, w, h, delay, color, children}) => {
  const p = useSpringIn(delay + 4);
  return (
    <Card x={x} y={y} w={w} h={h} delay={delay} from="right" border={color} style={{background: 'rgba(2,14,28,.9)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, background: color}} />
      <div
        style={{
          position: 'absolute',
          inset: '0 0 0 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          color: COLORS.white,
          fontFamily: FONT_STACK,
          opacity: p,
        }}
      >
        {children}
      </div>
    </Card>
  );
};

const Big: React.FC<{color: string; children: React.ReactNode}> = ({color, children}) => (
  <div style={{fontSize: 104, fontWeight: 900, color, lineHeight: 1}}>{children}</div>
);
const Lbl: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 30, fontWeight: 800, lineHeight: 1.15, marginTop: 6, opacity: 0.95}}>{children}</div>
);

/** Séquence 5 (80–110 s) — Pilier 3 : Souveraineté de Proximité. */
export const Seq5Sovereignty: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const a = sec(5);
  const b = sec(12);
  const c = sec(19);
  const tw = 395;
  const th = 215;
  return (
    <SceneFade dur={dur}>
      <Backdrop from={COLORS.blue} to="#021F38" accent={COLORS.red} />

      <PhotoCard
        x={80}
        y={60}
        w={900}
        h={520}
        src={ASSETS.conseil}
        label="Séance du Conseil Municipal"
        caption={tr(lang, 'Séance du Conseil Municipal', 'Municipal Council session')}
        dur={dur}
        from="left"
        delay={6}
        kbFrom={1.02}
        kbTo={1.22}
        panX={-50}
        captionSize={34}
      />

      <div style={{position: 'absolute', left: 80, top: 610, width: 560}}>
        <PillarBadge n={3} label={tr(lang, 'PILIER', 'PILLAR')} color={COLORS.red} size={24} delay={10} />
        <div style={{height: 10}} />
        <BigTitle size={58} delay={16}>
          {tr(lang, 'Souveraineté de Proximité', 'Proximity Sovereignty')}
        </BigTitle>
      </div>

      <Card x={680} y={640} w={300} h={226} delay={26} from="bottom" border={COLORS.gold}>
        <FlowVideoSlot scene="D" hint={tr(lang, 'Pilier 3 : souveraineté', 'Pillar 3: sovereignty')} />
      </Card>

      {/* Compteurs animés */}
      <Tile x={1030} y={60} w={tw} h={th} delay={a} color={COLORS.gold}>
        <Big color={COLORS.gold}><Counter to={4} start={a + 6} dur={30} /></Big>
        <Lbl>{tr(lang, 'annexes de la Mairie', 'Town Hall annexes')}</Lbl>
      </Tile>
      <Tile x={1445} y={60} w={tw} h={th} delay={b} color={COLORS.white}>
        <Big color={COLORS.white}><Counter to={108} start={b + 6} dur={70} /><span style={{fontSize: 46}}> km</span></Big>
        <Lbl>{tr(lang, "d'électricité", 'of electricity')} ⚡</Lbl>
      </Tile>
      <Tile x={1030} y={295} w={tw} h={th} delay={b + 12} color={COLORS.green}>
        <Big color="#57D982"><Counter to={46} start={b + 18} dur={60} /><span style={{fontSize: 46}}> km</span></Big>
        <Lbl>{tr(lang, 'de routes', 'of roads')} 🛣️</Lbl>
      </Tile>
      <Tile x={1445} y={295} w={tw} h={th} delay={c} color={COLORS.red}>
        <div style={{fontSize: 62, fontWeight: 900, color: COLORS.white, lineHeight: 1}}>FEICOM</div>
        <div style={{fontSize: 62, fontWeight: 900, color: COLORS.gold, lineHeight: 1.05}}>PNDP</div>
        <Lbl>{tr(lang, 'Financements partenaires', 'Partner funding')}</Lbl>
      </Tile>

      {/* Bandeau de synthèse */}
      <Card x={1030} y={545} w={810} h={320} delay={c + 20} from="bottom" border={COLORS.gold} style={{background: 'rgba(2,14,28,.82)'}}>
        <div style={{padding: '30px 36px', color: COLORS.white, fontFamily: FONT_STACK}}>
          <div style={{fontSize: 34, fontWeight: 900, color: COLORS.gold, letterSpacing: 3}}>
            {tr(lang, 'DÉCIDER ET SERVIR AU PLUS PRÈS', 'DECIDE AND SERVE CLOSER TO YOU')}
          </div>
          {[
            tr(lang, '4 annexes : la Mairie près de chaque habitant', '4 annexes: the Town Hall near every resident'),
            tr(lang, '108 km de réseau électrique à étendre', '108 km of power grid to extend'),
            tr(lang, '46 km de routes pour désenclaver nos villages', '46 km of roads to open up our villages'),
            tr(lang, 'Financement durable : FEICOM & PNDP', 'Sustainable funding: FEICOM & PNDP'),
          ].map((line, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 31, fontWeight: 700, marginTop: 18}}>
              <div style={{width: 18, height: 18, borderRadius: 5, background: [COLORS.gold, COLORS.white, COLORS.green, COLORS.red][i], flexShrink: 0}} />
              {line}
            </div>
          ))}
        </div>
      </Card>
    </SceneFade>
  );
};
