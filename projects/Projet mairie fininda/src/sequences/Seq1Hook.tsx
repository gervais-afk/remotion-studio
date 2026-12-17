import React from 'react';
import {FloatingBadge} from '../../../../shared/FloatingBadge';
import {StatCounter} from '../../../../shared/StatCounter';
import {SceneFade} from '../components/Common';
import {CountRange, PhotoShot, Shot, StatShot} from '../components/CinemaShots';
import {ASSETS} from '../lib/assets';
import {COLORS, tr, type Lang} from '../theme';

/** Cellule de chiffre pour la rangée d'infographie (taille maîtrisée). */
const StatCell: React.FC<{color: string; label: string; children: React.ReactNode}> = ({
  color,
  label,
  children,
}) => (
  <div
    style={{
      background: 'rgba(2,10,20,.82)',
      border: `3px solid ${color}`,
      borderRadius: 22,
      padding: '16px 36px 20px',
      minWidth: 340,
      boxShadow: '0 18px 44px rgba(0,0,0,.5)',
      textAlign: 'center',
    }}
  >
    <div
      style={{
        fontSize: 116,
        fontWeight: 900,
        lineHeight: 1,
        color,
        fontVariantNumeric: 'tabular-nums',
        textShadow: '0 10px 34px rgba(0,0,0,.6)',
      }}
    >
      {children}
    </div>
    <div
      style={{
        fontSize: 23,
        fontWeight: 800,
        color: COLORS.white,
        letterSpacing: 3,
        textTransform: 'uppercase',
        marginTop: 12,
      }}
    >
      {label}
    </div>
  </div>
);

/**
 * Séquence 1 (0–10 s) — Accroche : le problème vécu dès la première seconde.
 * Plan 1 : la piste de Pama–Bella, dix kilomètres sous la pluie.
 * Plan 2 : eau 46 %, foncier 500 → 3 000 FCFA, puis la promesse morale et
 * les sept villages classés sans rien. Entrées locales : 0 · 150 (frames).
 */
export const Seq1Hook: React.FC<{lang: Lang; dur: number}> = ({lang, dur}) => (
  <SceneFade dur={dur}>
    {/* 0–5 s — photo réelle : la piste qui se dégrade sous la pluie */}
    <Shot from={0} to={150} name="1-1 Pama–Bella">
      <PhotoShot
        src={ASSETS.route}
        label="Piste de Pama–Bella"
        dur={150}
        lang={lang}
        kicker={tr(lang, 'ÉTAT DES LIEUX', 'THE REALITY')}
        title={tr(lang, 'La piste de Pama–Bella', 'The Pama–Bella track')}
        sub={tr(lang, '10 km sous la pluie', '10 km under the rain')}
        kbFrom={1.02}
        kbTo={1.14}
        position="center 58%"
        titleSize={84}
      />
    </Shot>

    {/* 5–10 s — les chiffres du blocage + la promesse + les villages sans rien */}
    <Shot from={150} to={dur} mode="slideR" name="1-2 Chiffres + promesse">
      <StatShot
        lang={lang}
        kicker={tr(lang, "L'URGENCE, AUJOURD'HUI", 'THE URGENCY, TODAY')}
        visual={
          <div style={{display: 'flex', gap: 30, alignItems: 'stretch'}}>
            <StatCell color={COLORS.gold} label={tr(lang, "D'accès à l'eau", 'With access to water')}>
              <StatCounter to={46} startFrame={12} durationInFrames={55} suffix=" %" />
            </StatCell>
            <StatCell color={COLORS.red} label={tr(lang, 'Le m² non titré à Fifinda', 'Untitled m² in Fifinda')}>
              <CountRange from={500} to={3000} start={16} dur={70} suffix=" FCFA" suffixSize={44} />
            </StatCell>
          </div>
        }
        title={tr(lang, 'Commencer par ceux qui n’ont rien', 'Start with those who have nothing')}
        sub={tr(
          lang,
          'Sept villages sans rien : ils passent en premier',
          'Seven villages with nothing come first',
        )}
        chips={[
          'Edoungangomo',
          'Ndoumalé',
          'Diboune',
          'Donenda',
          'Bipaga 2',
          'Mabénanga',
          'Béhondo',
        ]}
      />
      <FloatingBadge label="2032" sublabel={tr(lang, "CIBLE : 80 % D’EAU", 'TARGET: 80% WATER ACCESS')} delayInFrames={20} />
    </Shot>
  </SceneFade>
);
