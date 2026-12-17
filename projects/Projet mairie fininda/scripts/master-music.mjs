// Musique master Afro chaleureuse — 104 bpm, 160 s, montée émotionnelle
// sur le final. Groove kalimba/guitare syncopée, basse ronde, djembé/congas,
// shaker et nappes chaudes, générés en PCM WAV (reproductible).
import {
  BAR,
  BEAT,
  CHORDS,
  RATE,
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
  swell,
  writeWav,
} from './afro-synth.mjs';

const SECONDS = 160;
const BARS = 69; // 69 × 2.3077 = 159.23 s, la queue sonore va jusqu'à 160 s
const mix = createMix(SECONDS);

const KAL_POS = [0, 0.76, 1.5, 2, 2.76, 3.5];
const PHRASE_A = [
  [74, 0, 78, 76, 0, 74], [0, 73, 76, 74, 71, 0],
  [71, 0, 74, 76, 0, 78], [76, 74, 71, 0, 69, 0],
  [74, 0, 76, 78, 81, 78], [0, 76, 73, 0, 74, 76],
  [78, 76, 71, 0, 74, 76], [0, 74, 76, 78, 0, 76],
];
const PHRASE_B = [
  [78, 0, 81, 83, 0, 81], [0, 78, 81, 78, 76, 0],
  [76, 0, 78, 81, 0, 83], [81, 78, 74, 0, 76, 0],
  [78, 0, 83, 81, 78, 76], [0, 76, 78, 0, 81, 83],
  [81, 0, 78, 76, 78, 81], [0, 83, 81, 78, 0, 76],
];

/** Structure émotionnelle calée sur les actes (69 mesures ≈ 160 s) :
 *  intro → A · montée P2 à la mes. 26 (60 s) · montée P3 à la mes. 43 (99 s)
 *  · climax exact à la mes. 60 (138,5 s ≈ entrée Finale). */
const melodyAt = (bar) => {
  if (bar < 4) return PHRASE_A[bar]; // intro : motif kalimba
  if (bar < 26) return PHRASE_A[bar % 8];
  if (bar < 43) return PHRASE_B[bar % 8];
  if (bar < 60) return PHRASE_A[bar % 8];
  return PHRASE_B[bar % 8];
};

for (let bar = 0; bar < BARS; bar++) {
  const name = bar === BARS - 1 ? 'D' : ['D', 'A', 'Bm', 'G'][bar % 4];
  const [root, ...triad] = CHORDS[name];
  const t0 = bar * BAR;
  const last = bar === BARS - 1;
  const climax = bar >= 60; // mes. 60 ≈ 138,5 s — pile sur l'entrée Finale
  const build = bar >= 26 && !climax; // montée continue mes. 26 → 60
  const build2 = bar >= 43 && !climax; // 2e palier (P3) : fills congas

  // Nappes chaudes : intensité croissante, registre plus large au final
  if (bar >= 1) {
    const lvl = bar < 16 ? 0.07 : bar < 26 ? 0.08 : bar < 43 ? 0.09 : bar < 60 ? 0.1 : 0.115;
    const notes = climax || last ? [...triad, triad[0] + 12, triad[1] + 12] : [...triad, triad[0] + 12];
    pad(mix, t0, notes, last ? SECONDS - t0 : BAR + 0.5, lvl);
  }

  // Basse ronde : syncopée, plus dense à partir de la section C
  if (bar >= 4) {
    bass(mix, t0, root, last ? 0.58 : 0.5, last ? 1.4 : 0.42);
    if (!last) {
      bass(mix, t0 + 1.5 * BEAT, root + 12, 0.26, 0.2);
      bass(mix, t0 + 2.5 * BEAT, root + 7, 0.36, 0.3);
      if (bar >= 26) bass(mix, t0 + 3.5 * BEAT, root, 0.3, 0.18);
    }
  }

  // Kalimba : mélodie continue, plus marquée sur le final
  const melody = melodyAt(bar);
  if (melody) {
    const lvl = bar < 4 ? 0.16 : climax ? 0.24 : 0.2;
    melody.forEach((key, i) => {
      if (key) kalimba(mix, t0 + KAL_POS[i] * BEAT, key, lvl, 0.24);
    });
  }

  // Guitare syncopée (contretemps highlife) à partir de la section B
  if (bar >= 16 && !last) {
    const gl = climax ? 0.13 : 0.1;
    [0.5, 1.5, 2.5, 3.5].forEach((o, k) => guitar(mix, t0 + o * BEAT, triad[(k + bar) % 3], gl, 0.26));
    guitar(mix, t0, triad[0], climax ? 0.16 : 0.13, 0.4);
  }

  // Shaker : croches d'abord, doubles-croches dans le build, plein final
  if (bar >= 1) {
    if (build) {
      for (let i = 0; i < 16; i++) shaker(mix, t0 + (i / 4) * BEAT, i % 4 === 2 ? 0.09 : i % 2 ? 0.06 : 0.045);
    } else {
      for (let i = 0; i < 8; i++) shaker(mix, t0 + (i / 2) * BEAT, i % 2 ? 0.1 : 0.055);
    }
  }

  // Djembé : groove puis densification du final
  if (bar >= 4 && !last) {
    const dl = climax ? [0.5, 0.3, 0.36, 0.26] : [0.42, 0.24, 0.3];
    djembe(mix, t0, dl[0]);
    djembe(mix, t0 + 1.5 * BEAT, dl[1]);
    djembe(mix, t0 + 2.5 * BEAT, dl[2]);
    if (climax) djembe(mix, t0 + 3.5 * BEAT, dl[3]);
  }

  // Congas : contretemps, puis fills dans le build
  if (bar >= 16 && !last) {
    conga(mix, t0 + BEAT, 0.18);
    conga(mix, t0 + 3 * BEAT, 0.2);
    if (build2 && bar % 4 === 3) {
      [3, 3.25, 3.5, 3.75].forEach((o, i) => conga(mix, t0 + o * BEAT, 0.16 + i * 0.05));
    }
  }

  // Montée émotionnelle : swell de la mes. 59 qui débouche sur le climax (mes. 60)
  if (bar === 59) swell(mix, t0, BAR, 0.3);
  // Petit lift à la frontière P1 → P2 (mes. 26)
  if (bar === 25) swell(mix, t0, BAR * 0.5, 0.16);

  // Dernière mesure : grand accord D + arpeggio + coup de djembé
  if (last) {
    djembe(mix, t0, 0.55);
    [74, 78, 81, 86].forEach((k, i) => kalimba(mix, t0 + i * 0.16, k, 0.22, 0.55));
  }
}

echo(mix, BEAT * 0.75, 0.12);
fadeOut(mix, 0.35);
writeWav('public/audio/master-music.wav', mix);
console.log(`master-music.wav : ${SECONDS} s à 104 bpm (${BARS} mesures, montée finale)`);
