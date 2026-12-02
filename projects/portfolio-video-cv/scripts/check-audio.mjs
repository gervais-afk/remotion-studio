// Fails loudly if an export has no audible audio or a player-hostile pixel format.
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import {readFileSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'node_modules/@remotion/compositor-win32-x64-msvc');
const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/check-audio.mjs <video.mp4>');
const probe = JSON.parse(execFileSync(path.join(bin, 'ffprobe.exe'), ['-v', 'error', '-show_streams', '-of', 'json', file]).toString());
const audio = probe.streams.find((s) => s.codec_type === 'audio');
const video = probe.streams.find((s) => s.codec_type === 'video');
// Remotion's bundled ffmpeg has no raw PCM muxer: decode to a temporary WAV and read its data chunk.
const tmp = path.join(os.tmpdir(), `check-audio-${process.pid}.wav`);
execFileSync(path.join(bin, 'ffmpeg.exe'), ['-v', 'error', '-y', '-i', file, '-vn', '-ac', '1', '-ar', '8000', '-c:a', 'pcm_s16le', tmp]);
const wav = readFileSync(tmp); rmSync(tmp);
let o = 12; while (wav.toString('ascii', o, o + 4) !== 'data') o += 8 + wav.readUInt32LE(o + 4);
const pcm = wav.subarray(o + 8, o + 8 + wav.readUInt32LE(o + 4));
let sum = 0, peak = 0;
for (let i = 0; i < pcm.length; i += 2) { const v = pcm.readInt16LE(i) / 32768; sum += v * v; peak = Math.max(peak, Math.abs(v)); }
const rmsDb = 20 * Math.log10(Math.sqrt(sum / (pcm.length / 2)) + 1e-12);
const report = {file: path.basename(file), audioCodec: audio?.codec_name, channels: audio?.channels, sampleRate: audio?.sample_rate,
  pixFmt: video?.pix_fmt, rmsDbfs: Number(rmsDb.toFixed(1)), peak: Number(peak.toFixed(3))};
console.log(JSON.stringify(report));
const errors = [];
if (!audio) errors.push('aucune piste audio');
if (rmsDb < -40) errors.push(`audio quasi muet (${rmsDb.toFixed(1)} dBFS)`);
if (video?.pix_fmt !== 'yuv420p') errors.push(`pix_fmt ${video?.pix_fmt} (yuv420p attendu)`);
if (errors.length) { console.error('CHECK_AUDIO_FAIL: ' + errors.join(', ')); process.exit(1); }
console.log('CHECK_AUDIO_OK');
