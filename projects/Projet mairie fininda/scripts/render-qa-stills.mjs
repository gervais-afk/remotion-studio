import {mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const cli = resolve(dirname(require.resolve('@remotion/cli/package.json')), 'remotion-cli.js');
const output = resolve(project, 'out/qa');
const cases = [
  ['master-hook', 'Master16x9', 225],
  ['master-map', 'Master16x9', 675],
  ['master-services', 'Master16x9', 825],
  ['master-opportunities', 'Master16x9', 1875],
  ['master-sovereignty', 'Master16x9', 3075],
  ['master-infrastructure', 'Master16x9', 3675],
  ['master-finale', 'Master16x9', 4275],
  ['master-vote', 'Master16x9', 4725],
  ['vertical-master', 'Capsule9x16', 75],
  ['vertical-water', 'CapsuleEauSante', 225],
  ['vertical-conclusion', 'CapsuleConclusion', 75],
  ['vertical-conclusion-en', 'CapsuleConclusion', 675, 'en'],
];
const quick = process.argv.includes('--quick');
const selected = quick ? cases.filter(([name]) => ['master-services', 'vertical-conclusion-en'].includes(name)) : cases;
await mkdir(output, {recursive: true});
for (const [name, composition, frame, lang = 'fr'] of selected) {
  const args = [cli, 'still', 'src/index.ts', composition, resolve(output, `${name}.png`), `--frame=${frame}`, `--props=${JSON.stringify({lang})}`];
  if (process.env.REMOTION_BROWSER_EXECUTABLE) args.push(`--browser-executable=${process.env.REMOTION_BROWSER_EXECUTABLE}`);
  console.log(`\nQA ${name}: ${composition} frame ${frame} (${lang})`);
  const result = spawnSync(process.execPath, args, {cwd: project, stdio: 'inherit', env: process.env});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`\nQA stills: ${output}`);
