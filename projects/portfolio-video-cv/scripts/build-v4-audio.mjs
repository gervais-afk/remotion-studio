// V4 soundtrack: original tech-cinematic score composed locally (no samples, no API),
// arranged on the film's chapters, mixed with the existing normalized narration.
// Outputs, for the full film and the 45–60 s social cut:
//   public/audio/v4/{music,mix}-{full,short}.wav
//   src/generated/timeline-{full,short}.json (scenes, cues, envelopes, beat grid)
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = 48000, FPS = 30;
const BEAT_FRAMES = 16;                 // 112.5 BPM → exactly 16 video frames per beat
const BEAT = BEAT_FRAMES / FPS;         // 0.5333 s
const BAR = BEAT * 4;
const narration = JSON.parse(readFileSync(path.join(root, 'src/generated/narration.json'), 'utf8'));
narration.cues.forEach((c, i) => { c.id = i; });

// ---------------------------------------------------------------- timelines
function fullTimeline() {
  return {name: 'full', durationInFrames: narration.durationInFrames,
    scenes: narration.scenes.map((s) => ({...s})), cues: narration.cues.map((c) => ({...c}))};
}
function shortTimeline() {
  const plan = [
    {id: 'intro', label: 'Rencontre', cues: [0, 1], lead: 0.45, min: 0},
    {id: 'k1', label: 'K1-MathInfo', cues: [7, 8], lead: 0.6, min: 0},
    {id: 'archi', label: 'Archi Cam AI', cues: [10], lead: 0.6, min: 8},
    {id: 'dataset', label: 'Dataset Automator', cues: [12, 13], lead: 0.6, min: 0},
    {id: 'contacts', label: 'Échangeons', cues: [18, 19], lead: 0.6, min: 0, tail: 2.2},
  ];
  const scenes = [], cues = [];
  let t = 0;
  for (const p of plan) {
    let c = t + p.lead;
    for (const id of p.cues) {
      const src = narration.cues[id];
      cues.push({...src, start: Number(c.toFixed(6)), end: Number((c + src.durationSeconds).toFixed(6))});
      c += src.durationSeconds + 0.45;
    }
    let len = Math.max(p.min, c - 0.45 + (p.tail ?? 0.75) - t);
    // Snap every chapter to a whole number of half-bars so cuts land on the downbeat.
    const half = BEAT * 2;
    len = Math.ceil(len / half) * half;
    scenes.push({id: p.id, label: p.label, start: Number(t.toFixed(6)), end: Number((t + len).toFixed(6))});
    t += len;
  }
  return {name: 'short', durationInFrames: Math.round(t * FPS), scenes, cues};
}

// ---------------------------------------------------------------- dsp helpers
let seed = 20251117;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

function readMono(file) {
  const b = readFileSync(file);
  let o = 12, fmt, data;
  while (o < b.length) {
    const id = b.toString('ascii', o, o + 4), size = b.readUInt32LE(o + 4);
    if (id === 'fmt ') fmt = {ch: b.readUInt16LE(o + 10), rate: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22)};
    if (id === 'data') data = {off: o + 8, size};
    o += 8 + size + (size % 2);
  }
  if (fmt.rate !== R || fmt.bits !== 16) throw new Error(`${file}: 48 kHz 16 bits attendu`);
  const n = data.size / 2 / fmt.ch, out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = b.readInt16LE(data.off + i * 2 * fmt.ch) / 32768;
  return out;
}
function writeStereo(file, L, Rr) {
  const n = L.length, data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), i * 4);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, Rr[i])) * 32767), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(R, 24);
  h.writeUInt32LE(R * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  mkdirSync(path.dirname(file), {recursive: true});
  writeFileSync(file, Buffer.concat([h, data]));
}

// Integrated loudness, ITU-R BS.1770 (K-weighting + gating), stereo.
function lufs(L, Rr) {
  const kw = (x) => {
    const y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    const [b0, b1, b2, a1, a2] = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585];
    for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
    x1 = x2 = y1 = y2 = 0;
    const [c1, c2] = [-1.99004745483398, 0.99007225036621];
    for (let i = 0; i < y.length; i++) { const v = y[i] - 2 * x1 + x2 - c1 * y1 - c2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; y[i] = v; }
    return y;
  };
  const a = kw(L), b = kw(Rr), block = Math.round(0.4 * R), hop = Math.round(0.1 * R), ms = [];
  for (let s = 0; s + block <= a.length; s += hop) {
    let sum = 0; for (let i = s; i < s + block; i++) sum += a[i] * a[i] + b[i] * b[i];
    ms.push(sum / block);
  }
  const loud = (z) => -0.691 + 10 * Math.log10(z);
  const abs = ms.filter((z) => loud(z) > -70);
  const rel = loud(abs.reduce((s, z) => s + z, 0) / abs.length) - 10;
  const gated = abs.filter((z) => loud(z) > rel);
  return loud(gated.reduce((s, z) => s + z, 0) / gated.length);
}

// Look-ahead peak limiter (sample peak; ceiling leaves headroom for AAC).
function limit(L, Rr, ceiling) {
  const n = L.length, look = Math.round(0.005 * R), rel = 1 / (0.08 * R);
  const need = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(Rr[i])); need[i] = p > ceiling ? ceiling / p : 1; }
  // g[i] = min(need[i .. i+look]) via a monotonic deque scanning forward.
  const g = new Float32Array(n), dq = new Int32Array(n);
  let h = 0, t = 0;
  for (let j = 0; j < n + look; j++) {
    if (j < n) { while (t > h && need[dq[t - 1]] >= need[j]) t--; dq[t++] = j; }
    const i = j - look;
    if (i < 0) continue;
    while (t > h && dq[h] < i) h++;
    g[i] = t > h ? need[dq[h]] : 1;
  }
  let cur = 1;
  for (let i = 0; i < n; i++) { cur = g[i] < cur ? g[i] : Math.min(g[i], cur + rel); L[i] *= cur; Rr[i] *= cur; }
}

// ---------------------------------------------------------------- the score
const CHORDS = [ // D minor: i – VI – III – VII
  {root: 38, tones: [50, 53, 57, 62]},
  {root: 34, tones: [46, 50, 53, 58]},
  {root: 41, tones: [53, 57, 60, 65]},
  {root: 36, tones: [48, 52, 55, 60]},
];
const ARCHI_CHORDS = [CHORDS[0], CHORDS[3], CHORDS[1], CHORDS[2]];
// Section energy per chapter.
const STYLE = {
  intro: {kick: 0, hat: 0, clap: 0, bass: 0.4, pad: 1, arp: 0.7},
  parcours: {kick: 0.5, hat: 0.35, clap: 0, bass: 0.7, pad: 1, arp: 0.55},
  portfolio: {kick: 1, hat: 0.6, clap: 0.6, bass: 0.9, pad: 0.8, arp: 0.8},
  k1: {kick: 1, hat: 1, clap: 1, bass: 1, pad: 0.7, arp: 1, lead: 1},
  archi: {kick: 1, hat: 0.8, clap: 1, bass: 1, pad: 0.8, arp: 0.8, chords: ARCHI_CHORDS},
  dataset: {kick: 1, hat: 1, hat16: true, clap: 1, bass: 1, pad: 0.6, arp: 1},
  cv: {kick: 0, hat: 0.3, clap: 0, bass: 0.5, pad: 1, arp: 0.6},
  contacts: {kick: 1, hat: 0.8, clap: 1, bass: 1, pad: 1, arp: 0.9, lead: 0.8},
};

function compose(tl) {
  const n = Math.ceil((tl.durationInFrames / FPS) * R) + R;
  const dry = [new Float32Array(n), new Float32Array(n)];   // drums
  const pump = [new Float32Array(n), new Float32Array(n)];  // bass + pad, side-chained to the kick
  const send = [new Float32Array(n), new Float32Array(n)];  // reverb send
  const kicks = [];                                          // kick times (s) for the side-chain + visuals
  const put = (bus, at, sig, gain, pan = 0, rev = 0) => {
    const a = Math.round(at * R), gl = gain * Math.sqrt((1 - pan) / 2), gr = gain * Math.sqrt((1 + pan) / 2);
    for (let i = 0; i < sig.length && a + i < n; i++) {
      if (a + i < 0) continue;
      bus[0][a + i] += sig[i] * gl; bus[1][a + i] += sig[i] * gr;
      if (rev) { send[0][a + i] += sig[i] * gl * rev; send[1][a + i] += sig[i] * gr * rev; }
    }
  };
  const kick = () => { const len = Math.round(0.42 * R), s = new Float32Array(len); let ph = 0;
    for (let i = 0; i < len; i++) { const t = i / R; const f = 46 + 120 * Math.exp(-t * 28); ph += 2 * Math.PI * f / R;
      s[i] = Math.sin(ph) * Math.exp(-t * 7.5) * (1 - Math.exp(-t * 900)) + (i < 90 ? rnd() * 0.25 * (1 - i / 90) : 0); }
    return s; };
  const clap = () => { const len = Math.round(0.28 * R), s = new Float32Array(len); let lp = 0, hp = 0;
    for (let i = 0; i < len; i++) { const t = i / R; const burst = [0, 0.011, 0.022].reduce((e, o) => e + (t >= o ? Math.exp(-(t - o) * (o === 0.022 ? 18 : 140)) : 0), 0);
      const x = rnd(); lp += (x - lp) * 0.35; hp = x - lp; s[i] = hp * burst * 0.5; }
    return s; };
  const hat = (open) => { const len = Math.round((open ? 0.16 : 0.05) * R), s = new Float32Array(len); let lp = 0;
    for (let i = 0; i < len; i++) { const x = rnd(); lp += (x - lp) * 0.6; s[i] = (x - lp) * Math.exp(-(i / R) * (open ? 22 : 75)); }
    return s; };
  const pluck = (m, dur, bright) => { const len = Math.round(dur * R), s = new Float32Array(len), f = mtof(m); let ph = 0, lp = 0;
    for (let i = 0; i < len; i++) { const t = i / R; ph = (ph + f / R) % 1; const saw = 2 * ph - 1;
      const cut = 0.03 + bright * 0.25 * Math.exp(-t * 18); lp += (saw - lp) * cut;
      s[i] = lp * Math.exp(-t * 6) * (1 - Math.exp(-t * 2000)); }
    return s; };
  const padNote = (m, dur) => { const len = Math.round(dur * R), s = new Float32Array(len); const ph = [0, 0, 0], det = [0.995, 1, 1.006]; let lp = 0, lp2 = 0;
    for (let i = 0; i < len; i++) { const t = i / R; let v = 0;
      for (let k = 0; k < 3; k++) { ph[k] = (ph[k] + mtof(m) * det[k] / R) % 1; v += 2 * ph[k] - 1; }
      lp += (v / 3 - lp) * 0.06; lp2 += (lp - lp2) * 0.06;
      s[i] = lp2 * Math.min(1, t / 0.5) * Math.min(1, (dur - t) / 0.7); }
    return s; };
  const bassNote = (m, dur) => { const len = Math.round(dur * R), s = new Float32Array(len); let ph = 0, lp = 0;
    for (let i = 0; i < len; i++) { const t = i / R; ph = (ph + mtof(m) / R) % 1;
      const v = Math.sin(2 * Math.PI * ph) + 0.35 * (2 * ph - 1); lp += (v - lp) * 0.12;
      s[i] = lp * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.02); }
    return s; };
  const riser = (dur) => { const len = Math.round(dur * R), s = new Float32Array(len); let lp = 0;
    for (let i = 0; i < len; i++) { const u = i / len; lp += (rnd() - lp) * (0.01 + 0.5 * u * u); s[i] = lp * u * u * 1.6; }
    return s; };
  const impact = () => { const len = Math.round(2.6 * R), s = new Float32Array(len); let ph = 0, lp = 0;
    for (let i = 0; i < len; i++) { const t = i / R; const f = 32 + 90 * Math.exp(-t * 9); ph += 2 * Math.PI * f / R;
      lp += (rnd() - lp) * 0.2;
      s[i] = Math.sin(ph) * Math.exp(-t * 2.2) * 0.9 + lp * Math.exp(-t * 3.2) * 0.7 + rnd() * Math.exp(-t * 30) * 0.3; }
    return s; };

  const K = kick(), C = clap(), H = hat(false), HO = hat(true), IMP = impact();
  const end = tl.durationInFrames / FPS;
  tl.scenes.forEach((scene, si) => {
    const st = STYLE[scene.id], chords = st.chords ?? CHORDS;
    const s0 = scene.start, s1 = scene.end;
    const isLast = si === tl.scenes.length - 1;
    const stopDrums = isLast ? s1 - 3.2 : s1;  // final chord rings out alone
    // Impact on every cut (and the hook at 0.13 s), riser into the next chapter.
    put(dry, si === 0 ? 4 / FPS : s0, IMP, si === 0 ? 0.9 : 0.75, 0, 0.35);
    if (!isLast) { const d = Math.min(BAR, (s1 - s0) * 0.5); put(send, s1 - d, riser(d), 0.5); put(dry, s1 - d, riser(d), 0.22); }
    for (let b = 0; s0 + b * BEAT < s1 - 1e-6; b++) {
      const t = s0 + b * BEAT, bar = Math.floor(b / 4), beatInBar = b % 4, ch = chords[bar % 4];
      const drums = t < stopDrums && !(si === 0 && t < 0.9);
      // Kick: four-on-the-floor, or half-time.
      if (drums && st.kick && (st.kick >= 1 || beatInBar % 2 === 0)) { put(dry, t, K, 0.95 * Math.max(st.kick, 0.8)); kicks.push(t); }
      if (drums && st.clap && beatInBar % 2 === 1) put(dry, t, C, 0.55 * st.clap, 0.05, 0.25);
      if (drums && st.hat) {
        put(dry, t + BEAT / 2, b % 8 === 7 ? HO : H, 0.22 * st.hat, 0.25);
        if (st.hat16) { put(dry, t + BEAT / 4, H, 0.1, -0.3); put(dry, t + BEAT * 3 / 4, H, 0.1, -0.3); }
      }
      // Bass: off-beat eighths on the root (classic pumping drive).
      if (st.bass && t < (isLast ? end : s1)) {
        put(pump, t + BEAT / 2, bassNote(ch.root + 12, BEAT * 0.45), 0.32 * st.bass);
        if (st.kick >= 1) put(pump, t, bassNote(ch.root, BEAT * 0.3), 0.22 * st.bass);
      }
      // Pad: one chord per bar.
      if (beatInBar === 0 && st.pad) {
        const dur = Math.min(BAR + 0.4, (isLast ? end : s1) - t + 0.3);
        if (dur > 0.3) ch.tones.forEach((m, k) => put(pump, t, padNote(m, dur), 0.07 * st.pad, (k - 1.5) * 0.35, 0.5));
      }
      // Arp: sixteenth notes through the chord.
      if (st.arp && t < stopDrums + (isLast ? 0 : 0)) {
        for (let k = 0; k < 4; k++) {
          const step = b * 4 + k, tone = ch.tones[[0, 2, 1, 3, 2, 1, 3, 2][step % 8]] + 12;
          put(dry, t + k * BEAT / 4, pluck(tone, 0.32, 0.6 + 0.4 * st.arp), 0.085 * st.arp, step % 2 ? 0.4 : -0.4, 0.4);
        }
      }
      // Lead motif on the drops: a simple rising call every 2 bars.
      if (st.lead && beatInBar === 0 && bar % 2 === 0 && t < stopDrums) {
        [[0, 74, 0.5], [0.75, 77, 0.25], [1.0, 76, 0.5], [1.5, 72, 1.2]].forEach(([o, m, d]) => {
          if (t + o * BEAT * 2 < stopDrums) put(dry, t + o * BEAT * 2, pluck(m + (bar % 4 === 2 ? -2 : 0), d * BEAT * 2, 1), 0.07 * st.lead, 0.1, 0.55);
        });
      }
    }
    if (isLast) { // final sustained chord + impact
      const t = stopDrums;
      put(dry, t, IMP, 0.6, 0, 0.5);
      CHORDS[0].tones.concat([38, 74]).forEach((m, k) => put(pump, t, padNote(m, end - t + 0.2), 0.08, (k - 2) * 0.3, 0.6));
    }
  });

  // Side-chain pump on bass + pads from the kick schedule.
  const sc = new Float32Array(n).fill(1);
  for (const k of kicks) { const a = Math.round(k * R); for (let i = 0; i < 0.28 * R && a + i < n; i++) sc[a + i] = Math.min(sc[a + i], 1 - 0.65 * Math.exp(-(i / R) * 9)); }
  // Schroeder reverb on the send bus.
  const reverb = (x, off) => { const y = new Float32Array(n);
    const combs = [1557, 1617, 1491, 1422].map((d) => ({d: d + off, buf: new Float32Array(d + off), i: 0, lp: 0}));
    const aps = [225, 556].map((d) => ({d, buf: new Float32Array(d), i: 0}));
    for (let i = 0; i < n; i++) { let s = 0;
      for (const c of combs) { const o = c.buf[c.i]; c.lp += (o - c.lp) * 0.4; c.buf[c.i] = x[i] + c.lp * 0.82; c.i = (c.i + 1) % c.d; s += o; }
      s *= 0.25;
      for (const a of aps) { const o = a.buf[a.i]; const v = -s + o; a.buf[a.i] = s + o * 0.5; a.i = (a.i + 1) % a.d; s = v; }
      y[i] = s; }
    return y; };
  const wl = reverb(send[0], 0), wr = reverb(send[1], 23);
  const L = new Float32Array(n), Rr = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    L[i] = Math.tanh((dry[0][i] + pump[0][i] * sc[i] + wl[i] * 0.35) * 1.1);
    Rr[i] = Math.tanh((dry[1][i] + pump[1][i] * sc[i] + wr[i] * 0.35) * 1.1);
  }
  // Fades.
  const total = Math.round(end * R);
  for (let i = 0; i < n; i++) { const g = i >= total ? 0 : Math.min(1, (total - i) / (1.2 * R)); L[i] *= g; Rr[i] *= g; }
  return {L: L.subarray(0, total), R: Rr.subarray(0, total), kicks};
}

// ---------------------------------------------------------------- mix
function build(tl) {
  const music = compose(tl);
  const n = music.L.length;
  const voice = new Float32Array(n), duck = new Float32Array(n).fill(1);
  for (const cue of tl.cues) {
    const file = path.join(root, 'public/audio/normalized', path.basename(cue.file));
    const v = readMono(file), a = Math.round(cue.start * R);
    for (let i = 0; i < v.length && a + i < n; i++) voice[a + i] += v[i];
    const att = Math.round(0.12 * R), rel = Math.round(0.45 * R), low = 0.42; // ≈ −7.5 dB under the voice
    for (let i = Math.max(0, a - att); i < Math.min(n, a + v.length + rel); i++) {
      const g = i < a ? 1 - (1 - low) * ((i - (a - att)) / att) : i < a + v.length ? low : low + (1 - low) * ((i - a - v.length) / rel);
      duck[i] = Math.min(duck[i], g);
    }
  }
  // Music stem level: bring it to −20 LUFS before ducking so the voice stays on top.
  const mg = 10 ** ((-20 - lufs(music.L, music.R)) / 20);
  const L = new Float32Array(n), Rr = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = voice[i] * 1.0 + music.L[i] * mg * duck[i]; Rr[i] = voice[i] * 1.0 + music.R[i] * mg * duck[i]; }
  const gain = 10 ** ((-14 - lufs(L, Rr)) / 20);  // social-media loudness target
  for (let i = 0; i < n; i++) { L[i] *= gain; Rr[i] *= gain; }
  limit(L, Rr, 0.84);
  const final = lufs(L, Rr);
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i]));

  // Per-frame envelopes for the visuals.
  const frames = tl.durationInFrames, per = R / FPS, voiceEnv = [], beatEnv = [];
  let vmax = 1e-9; const vr = [];
  for (let f = 0; f < frames; f++) { let s = 0; const a = Math.floor(f * per), b = Math.min(n, Math.floor((f + 1) * per));
    for (let i = a; i < b; i++) s += voice[i] * voice[i]; const r = Math.sqrt(s / Math.max(1, b - a)); vr.push(r); vmax = Math.max(vmax, r); }
  let sm = 0; for (const r of vr) { const v = clamp01(r / vmax * 1.6); sm = v > sm ? sm + (v - sm) * 0.6 : sm + (v - sm) * 0.15; voiceEnv.push(Number(sm.toFixed(3))); }
  for (let f = 0; f < frames; f++) { const t = f / FPS; let last = -9; for (const k of music.kicks) { if (k <= t + 1e-6) last = k; else break; }
    beatEnv.push(Number(Math.exp(-(t - last) * 7).toFixed(3))); }

  const rel = `audio/v4/mix-${tl.name}.wav`;
  writeStereo(path.join(root, 'public', rel), L, Rr);
  writeStereo(path.join(root, `public/audio/v4/music-${tl.name}.wav`), music.L.map((x) => x * mg), music.R.map((x) => x * mg));
  writeFileSync(path.join(root, `src/generated/timeline-${tl.name}.json`), JSON.stringify({
    name: tl.name, fps: FPS, beatFrames: BEAT_FRAMES, durationInFrames: frames, soundtrack: rel,
    scenes: tl.scenes, cues: tl.cues, voiceEnv, beatEnv,
  }) + '\n');
  console.log(`${tl.name}: ${(frames / FPS).toFixed(2)} s, ${tl.scenes.length} chapitres, ${music.kicks.length} kicks, ${final.toFixed(1)} LUFS, pic ${(20 * Math.log10(peak)).toFixed(2)} dBFS`);
}

build(fullTimeline());
build(shortTimeline());
writeFileSync(path.join(root, 'public/audio/v4/provenance.json'), JSON.stringify({
  type: 'Original procedural composition (Node, scripts/build-v4-audio.mjs)', externalSamples: false, externalApiCalls: 0,
  bpm: 112.5, key: 'D minor', narration: 'Existing normalized sentences reused unchanged; no new TTS call',
  loudnessTarget: '-14 LUFS integrated, sample-peak limited at -1.5 dBFS',
}, null, 2) + '\n');
