"""Replace only the V2 Dataset derivative, never its original recording."""
from pathlib import Path
import json, subprocess
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parents[1]
source=next(ROOT.parent.glob('video*dataset*mp4'))
manifest_path=ROOT/'public/captures-v2/manifest.json'
manifest=json.loads(manifest_path.read_text(encoding='utf-8'))
dest=ROOT/'public/captures-v2/dataset.mp4'
temp=dest.with_name('dataset-safe.tmp.mp4')
filters='[0:v]trim=start=9:end=16,setpts=PTS-STARTPTS,fps=30,setsar=1[a];[0:v]trim=start=22:end=31.8,setpts=(PTS-STARTPTS)/1.25,fps=30,setsar=1[b];[a][b]concat=n=2:v=1:a=0,tpad=stop_mode=clone:stop_duration=0.3,trim=duration=15,drawbox=x=0:y=0:w=iw:h=96:color=0x142938:t=fill[v]'
p=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-i',str(source),'-filter_complex',filters,'-map','[v]','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(temp)],capture_output=True)
if p.returncode:raise RuntimeError('Local encoding failed; no original changed')
temp.replace(dest)
manifest['sources']['dataset'].update(segments=[{'sourceStart':9,'sourceEnd':16,'speed':1,'start':0,'end':7},{'sourceStart':22,'sourceEnd':31.8,'speed':1.25,'start':7,'end':14.84}],durationSeconds=15,tailHoldSeconds=0.16,privacyMask={'x':0,'y':0,'width':360,'height':96},privacyNote='Removed source 16–22 seconds after review found credential fragments. No credential values transcribed.')
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print('Dataset V2 replaced; excluded unsafe interval; original unchanged.')
