import {mkdir, writeFile} from 'node:fs/promises';
// A quiet, deterministic noise swell at each act boundary, 48 kHz mono PCM.
const rate = 48000, length = 139 * rate, samples = Buffer.alloc(length * 2);
let seed = 1937;
for (const t of [10, 25, 60, 100, 138]) {
  const start = Math.round((t - 0.25) * rate), count = Math.round(0.6 * rate);
  let filtered = 0;
  for (let i = 0; i < count; i++) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    filtered = filtered * 0.92 + ((seed / 2147483648) - 1) * 0.08;
    const envelope = Math.sin(Math.PI * i / count) ** 2;
    samples.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(filtered * envelope * 17000))), (start + i) * 2);
  }
}
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + samples.length, 4); header.write('WAVEfmt ', 8);
header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
header.writeUInt32LE(rate, 24); header.writeUInt32LE(rate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
header.write('data', 36); header.writeUInt32LE(samples.length, 40);
await mkdir('public/audio', {recursive: true});
await writeFile('public/audio/sfx-transitions.wav', Buffer.concat([header, samples]));
console.log('public/audio/sfx-transitions.wav');
