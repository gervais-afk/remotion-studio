// Indicatif Afro-camerounais des capsules — 104 bpm, 30 s.
// Groove kalimba/guitare syncopée, basse ronde, djembé/shaker doux,
// nappes chaudes. Reproducible sans banque de sons ni téléchargement.
import {
  BAR,
  BEAT,
  CHORDS,
  bass,
  conga,
  createMix,
  djembe,
  echo,
  fadeOut,
  guitar,
  kalimba,
  pad,
  shaker,
  writeWav,
} from './afro-synth.mjs';

const SECONDS = 30;
const mix = createMix(SECONDS);

// 13 mesures pile (13 × 2.3077 s = 30 s), finale sur D.
const prog = ['D', 'A', 'Bm', 'G', 'D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'A', 'D'];
const KAL_POS = [0, 0.76, 1.5, 2, 2.76, 3.5];
const MELODY = [
  [74, 0, 78, 76, 0, 74], [0, 73, 76, 74, 71, 0],
  [71, 0, 74, 76, 0, 78], [76, 74, 71, 0, 69, 0],
  [74, 0, 76, 78, 81, 78], [0, 76, 73, 0, 74, 76],
  [78, 76, 71, 0, 74, 76], [0, 74, 76, 78, 0, 76],
  [74, 0, 78, 81, 0, 78], [0, 76, 78, 74, 0, 71],
  [74, 0, 71, 74, 76, 0], [0, 78, 76, 74, 76, 78],
  [74, 0, 0, 0, 0, 0],
];

prog.forEach((name, bar) => {
  const [root, ...triad] = CHORDS[name];
  const t0 = bar * BAR;
  const last = bar === prog.length - 1;

  // Nappe chaude (dès la 2e mesure, plus pleine sur la fin)
  pad(mix, t0, [...triad, triad[0] + 12], last ? SECONDS - t0 : BAR + 0.45, bar >= 10 ? 0.1 : 0.075);

  // Basse ronde syncopée (à partir de la 3e mesure)
  if (bar >= 2) {
    bass(mix, t0, root, last ? 0.55 : 0.5, last ? 1 : 0.42);
    if (!last) {
      bass(mix, t0 + 1.5 * BEAT, root + 12, 0.26, 0.2);
      bass(mix, t0 + 2.5 * BEAT, root + 7, 0.36, 0.3);
    }
  }

  // Kalimba : mélodie syncopée
  MELODY[bar].forEach((key, i) => {
    if (key) kalimba(mix, t0 + KAL_POS[i] * BEAT, key, 0.2, 0.24);
  });

  // Guitare syncopée sur les contretemps (à partir de la 7e mesure)
  if (bar >= 6 && !last) {
    [0.5, 1.5, 2.5, 3.5].forEach((o, k) => guitar(mix, t0 + o * BEAT, triad[(k + bar) % 3], 0.1, 0.26));
    guitar(mix, t0, triad[0], 0.13, 0.4);
  }

  // Shaker doux sur les croches
  if (bar >= 1) {
    for (let i = 0; i < 8; i++) shaker(mix, t0 + (i / 2) * BEAT, i % 2 ? 0.1 : 0.055);
  }

  // Djembé (à partir de la 3e mesure) + congas légers (fin)
  if (bar >= 2 && !last) {
    djembe(mix, t0, 0.42);
    djembe(mix, t0 + 1.5 * BEAT, 0.24);
    djembe(mix, t0 + 2.5 * BEAT, 0.3);
  }
  if (bar >= 8 && !last) {
    conga(mix, t0 + BEAT, 0.18);
    conga(mix, t0 + 3 * BEAT, 0.2);
  }
  if (last) {
    djembe(mix, t0, 0.5);
    [74, 78, 81].forEach((k, i) => kalimba(mix, t0 + i * 0.16, k, 0.2, 0.5));
  }
});

echo(mix, BEAT * 0.75, 0.12);
fadeOut(mix, 0.3);
writeWav('public/audio/wa-theme.wav', mix);
console.log(`wa-theme.wav : ${SECONDS} s à 104 bpm (${prog.length} mesures)`);
