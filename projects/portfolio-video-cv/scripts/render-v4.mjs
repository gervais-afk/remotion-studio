import {bundle} from '@remotion/bundler';
import {selectComposition, renderMedia} from '@remotion/renderer';
import {existsSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
mkdirSync(path.join(root,'out'),{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public'),onProgress:()=>{}});
for(const [id,name] of [['CV-Mobile','CV_GERVAIS_FR_9x16_V4_SOUS_TITRE.mp4'],['CV-Mobile-Court','CV_GERVAIS_FR_9x16_V4_COURT_SOUS_TITRE.mp4']]){
 const outputLocation=path.join(root,'out',name);
 if(existsSync(outputLocation))throw new Error(`Refus d'écraser ${name}`);
 const composition=await selectComposition({serveUrl,id});
 let last=-1;
 console.log(`${id}: ${composition.durationInFrames} images, audio intégré.`);
 await renderMedia({serveUrl,composition,outputLocation,codec:'h264',crf:19,x264Preset:'fast',audioBitrate:'192k',audioCodec:'aac',pixelFormat:'yuv420p',colorSpace:'bt709',concurrency:2,chromiumOptions:{gl:'angle'},
  onProgress:({progress})=>{const step=Math.floor(progress*10);if(step>last){last=step;console.log(`${id} ${step*10}%`);}}});
 console.log(`EXPORT_OK ${name}`);
 const {execFileSync}=await import('node:child_process');
 execFileSync(process.execPath,[path.join(root,'scripts/check-audio.mjs'),outputLocation],{stdio:'inherit'});
}
