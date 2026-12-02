import {readdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
async function walk(dir) {
  const entries = await readdir(dir, {withFileTypes: true});
  const nested = await Promise.all(entries.map(async (entry) => {
    const absolute = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(absolute) : [path.relative(publicDir, absolute).split(path.sep).join('/')];
  }));
  return nested.flat().sort();
}
const files = await walk(publicDir);
let manifest = null;
if (files.includes('captures/manifest.json')) {
  try {
    manifest = JSON.parse(await readFile(path.join(publicDir, 'captures/manifest.json'), 'utf8'));
  } catch (error) {
    console.warn('Manifest illisible : fichiers conventionnels seulement.', error.message);
  }
}
await writeFile(path.join(root, 'src/generated/assets.json'), JSON.stringify({files, manifest}, null, 2) + '\n');
console.log(`Inventaire local : ${files.length} fichiers. Aucun média distant.`);
