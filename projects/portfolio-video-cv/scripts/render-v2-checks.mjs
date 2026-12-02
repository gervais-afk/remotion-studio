import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';
const root=process.cwd();
mkdirSync('out/stills-v3',{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
for(const id of ['CV-Desktop','CV-Mobile']){
 const composition=await selectComposition({serveUrl,id});
 for(const frame of (process.argv.length > 2 ? process.argv.slice(2).map(Number) : [45,780,1104,1260,1800,2250,3120])){
  await renderStill({serveUrl,composition,frame,output:path.join(root,`out/stills-v3/${id}-${frame}.png`),chromiumOptions:{gl:'angle'},imageFormat:'png'});
  console.log(`OK ${id} ${frame}`);
 }
}
