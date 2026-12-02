"""Full export decode and technical audio checks; sampled visual review only."""
from pathlib import Path
import hashlib,json,subprocess
import imageio_ffmpeg
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'out';QA=OUT/'qa-v2';QA.mkdir(exist_ok=True)
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
timeline=json.loads((ROOT/'src/generated/narration.json').read_text(encoding='utf-8'))
report=[]
for fmt,size in [('16x9',(1920,1080)),('9x16',(1080,1920))]:
 file=OUT/f'CV_GERVAIS_FR_{fmt}_V2_SOUS_TITRE.mp4'
 reader=imageio_ffmpeg.read_frames(str(file));meta=next(reader);reader.close()
 assert tuple(meta['size'])==size and meta['fps']==30,meta
 assert abs(meta['duration']-timeline['durationInFrames']/30)<.2,meta
 assert meta.get('audio_codec') and meta.get('audio_codec')!='',meta
 decode=subprocess.run([ffmpeg,'-v','error','-i',str(file),'-f','null','-'],capture_output=True)
 assert decode.returncode==0 and not decode.stderr,decode.stderr.decode(errors='replace')
 measure=subprocess.run([ffmpeg,'-hide_banner','-i',str(file),'-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True)
 s=measure.stderr.decode(errors='replace');audio=json.loads(s[s.rfind('{'):s.rfind('}')+1])
 assert float(audio['input_tp'])<=-1, audio
 thumb=(480,270) if fmt=='16x9' else (270,480)
 sheet=Image.new('RGB',(thumb[0]*4,(thumb[1]+28)*2),'#e0e5e1');draw=ImageDraw.Draw(sheet)
 for i,scene in enumerate(timeline['scenes']):
  seconds=(scene['start']+scene['end'])/2
  still=QA/f'{fmt}-{scene["id"]}.png'
  cmd=[ffmpeg,'-v','error','-y','-ss',str(seconds),'-i',str(file),'-frames:v','1',str(still)]
  subprocess.run(cmd,check=True,capture_output=True)
  im=Image.open(still).convert('RGB');im.thumbnail(thumb)
  x=i%4*thumb[0];y=i//4*(thumb[1]+28);sheet.paste(im,(x,y));draw.text((x+8,y+thumb[1]+7),f'{seconds:.1f}s - {scene["id"]}',fill='#142e3c')
 sheet.save(QA/f'planche-{fmt}.jpg',quality=90)
 record={'file':file.name,'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'bytes':file.stat().st_size,'size':size,'fps':meta['fps'],'durationSeconds':meta['duration'],'audioCodec':meta.get('audio_codec'),'integratedLufs':float(audio['input_i']),'truePeakDbtp':float(audio['input_tp']),'fullDecode':'passed','sampledVisualFrames':8,'limits':'No continuous human audiovisual review certified; sentence timing measured, pronunciation requires listening.'}
 report.append(record);print(json.dumps(record),flush=True)
(OUT/'export-checks-v2.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
