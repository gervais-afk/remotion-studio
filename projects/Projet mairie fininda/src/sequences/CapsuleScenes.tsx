import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  Backdrop,
  BigTitle,
  Card,
  Counter,
  Flash,
  LogoDuo,
  Photo,
  PhotoCard,
  PillarBadge,
  SceneFade,
  Vignette,
} from '../components/Common';
import {FlowVideoSlot, type FlowScene} from '../components/FlowVideoSlot';
import {useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, tr, type Lang} from '../theme';

/* -------------------------------- Accroche -------------------------------- */
export const CapsuleHook: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const a = useSpringIn(4, {damping: 9, stiffness: 200, mass: 0.8});
  const b = useSpringIn(16, {damping: 9, stiffness: 200, mass: 0.8});
  const c = useSpringIn(62, {damping: 11, stiffness: 140});
  return (
    <AbsoluteFill style={{fontFamily: FONT_STACK, background: COLORS.ink}}>
      <Photo src={ASSETS.forage} label="Borne-fontaine / forage" dur={dur} from={1.4} to={1.05} filter="contrast(1.15) brightness(.75)" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(2,10,20,.2), rgba(2,10,20,.9) 70%)'}} />
      <Vignette />
      <Card x={540} y={150} w={480} h={270} delay={10} from="right" border={COLORS.red}>
        <FlowVideoSlot scene="A" hint={tr(lang, 'Accroche', 'Hook')} />
      </Card>
      <div style={{position: 'absolute', left: 60, right: 60, top: 760}}>
        <div style={{fontSize: 150, fontWeight: 900, color: COLORS.white, lineHeight: 1, transform: `scale(${1 + (1 - a) * 1.6})`, opacity: a, transformOrigin: '0 50%', textShadow: '0 8px 30px #000', display: c > 0.05 ? 'none' : 'block'}}>
          {tr(lang, 'ASSEZ', 'ENOUGH')}
        </div>
        <div style={{fontSize: 130, fontWeight: 900, color: COLORS.white, background: COLORS.red, width: 'fit-content', padding: '0 24px', transform: `scale(${1 + (1 - b) * 1.6})`, opacity: b, transformOrigin: '0 50%', display: c > 0.05 ? 'none' : 'block'}}>
          {tr(lang, "D'ATTENDRE.", 'WAITING.')}
        </div>
        <div style={{opacity: c, transform: `translateY(${(1 - c) * 50}px)`}}>
          <div style={{fontSize: 40, fontWeight: 900, color: COLORS.gold, letterSpacing: 5}}>LOKOUNDJÉ • S.O.S 2027–2032</div>
          <div style={{fontSize: 230, fontWeight: 900, color: COLORS.white, lineHeight: 0.95}}>36</div>
          <div style={{fontSize: 110, fontWeight: 900, color: COLORS.gold}}>VILLAGES.</div>
          <div style={{fontSize: 80, fontWeight: 900, color: COLORS.white, background: COLORS.red, width: 'fit-content', padding: '0 22px', marginTop: 12}}>
            {tr(lang, 'UNE URGENCE.', 'ONE URGENCY.')}
          </div>
        </div>
      </div>
      <Flash at={0} len={8} color={COLORS.red} />
      <Flash at={dur - 3} len={10} />
    </AbsoluteFill>
  );
};

/* --------------------------------- Piliers -------------------------------- */
type Stat = {to: number; unit?: string; label: string};

export const PillarCapsule: React.FC<{
  lang: Lang;
  dur: number;
  n: number;
  color: string;
  bg: [string, string];
  scene: FlowScene;
  photo: string;
  photoLabel: string;
  caption: string;
  title: string;
  sub: string;
  stats: [Stat, Stat, Stat];
}> = ({lang, dur, n, color, bg, scene, photo, photoLabel, caption, title, sub, stats}) => (
  <SceneFade dur={dur}>
    <Backdrop from={bg[0]} to={bg[1]} />
    <PhotoCard
      x={60} y={130} w={960} h={600} src={photo} label={photoLabel} caption={caption}
      dur={dur} from="top" delay={2} kbFrom={1.05} kbTo={1.3} panX={-40} border={COLORS.gold} captionSize={34}
    />
    <Card x={570} y={600} w={450} h={253} delay={14} from="right" border={COLORS.white}>
      <FlowVideoSlot scene={scene} hint={tr(lang, `Pilier ${n}`, `Pillar ${n}`)} />
    </Card>
    <div style={{position: 'absolute', left: 60, top: 890, width: 960}}>
      <PillarBadge n={n} label={tr(lang, 'PILIER', 'PILLAR')} color={color} size={32} delay={8} />
      <div style={{height: 14}} />
      <BigTitle size={80} delay={14}>{title}</BigTitle>
      <div style={{fontSize: 34, fontWeight: 800, color: COLORS.gold, marginTop: 14, fontFamily: FONT_STACK}}>{sub}</div>
    </div>
    {stats.map((s, i) => (
      <StatTile key={i} x={60 + i * 330} y={1290} w={300} h={220} delay={34 + i * 10} color={i === 1 ? COLORS.white : i === 0 ? COLORS.gold : COLORS.red}>
        <div style={{fontSize: 92, fontWeight: 900, lineHeight: 1}}>
          <Counter to={s.to} start={40 + i * 10} dur={50} />
          <span style={{fontSize: 40}}>{s.unit}</span>
        </div>
        <div style={{fontSize: 27, fontWeight: 800, marginTop: 8, lineHeight: 1.15}}>{s.label}</div>
      </StatTile>
    ))}
  </SceneFade>
);

const StatTile: React.FC<{
  x: number; y: number; w: number; h: number; delay: number; color: string; children: React.ReactNode;
}> = ({x, y, w, h, delay, color, children}) => (
  <Card x={x} y={y} w={w} h={h} delay={delay} from="bottom" border={color} style={{background: 'rgba(2,14,28,.9)'}}>
    <div style={{position: 'absolute', inset: 0, padding: '26px 20px', color, fontFamily: FONT_STACK}}>
      <div style={{color: COLORS.white}}>{children}</div>
    </div>
  </Card>
);

/* --------------------------------- Final ---------------------------------- */
export const CapsuleFinale: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const sos = useSpringIn(34, {damping: 10, stiffness: 120});
  const fp = useSpringIn(50, {damping: 14, stiffness: 90});
  return (
    <SceneFade dur={dur} inF={14} outF={20}>
      <Photo src={ASSETS.rassemblement} label="Rassemblement devant l'Hôtel de Ville" dur={dur} from={1.05} to={1.3} filter="brightness(.6)" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(3,44,77,.85), rgba(2,10,20,.95))'}} />
      <Vignette />
      <PhotoCard
        x={60} y={130} w={960} h={400} src={ASSETS.echarpes} label="Écharpes RDPC / OFRDPC / YCPDM"
        caption={tr(lang, 'RDPC • OFRDPC • YCPDM', 'CPDM • WCPDM • YCPDM')}
        dur={dur} from="top" delay={4} kbFrom={1.02} kbTo={1.14} captionSize={32}
      />
      <Card x={60} y={570} w={480} h={270} delay={16} from="left" border={COLORS.white}>
        <FlowVideoSlot scene="E" hint={tr(lang, 'Final', 'Finale')} />
      </Card>
      <div style={{position: 'absolute', left: 580, top: 580, width: 440, display: 'flex', justifyContent: 'center'}}>
        <LogoDuo size={190} delay={24} gap={30} />
      </div>
      <AbsoluteFill style={{fontFamily: FONT_STACK, alignItems: 'center', paddingTop: 890}}>
        <div style={{fontSize: 130, fontWeight: 900, color: COLORS.gold, lineHeight: 1, transform: `scale(${0.6 + sos * 0.4})`, opacity: sos, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>
          S.O.S <span style={{color: COLORS.white}}>2027–2032</span>
        </div>
        <div style={{display: 'flex', gap: 14, marginTop: 28, opacity: fp, transform: `translateY(${(1 - fp) * 40}px)`}}>
          {[
            [tr(lang, 'Services', 'Services'), COLORS.blue],
            [tr(lang, 'Opportunités', 'Opportunities'), COLORS.green],
            [tr(lang, 'Souveraineté', 'Sovereignty'), COLORS.red],
          ].map(([label, color]) => (
            <div key={label} style={{background: color, color: COLORS.white, fontWeight: 900, fontSize: 36, padding: '8px 24px', borderRadius: 14, border: `3px solid ${COLORS.gold}`}}>
              {label}
            </div>
          ))}
        </div>
        <div style={{fontSize: 50, fontWeight: 800, color: COLORS.white, marginTop: 34, textAlign: 'center', opacity: fp, padding: '0 60px'}}>
          {tr(lang, 'Lokoundjé d\'abord.', 'Lokoundjé first.')}
          <br />
          {tr(lang, 'Ensemble, on avance.', 'Together, we move forward.')}
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};
