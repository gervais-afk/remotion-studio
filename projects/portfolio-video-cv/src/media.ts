import {getVideoMetadata} from '@remotion/media-utils';
import {staticFile} from 'remotion';
import inventory from './generated/assets.json';
import editPlan from '../public/captures-v2/manifest.json';

export type Clip = {file: string; durationInFrames: number; trimBefore: number};
export type FilmProps = {media: Record<string, Clip>; cut?: 'full' | 'short'};
export const files: string[] = inventory.files;
export const hasAsset = (file: string) => files.includes(file);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function localPath(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const clean = value.replace(/\\/g, '/').replace(/^\/?public\//, '').replace(/^\//, '');
  if (clean.includes('..') || clean.includes(':') || clean.includes('?') || clean.includes('#')) return null;
  const file = /^(captures|captures-v2)\//.test(clean) ? clean : `captures/${clean}`;
  return hasAsset(file) && /\.(webm|mp4)$/i.test(file) ? file : null;
}

// The final capture manifest is not assumed to exist. Unknown fields are ignored.
// Accepted entries: string, {file|src|path, startSeconds?, durationSeconds?}.
function entryFor(key: string): unknown {
  const edits: Record<string, unknown> = editPlan.sources;
  if (isRecord(edits[key])) return edits[key];
  const manifest: unknown = inventory.manifest;
  if (!isRecord(manifest)) return null;
  // Readiness-relative markers are deliberately NOT used as video timestamps.
  for (const container of [manifest.recordings, manifest.clips, manifest.captures, manifest.scenes, manifest]) {
    if (isRecord(container) && key in container) return container[key];
    if (Array.isArray(container)) {
      const entry = container.find((item: unknown) => isRecord(item) && (item.id === key || item.key === key));
      if (entry) return entry;
    }
  }
  return null;
}

const keys = ['desktop-portfolio', 'mobile-portfolio', 'desktop-cv', 'mobile-cv', 'k1', 'archi', 'dataset'];
export async function resolveMedia(): Promise<FilmProps> {
  const resolved = await Promise.all(keys.map(async (key) => {
    const entry = entryFor(key);
    const record = isRecord(entry) ? entry : {};
    const explicit = localPath(typeof entry === 'string' ? entry : record.file ?? record.src ?? record.path);
    const conventional = [`captures/${key}.webm`, `captures/${key}.mp4`].find(hasAsset);
    const file = explicit ?? conventional;
    if (!file) return null;
    try {
      const metadata = await getVideoMetadata(staticFile(file));
      const start = typeof record.startSeconds === 'number' && Number.isFinite(record.startSeconds)
        ? Math.max(0, record.startSeconds) : 0;
      const requested = typeof record.durationSeconds === 'number' && Number.isFinite(record.durationSeconds)
        ? Math.max(0, record.durationSeconds) : metadata.durationInSeconds;
      const duration = Math.floor(Math.min(requested, metadata.durationInSeconds - start) * 30);
      if (duration < 1) return null;
      return [key, {file, durationInFrames: duration, trimBefore: Math.floor(start * 30)}] as const;
    } catch {
      console.warn(`Capture non lisible, emplacement explicite conservé : ${file}`);
      return null;
    }
  }));
  return {media: Object.fromEntries(resolved.filter((item) => item !== null))};
}
