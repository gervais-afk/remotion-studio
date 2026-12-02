import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out', 'qa');
fs.mkdirSync(OUT, { recursive: true });

const FRAMES = [
  [52, '01a_s1_croquis_f3.png'],
  [208, '01b_s1_blueprint_verandas.png'],
  [270, '01c_s1_3d_verandas.png'],
  [470, '02_s2_editeur_rplus1.png'],
  [680, '03a_s3_veo_croquis_3d.png'],
  [815, '03b_s3_veo_facade.png'],
  [945, '03c_s3_visite_solaire.png'],
  [1105, '04a_s4_wipe_fidelite.png'],
  [1265, '04b_s4_seedance_galerie.png'],
  [1520, '05_s5_devis_planche_f3.png'],
  [1825, '06a_s6_portail_validation.png'],
  [1980, '06b_s6_outro.png'],
];

const serveUrl = await bundle({
  entryPoint: path.join(ROOT, 'src', 'index.ts'),
  onProgress: () => {},
});

const composition = await selectComposition({
  serveUrl,
  id: 'ArchiCamPresentation',
});

for (const [frame, name] of FRAMES) {
  const output = path.join(OUT, name);
  await renderStill({
    composition,
    serveUrl,
    frame,
    output,
  });
  console.log(`QA STILL OK [${frame}] -> ${name}`);
}
