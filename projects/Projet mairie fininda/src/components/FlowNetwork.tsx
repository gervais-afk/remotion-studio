import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import {VILLAGE_POINTS} from '../data/villages';
import {clamp, useSpringIn} from '../lib/anim';
import {COLORS, FONT_STACK} from '../theme';

const FLOW_COLORS = [COLORS.gold, '#FFFFFF', '#5CC8FF'];

/**
 * Flux lumineux animés entre Fifinda (hub) et les villages.
 * SVG pur : chaque lien est tracé puis parcouru par des impulsions lumineuses.
 */
export const FlowNetwork: React.FC<{
  width: number;
  height: number;
  hubLabel?: string;
  villagesLabel?: string;
}> = ({width, height, hubLabel = 'FIFINDA', villagesLabel}) => {
  const frame = useCurrentFrame();
  const hub = VILLAGE_POINTS[0];
  const hx = (hub.x / 100) * width;
  const hy = (hub.y / 100) * height;
  const hubPop = useSpringIn(0, {damping: 10, stiffness: 100});
  const ring = (frame % 70) / 70;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{overflow: 'visible', fontFamily: FONT_STACK}}>
      <defs>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {VILLAGE_POINTS.slice(1).map((pt, k) => {
        const i = k + 1;
        const vx = (pt.x / 100) * width;
        const vy = (pt.y / 100) * height;
        const mx = (hx + vx) / 2;
        const my = (hy + vy) / 2;
        const dx = vx - hx;
        const dy = vy - hy;
        const len = Math.hypot(dx, dy) || 1;
        const bend = (i % 2 ? 1 : -1) * len * 0.16;
        const cx = mx + (-dy / len) * bend;
        const cy = my + (dx / len) * bend;
        const d = `M ${hx} ${hy} Q ${cx} ${cy} ${vx} ${vy}`;

        const delay = 20 + i * 3;
        const draw = interpolate(frame, [delay, delay + 34], [0, 1], clamp);
        const speed = 0.006 + random(`sp${i}`) * 0.006;
        const phase = random(`ph${i}`);
        const t = (frame * speed + phase) % 1;
        const reverse = i % 4 === 0;
        const color = FLOW_COLORS[i % FLOW_COLORS.length];
        const nodePop = interpolate(frame, [delay + 26, delay + 40], [0, 1], clamp);

        return (
          <g key={i}>
            <path d={d} pathLength={1} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth={1.6}
              strokeDasharray={1} strokeDashoffset={1 - draw} />
            <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round"
              filter="url(#glow)" opacity={draw}
              strokeDasharray="0.07 0.93" strokeDashoffset={reverse ? t : -t} />
            <circle cx={vx} cy={vy} r={8 * nodePop} fill={COLORS.gold} filter="url(#glow)" />
            <circle cx={vx} cy={vy} r={3.5 * nodePop} fill="#fff" />
          </g>
        );
      })}

      {/* Hub Fifinda */}
      <g transform={`translate(${hx} ${hy}) scale(${hubPop})`}>
        <circle r={26 + ring * 60} fill="none" stroke={COLORS.red} strokeWidth={3} opacity={1 - ring} />
        <circle r={34} fill={COLORS.red} filter="url(#glow)" />
        <circle r={22} fill="#fff" />
        <circle r={11} fill={COLORS.red} />
        <text y={72} textAnchor="middle" fill="#fff" fontWeight={900} fontSize={30} letterSpacing={4}
          style={{paintOrder: 'stroke'}} stroke="#000" strokeWidth={6}>
          {hubLabel}
        </text>
      </g>

      {villagesLabel ? (
        <text x={width - 10} y={height - 6} textAnchor="end" fill={COLORS.gold} fontWeight={900} fontSize={30}
          stroke="#000" strokeWidth={6} style={{paintOrder: 'stroke'}}>
          {villagesLabel}
        </text>
      ) : null}
    </svg>
  );
};
