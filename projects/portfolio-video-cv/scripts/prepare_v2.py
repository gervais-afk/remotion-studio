"""Preserve V1 and originals; make selected silent accelerated derivatives."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,json,subprocess
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parents[1];PUBLIC=ROOT/'public';OUT=PUBLIC/'captures-v2';OUT.mkdir(exist_ok=True)
backup=ROOT/'out/source-v1.zip'
if not backup.exists():
 with ZipFile(backup,'x',ZIP_DEFLATED) as z:
  for p in (ROOT/'src').rglob('*'):
   if p.is_file():z.write(p,p.relative_to(ROOT))
  for name in ['package.json','README.md','scripts/render-final.mjs']:z.write(ROOT/name,name)
ff=imageio_ffmpeg.get_ffmpeg_exe()
plans={
 'archi':{'pattern':'video*archicam*mp4','segments':[(1,9,1.5),(12,22,2),(23,30,1.5)]},
 'k1':{'pattern':'video*k1*mp4','segments':[(.5,15.5,1),(32,37.125,1.25)]},
 'dataset':{'pattern':'video*dataset*mp4','segments':[(9,16,1),(22,31.8,1.25)]},
}
manifest={'type':'Editorial selections from user recordings; original audio removed. Accelerations labeled onscreen; no real-time performance claims.','sources':{}}
for key,plan in plans.items():
 source=next(ROOT.parent.glob(plan['pattern']));dest=OUT/f'{key}.mp4'
 if dest.exists():raise FileExistsError(dest)
 filters=[];segments=[];cursor=0
 for i,(start,end,speed) in enumerate(plan['segments']):
  # Hide browser/header strip and laptop/taskbar edge, without fabricating app content.
  filters.append(f'[0:v]trim=start={start}:end={end},setpts=(PTS-STARTPTS)/{speed},fps=30,setsar=1,drawbox=x=0:y=0:w=iw:h={96 if key == 'dataset' else 28}:color=0x142938:t=fill[v{i}]')
  duration=(end-start)/speed
  segments.append({'sourceStart':start,'sourceEnd':end,'speed':speed,'start':cursor,'end':cursor+duration});cursor+=duration
 filters.append(''.join(f'[v{i}]' for i in range(len(segments)))+f'concat=n={len(segments)}:v=1:a=0[v]')
 result=subprocess.run([ff,'-v','error','-i',str(source),'-filter_complex',';'.join(filters),'-map','[v]','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],capture_output=True)
 if result.returncode:raise RuntimeError(result.stderr.decode(errors='replace'))
 manifest['sources'][key]={'source':source.name,'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'file':f'captures-v2/{key}.mp4','segments':segments,'durationSeconds':cursor,'originalPreserved':True}
 print(key,round(cursor,3),'seconds',flush=True)
# Readiness marker was never treated as a timestamp: 6 s was visually inspected.
# Trim away the white loading and missing-portrait interval observed at 0/2/4 s.
for device in ['desktop','mobile']:
 source=PUBLIC/'captures'/f'{device}-portfolio.webm';dest=OUT/f'{device}-portfolio.mp4'
 if dest.exists():raise FileExistsError(dest)
 result=subprocess.run([ff,'-v','error','-ss','6','-i',str(source),'-t','13','-an','-vf','fps=30','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],capture_output=True)
 if result.returncode:raise RuntimeError(result.stderr.decode(errors='replace'))
 manifest['sources'][f'{device}-portfolio']={'file':f'captures-v2/{device}-portfolio.mp4','sourceStartSeconds':6,'durationSeconds':13,'reason':'Exclude initial browser loading; inspected source frames.'}
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print('V1 preserved; original recordings unchanged.')
