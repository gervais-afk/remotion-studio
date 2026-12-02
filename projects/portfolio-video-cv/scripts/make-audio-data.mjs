// Per-frame audio envelope of the final mix + locally synthesized SFX. Deterministic, no network.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 30;

function readWav(file) {
  const b = readFileSync(file);
  let o = 12, fmt = null, data = null;
  while (o < b.length) {
    const id = b.toString('ascii', o, o + 4), size = b.readUInt32LE(o + 4);
    if (id === 'fmt ') fmt = {channels: b.readUInt16LE(o + 10), rate: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22)};
    if (id === 'data') data = {offset: o + 8, size};
    o += 8 + size + (size % 2);
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error('WAV PCM 16 bits attendu');
  return {b, ...fmt, ...data};
}

// 1. Envelope: RMS (dB) per video frame, normalized 0..1 between -50 dB and peak frame.
const wav = readWav(path.join(root, 'public/audio/mix-final.wav'));
const frameBytes = wav.channels * 2;
const total = wav.size / frameBytes;
const perVideoFrame = wav.rate / FPS;
const rms = [];
for (let f = 0; f * perVideoFrame < total; f++) {
  let sum = 0, n = 0;
  const start = Math.floor(f * perVideoFrame), end = Math.min(total, Math.floor((f + 1) * perVideoFrame));
  for (let i = start; i < end; i++) {
    let v = 0;
    for (let c = 0; c < wav.channels; c++) v += wav.b.readInt16LE(wav.offset + i * frameBytes + c * 2) / 32768;
    v /= wav.channels; sum += v * v; n++;
  }
  rms.push(20 * Math.log10(Math.sqrt(sum / Math.max(1, n)) + 1e-9));
}
const max = Math.max(...rms);
const env = rms.map((db) => Math.max(0, Math.min(1, (db + 50) / (max + 50))));
// Light smoothing (attack fast, release slow) so visuals breathe instead of flicker.
const smooth = [];
let s = 0;
for (const v of env) { s = v > s ? s + (v - s) * 0.6 : s + (v - s) * 0.12; smooth.push(Number(s.toFixed(3))); }
writeFileSync(path.join(root, 'src/generated/audio-envelope.json'), JSON.stringify({fps: FPS, values: smooth}) + '\n');
console.log(`Enveloppe audio : ${smooth.length} frames, pic ${max.toFixed(1)} dBFS.`);

// 2. SFX: seeded noise, filtered + enveloped. Mono 48 kHz 16-bit.
let seed = 1337;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
function writeMono(name, samples) {
  const rate = 48000, data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  mkdirSync(path.join(root, 'public/audio/sfx'), {recursive: true});
  writeFileSync(path.join(root, 'public/audio/sfx', name), Buffer.concat([h, data]));
}
const R = 48000;
// Whoosh: band-passed noise whose cutoff sweeps up then down, bell envelope.
{
  const len = Math.floor(R * 0.9), out = new Float32Array(len);
  let lp = 0, lp2 = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const cutoff = 0.02 + 0.22 * Math.sin(Math.PI * t) ** 2;
    const n = rand();
    lp += (n - lp) * cutoff; lp2 += (lp - lp2) * cutoff;
    const env = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 2;
    out[i] = (lp - lp2 * 0.6) * env * 1.8;
  }
  writeMono('whoosh.wav', out);
}
// Soft impact: low sine drop + short noise click, exponential decay.
{
  const len = Math.floor(R * 1.1), out = new Float32Array(len);
  let phase = 0, lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / R;
    const f = 48 + 70 * Math.exp(-t * 18);
    phase += (2 * Math.PI * f) / R;
    lp += (rand() - lp) * 0.08;
    out[i] = Math.sin(phase) * Math.exp(-t * 4.2) * 0.8 + lp * Math.exp(-t * 40) * 0.5;
  }
  writeMono('impact.wav', out);
}
// Tick: tiny glassy blip for counters / list reveals.
{
  const len = Math.floor(R * 0.25), out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / R;
    out[i] = (Math.sin(2 * Math.PI * 1760 * t) * 0.5 + Math.sin(2 * Math.PI * 2640 * t) * 0.25) * Math.exp(-t * 30);
  }
  writeMono('tick.wav', out);
}
console.log('SFX locaux : whoosh.wav, impact.wav, tick.wav');
