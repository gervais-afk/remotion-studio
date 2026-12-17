import React from 'react';
import {Sequence} from 'remotion';

export interface TransitionSequenceProps {
  /** Frame de début (repère global). */
  from: number;
  /** Durée « utile » de la scène, sans le recouvrement. */
  durationInFrames: number;
  /**
   * Recouvrement en frames avec la scène suivante (défaut 12, la convention
   * du studio). La séquence reste montée ce laps de temps supplémentaire pour
   * que le fondu d'entrée de la scène suivante se superpose à son fondu de
   * sortie (vrai crossfade, zéro coupe sèche).
   */
  overlap?: number;
  name?: string;
  children: React.ReactNode;
}

/**
 * Wrapper de séquence qui unifie le chevauchement de 12 frames entre actes.
 *
 * Utilisation systématique dans le master :
 * ```tsx
 * <TransitionSequence from={s.from} durationInFrames={s.dur} name="Acte">
 *   <SeqX dur={s.dur + 12} />
 * </TransitionSequence>
 * ```
 * L'enfant reçoit `durationInFrames + overlap` pour caler son fondu de sortie
 * sur la fenêtre de recouvrement (voir SceneFade des projets).
 */
export const TransitionSequence: React.FC<TransitionSequenceProps> = ({
  from,
  durationInFrames,
  overlap = 12,
  name,
  children,
}) => (
  <Sequence
    from={from}
    durationInFrames={durationInFrames + overlap}
    name={name}
  >
    {children}
  </Sequence>
);
