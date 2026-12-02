import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(root, 'node_modules/@remotion/cli/remotion-cli.js');
mkdirSync(path.join(root, 'out/stills'), {recursive: true});
const frames = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [120, 420, 870, 1260, 1800, 2250, 2760, 3300];
if (frames.some(frame => !Number.isInteger(frame) || frame < 0 || frame >= 3600)) throw new Error('Images attendues : entiers de 0 à 3599.');
for (const composition of ['CV-Desktop', 'CV-Mobile']) {
  for (const frame of frames) {
    const result = spawnSync(process.execPath, [cli, 'still', 'src/index.ts', composition,
      `out/stills/${composition}-${frame}.png`, `--frame=${frame}`], {cwd: root, stdio: 'inherit'});
    if (result.status !== 0) process.exit(result.status ?? 1);
  }
}
