import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop, BigTitle, Card, Chip, PhotoCard, PillarBadge, SceneFade} from '../components/Common';
import {FlowNetwork} from '../components/FlowNetwork';
import {FlowVideoSlot} from '../components/FlowVideoSlot';
import {useSpringIn} from '../lib/anim';
import {ASSETS} from '../lib/assets';
import {COLORS, tr, type Lang} from '../theme';

/** Séquence 3 (20–50 s) — Pilier 1 : Services Numériques. */
export const Seq3Services: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => {
  const netP = useSpringIn(10, {damping: 20, stiffness: 70});
  return (
    <SceneFade dur={dur}>
      <Backdrop from="#0A5CA3" to={COLORS.navy} />

      <PhotoCard
        x={80}
        y={90}
        w={460}
        h={720}
        src={ASSETS.bagyeli}
        label="Populations Bagyeli de Bipaga"
        caption={tr(lang, 'Populations Bagyeli de Bipaga', 'Bagyeli communities of Bipaga')}
        dur={dur}
        from="left"
        delay={20}
        kbFrom={1.05}
        kbTo={1.3}
        panX={-40}
        captionSize={30}
      />

      {/* Réseau lumineux Fifinda → villages */}
      <div
        style={{
          position: 'absolute',
          left: 620,
          top: 60,
          width: 1220,
          height: 500,
          opacity: netP,
          transform: `scale(${0.9 + netP * 0.1})`,
        }}
      >
        <FlowNetwork
          width={1220}
          height={500}
          hubLabel="FIFINDA"
          villagesLabel={tr(lang, '36 VILLAGES CONNECTÉS', '36 CONNECTED VILLAGES')}
        />
      </div>

      {/* Titre du pilier */}
      <AbsoluteFill>
        <div style={{position: 'absolute', left: 600, top: 585, width: 680}}>
          <PillarBadge n={1} label={tr(lang, 'PILIER', 'PILLAR')} color={COLORS.red} size={26} delay={8} />
          <div style={{height: 14}} />
          <BigTitle size={72} delay={14}>
            {tr(lang, 'Services Numériques', 'Digital Services')}
          </BigTitle>
          <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20}}>
            <Chip delay={150} color={COLORS.green} size={24}>
              {tr(lang, 'Guichet numérique', 'Digital counter')}
            </Chip>
            <Chip delay={330} color={COLORS.blue} size={24}>
              {tr(lang, 'État civil en ligne', 'Online civil registry')}
            </Chip>
            <Chip delay={560} color={COLORS.red} size={24}>
              {tr(lang, 'Aucun village oublié', 'No village left behind')}
            </Chip>
          </div>
        </div>
      </AbsoluteFill>

      {/* Slot Google Flow B */}
      <Card x={1310} y={600} w={530} h={270} delay={30} from="right" border={COLORS.gold}>
        <FlowVideoSlot scene="B" hint={tr(lang, 'Pilier 1 : services numériques', 'Pillar 1: digital services')} />
      </Card>
    </SceneFade>
  );
};
