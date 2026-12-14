// Moteur de synthèse Afro-camerounaise partagé — sans banque de sons ni
// téléchargement : kalimba, guitare syncopée, basse ronde, djembé/congas,
// shaker et nappes chaudes, générés en PCM WAV.
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';

export const RATE = 48000;
export const BPM = 104;
export const BEAT = 60 / BPM; // 0.5769 s — groove Afro entraînant
export const BAR = BEAT * 4; // 2.3077 s (mesure 4/4)
export const TAU = Math.PI * 2;

export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const createMix = (seconds) => new Float32Array(Math.round(seconds * RATE));

/** Générateur de bruit déterministe (reproductible à l'identique). */
function noiseGen(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 2 ** 31 - 1;
  };
}

/** Ajoute un son dans le mix à t (secondes), sur `seconds` secondes. */
export function add(mix, at, seconds, fn) {
  const start = Math.round(at * RATE);
  if (seconds <= 0 || start >= mix.length) return;
  const from = start < 0 ? -start : 0;
  const count = Math.min(mix.length - start, Math.ceil(seconds * RATE));
  for (let i = from; i < count; i++) mix[start + i] += fn(i / RATE);
}

/** Kalimba : partielle sinusoïdale, attaque rapide, décroissance chaude. */
export function kalimba(mix, at, midi, level = 0.2, decay = 0.24) {
  const w = TAU * hz(midi);
  add(mix, at, decay * 6, (t) => {
    const env = (1 - Math.exp(-t * 600)) * Math.exp(-t / decay);
    return level * env * (Math.sin(w * t) + 0.45 * Math.sin(2 * w * t) * Math.exp(-t * 6) + 0.18 * Math.sin(3.01 * w * t) * Math.exp(-t * 10));
  });
}

/** Guitare syncopée (highlife/makossa) : harmoniques riches, pluck court. */
export function guitar(mix, at, midi, level = 0.12, decay = 0.3) {
  const w = TAU * hz(midi);
  add(mix, at, decay * 7, (t) => {
    const env = (1 - Math.exp(-t * 900)) * Math.exp(-t / decay);
    const body = Math.sin(w * t) + 0.55 * Math.sin(2 * w * t) + 0.3 * Math.sin(3 * w * t) + 0.16 * Math.sin(4 * w * t);
    return level * env * body;
  });
}

/** Basse ronde : fondamentale pleine + 2e harmonique douce, attaque souple. */
export function bass(mix, at, midi, level = 0.5, decay = 0.4) {
  const w = TAU * hz(midi);
  add(mix, at, decay * 5, (t) => {
    const env = (1 - Math.exp(-t * 90)) * Math.exp(-t / decay);
    return level * env * (Math.sin(w * t) + 0.28 * Math.sin(2 * w * t) * Math.exp(-t * 4) + 0.08 * Math.sin(3 * w * t) * Math.exp(-t * 7));
  });
}

/** Nappe chaude : accord à attaque/release lente, sinusoïdes légèrement détunées. */
export function pad(mix, at, midis, seconds, level = 0.08) {
  const freqs = midis.map(hz);
  add(mix, at, seconds, (t) => {
    const env = Math.min(1, t / 0.6) * Math.min(1, Math.max(0, seconds - t) / 0.5);
    if (env <= 0) return 0;
    let s = 0;
    for (let i = 0; i < freqs.length; i++) {
      const f = freqs[i] * (1 + 0.0022 * Math.sin(TAU * (0.31 + i * 0.07) * t));
      s += Math.sin(TAU * f * t + i) + 0.35 * Math.sin(TAU * f * 2 * t + i * 1.7);
    }
    return level * env * s / freqs.length;
  });
}

/** Djembé : tonalité basse qui tombe + claquette de bruit en attaque. */
export function djembe(mix, at, level = 0.42, tone = 78) {
  const rnd = noiseGen((Math.round(at * 1e4) || 1) >>> 0);
  let prev = 0;
  add(mix, at, 0.36, (t) => {
    const low = Math.sin(TAU * (tone * t + 2.2 * (1 - Math.exp(-38 * t)))) * Math.exp(-13 * t);
    const n = rnd();
    const hp = n - prev;
    prev = n;
    return level * (0.75 * low + 0.5 * hp * Math.exp(-55 * t));
  });
}

/** Conga / tono : médium chantant + transient de bruit. */
export function conga(mix, at, level = 0.2, midi = 57) {
  const w = TAU * hz(midi);
  const rnd = noiseGen((Math.round(at * 1e4) + 7) >>> 0);
  let prev = 0;
  add(mix, at, 0.3, (t) => {
    const env = (1 - Math.exp(-t * 700)) * Math.exp(-t * 11);
    const n = rnd();
    const hp = n - prev;
    prev = n;
    return level * env * (0.7 * Math.sin(w * t + 1.4 * (1 - Math.exp(-55 * t))) + 0.45 * hp);
  });
}

/** Shaker : bruit haute fréquence court, accentué sur les contretemps. */
export function shaker(mix, at, level = 0.1, decay = 0.05) {
  const rnd = noiseGen((Math.round(at * 1e5) + 13) >>> 0);
  let prev = 0;
  add(mix, at, decay * 8, (t) => {
    const n = rnd();
    const hp = n - prev;
    prev = n;
    return level * hp * (1 - Math.exp(-t * 800)) * Math.exp(-t / decay);
  });
}

/** Swell de bruit : montée émotionnelle vers un temps fort. */
export function swell(mix, at, seconds, level = 0.26) {
  const rnd = noiseGen((Math.round(at * 1e3) + 29) >>> 0);
  let prev = 0;
  add(mix, at, seconds, (t) => {
    const n = rnd();
    const hp = n - prev;
    prev = n;
    const env = (t / seconds) ** 2 * Math.min(1, (seconds - t) * 8);
    return level * hp * env;
  });
}

/** Écho court d'un temps (feedback discret), avant normalisation. */
export function echo(mix, timeSec, feedback = 0.12) {
  const d = Math.round(timeSec * RATE);
  for (let i = d; i < mix.length; i++) mix[i] += mix[i - d] * feedback;
}

/** Fondu de fin (zéro cliquetis) sur les dernières `seconds` secondes. */
export function fadeOut(mix, seconds = 0.3) {
  const n = Math.min(Math.round(seconds * RATE), mix.length);
  for (let i = 0; i < n; i++) mix[mix.length - n + i] *= 1 - i / n;
}

/** Écriture WAV PCM mono 16 bits avec soft-clip. */
export function writeWav(path, mix) {
  const wav = Buffer.alloc(44 + mix.length * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(mix.length * 2, 40);
  for (let i = 0; i < mix.length; i++) {
    wav.writeInt16LE(Math.round(30500 * Math.tanh(mix[i] * 1.25)), 44 + i * 2);
  }
  mkdirSync(dirname(path), {recursive: true});
  writeFileSync(path, wav);
}

/** Accords du projet : basse + triade (registres chauds). */
export const CHORDS = {
  D: [38, 54, 57, 62],
  A: [33, 52, 57, 61],
  Bm: [35, 54, 59, 62],
  G: [31, 55, 59, 62],
};
