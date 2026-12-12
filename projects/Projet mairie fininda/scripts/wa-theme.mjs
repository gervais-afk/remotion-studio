// Indicatif instrumental original, reproductible sans banque de sons ni téléchargement.
// À 96 bpm, deux mesures de 4 temps accompagnent chaque plan de 5 secondes.
import {mkdirSync, writeFileSync} from 'node:fs';

const rate = 48000;
const beat = 60 / 96;
const mix = new Float32Array(30 * rate);
const tau = 2 * Math.PI;

function play(at, seconds, sound) {
  const start = Math.round(at * beat * rate);
  const count = Math.min(mix.length - start, Math.ceil(seconds * rate));
  for (let i = 0; i < count; i++) mix[start + i] += sound(i / rate);
}

// Notes MIDI : basse ronde, accords pincés, lame de bois à l'octave supérieure.
function note(at, key, level, decay, overtone = 2) {
  const w = tau * 440 * 2 ** ((key - 69) / 12);
  play(at, decay * 7, (t) => {
    const env = (1 - Math.exp(-t * 350)) * Math.exp(-t / decay);
    const attack = Math.sin(w * t * overtone) + 0.4 * Math.sin(w * t * 3.01);
    return level * env * (Math.sin(w * t) + 0.38 * attack * Math.exp(-t * 8));
  });
}

const D = [38, 54, 57, 62];
const A = [33, 52, 57, 61];
const Bm = [35, 54, 59, 62];
const G = [31, 55, 59, 62];
const chords = [D, A, Bm, G, D, A, G, A, Bm, G, A, D];
const melody = [
  [69, 71, 74, 0, 76, 74], [0, 69, 73, 71, 69, 0],
  [66, 69, 71, 0, 74, 71], [67, 0, 71, 69, 0, 66],
  [69, 0, 74, 76, 78, 76], [73, 0, 69, 0, 71, 73],
  [74, 71, 67, 0, 69, 71], [0, 69, 73, 76, 0, 74],
  [71, 69, 66, 0, 71, 74], [0, 71, 74, 76, 74, 71],
  [69, 0, 73, 76, 73, 69], [74, 0, 69, 74, 0, 0],
];

let seed = 2027;
chords.forEach(([bass, ...triad], bar) => {
  const b = bar * 4;
  const last = bar === chords.length - 1;
  note(b, bass, 0.44, 0.36);
  if (!last) {
    note(b + 1.5, bass + 12, 0.23, 0.19);
    note(b + 2.5, bass + 7, 0.34, 0.27);
  }
  for (const offset of last ? [0] : [0, 0.52, 1.77, 2.52, 3.27]) {
    triad.forEach((key, j) => note(b + offset + j * 0.016, key, 0.09, offset ? 0.11 : 0.54));
  }
  melody[bar].forEach((key, i) => {
    if (key) note(b + [0, 0.76, 1.5, 2, 2.76, 3.5][i], key, 0.2, 0.22, 3.98);
  });
  for (const hit of last ? [0] : [0, 1.5, 2.5]) {
    play(b + hit, 0.38, (t) => 0.38 * Math.sin(tau * (54 * t + 1.7 * (1 - Math.exp(-45 * t)))) * Math.exp(-17 * t));
  }
  if (last) return;
  for (const hit of [1, 3]) note(b + hit, 74, 0.14, 0.036, 1.57);
  for (let i = 0; i < 8; i++) {
    let previous = 0;
    play(b + i / 2 + (i % 2) * 0.018, 0.13, (t) => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const noise = seed / 2 ** 31 - 1;
      const high = noise - previous;
      previous = noise;
      return high * (i % 2 ? 0.044 : 0.023) * Math.exp(-46 * t);
    });
  }
});

// Écho court et sortie WAV PCM mono 16 bits. Le fondu est géré par AudioTrack.
const wav = Buffer.alloc(44 + mix.length * 2);
wav.write('RIFF');
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(mix.length * 2, 40);
const delay = Math.round(rate * beat * 0.75);
for (let i = 0; i < mix.length; i++) {
  if (i >= delay) mix[i] += mix[i - delay] * 0.13;
  wav.writeInt16LE(Math.round(31000 * Math.tanh(mix[i] * 1.32)), 44 + i * 2);
}
mkdirSync('public/audio', {recursive: true});
writeFileSync('public/audio/wa-theme.wav', wav);
