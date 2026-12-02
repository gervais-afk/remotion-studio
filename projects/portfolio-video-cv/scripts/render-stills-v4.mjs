// Usage: node scripts/render-stills-v4.mjs <CompositionId> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const [id, ...frames] = process.argv.slice(2);
mkdirSync('out/stills-v4', {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id});
for (const f of frames.map(Number)) {
  await renderStill({serveUrl, composition, frame: f, output: path.join(root, `out/stills-v4/${id}-${f}.jpg`), imageFormat: 'jpeg', jpegQuality: 80, chromiumOptions: {gl: 'angle'}, scale: 0.5});
  console.log(`OK ${id} ${f}`);
}
