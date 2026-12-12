import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Backdrop, BigTitle, Card, Counter, PhotoCard, PillarBadge, SceneFade} from '../components/Common';
import {FlowVideoSlot} from '../components/FlowVideoSlot';
import {clamp, useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, FONT_STACK, sec, tr, type Lang} from '../theme';

/* ----------------------- Visuels d'infographie ----------------------- */

const Ring: React.FC<{delay: number; value: number; color: string; children: React.ReactNode}> = ({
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
        <circle cx={110} cy={110} r={r} fill="none" stroke={color} strokeWidth={22} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value * p)} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {children}
      </div>
    </div>
  );
};

const Wave: React.FC<{delay: number}> = ({delay}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 70], [0, 1], clamp);
  const pts = Array.from({length: 41}, (_, i) => {
    const x = (i / 40) * 240;
    const y = 90 + Math.sin(i * 0.55 + frame / 9) * 16 + Math.sin(i * 0.2) * 14;
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');
  return (
    <svg width={240} height={200} viewBox="0 0 240 200">
      <path d={pts} pathLength={1} fill="none" stroke={COLORS.gold} strokeWidth={9} strokeLinecap="round"
        strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={`${pts} L 240 200 L 0 200 Z`} fill={COLORS.gold} opacity={0.18 * p} />
      <rect x={0} y={150} width={240 * p} height={8} rx={4} fill={COLORS.white} opacity={0.8} />
      <circle cx={240 * p} cy={154} r={11} fill={COLORS.red} />
    </svg>
  );
};

const Coins: React.FC<{delay: number}> = ({delay}) => {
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

const People: React.FC<{delay: number}> = ({delay}) => {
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

/* ----------------------------- Carte stat ---------------------------- */

const StatCard: React.FC<{
  x: number;
  y: number;
  delay: number;
  color: string;
  title: string;
  sub: string;
  visual: React.ReactNode;
  big: React.ReactNode;
}> = ({x, y, delay, color, title, sub, visual, big}) => {
  const p = useSpringIn(delay);
  return (
    <Card x={x} y={y} w={575} h={300} delay={delay} from="bottom" border={color} style={{background: 'rgba(2,14,28,.88)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 10, background: color}} />
      <div style={{position: 'absolute', left: 14, top: 30, width: 250, height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {visual}
      </div>
      <div style={{position: 'absolute', left: 280, top: 38, right: 20, color: COLORS.white, fontFamily: FONT_STACK, opacity: p}}>
        <div style={{fontSize: 80, fontWeight: 900, color, lineHeight: 1}}>{big}</div>
        <div style={{fontSize: 36, fontWeight: 900, lineHeight: 1.1, marginTop: 10}}>{title}</div>
        <div style={{fontSize: 24, fontWeight: 600, opacity: 0.85, marginTop: 8, lineHeight: 1.25}}>{sub}</div>
      </div>
    </Card>
  );
};

/** Séquence 4 (50–80 s) — Pilier 2 : Opportunités Locales. */
export const Seq4Opportunities: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const t1 = sec(5);
  const t2 = sec(12);
  const t3 = sec(18);
  const t4 = sec(24);
  return (
    <SceneFade dur={dur}>
      <Backdrop from="#16944A" to={COLORS.deepGreen} accent={COLORS.gold} />

      <div style={{position: 'absolute', left: 80, top: 44}}>
        <PillarBadge n={2} label={tr(lang, 'PILIER', 'PILLAR')} color={COLORS.red} size={26} />
        <div style={{height: 10}} />
        <BigTitle size={70} delay={8}>{tr(lang, 'Opportunités Locales', 'Local Opportunities')}</BigTitle>
      </div>

      <StatCard
        x={80} y={220} delay={t1} color={COLORS.gold}
        big={<><Counter to={50} start={t1 + 6} dur={55} />%</>}
        title={tr(lang, 'de vivres locaux', 'local food')}
        sub={tr(lang, 'Nos producteurs d\'abord', 'Our producers first')}
        visual={<Ring delay={t1 + 6} value={0.5} color={COLORS.gold}><span style={{fontSize: 70}}>🌾</span></Ring>}
      />
      <StatCard
        x={685} y={220} delay={t2} color={COLORS.white}
        big={<><Counter to={30} start={t2 + 6} dur={55} /> km</>}
        title={tr(lang, 'de littoral valorisés', 'of coastline developed')}
        sub={tr(lang, 'Pêche, commerce, tourisme', 'Fishing, trade, tourism')}
        visual={<Wave delay={t2 + 4} />}
      />
      <StatCard
        x={80} y={545} delay={t3} color={COLORS.blue}
        big={<span style={{fontSize: 62}}>{tr(lang, 'Crédit', 'Municipal')}</span>}
        title={tr(lang, 'Crédit Municipal', 'Municipal Credit')}
        sub={tr(lang, 'Financer les petits projets locaux', 'Funding small local projects')}
        visual={<Coins delay={t3 + 4} />}
      />
      <StatCard
        x={685} y={545} delay={t4} color={COLORS.red}
        big={<><Counter to={10} start={t4 + 6} dur={45} /> <span style={{fontSize: 42}}>{tr(lang, 'jeunes / an', 'youth / year')}</span></>}
        title={tr(lang, 'accompagnés vers un métier', 'supported into a career')}
        sub={tr(lang, 'Formation, stage, installation', 'Training, internship, start-up')}
        visual={<People delay={t4 + 4} />}
      />

      {/* Colonne droite : slot Flow C + littoral */}
      <Card x={1300} y={44} w={540} h={304} delay={20} from="right" border={COLORS.gold}>
        <FlowVideoSlot scene="C" hint={tr(lang, 'Pilier 2 : opportunités locales', 'Pillar 2: local opportunities')} />
      </Card>
      <PhotoCard
        x={1300}
        y={380}
        w={540}
        h={470}
        src={ASSETS.mapLittoral}
        label="Contour littoral de Lokoundjé"
        caption={tr(lang, 'Le littoral de Lokoundjé', 'The Lokoundjé coastline')}
        dur={dur}
        from="right"
        delay={sec(12) - 6}
        kbFrom={1.0}
        kbTo={1.15}
        panX={-15}
        border={COLORS.white}
      />
    </SceneFade>
  );
};
