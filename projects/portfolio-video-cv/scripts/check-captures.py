"""Decode actual recordings and report duration/dimensions, without changing them."""
from pathlib import Path
import json, subprocess
import imageio_ffmpeg
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'public/captures/manifest.json').read_text(encoding='utf-8'))
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
results=[]
for record in manifest['recordings']:
 path=root/'public'/record['file']
 reader=imageio_ffmpeg.read_frames(str(path),pix_fmt='rgb24')
 metadata=next(reader)
 # Complete decode via FFmpeg, error-only output.
 reader.close()
 check=subprocess.run([ffmpeg,'-v','error','-i',str(path),'-f','null','-'],capture_output=True)
 assert check.returncode==0,check.stderr.decode(errors='replace')
 assert not record['pageErrors'],record['pageErrors']
 results.append({'id':record['id'],'bytes':path.stat().st_size,'size':metadata['size'],'duration':metadata['duration'],'fps':metadata['fps'],'decodeErrors':check.stderr.decode(errors='replace')})
 print(results[-1])
(root/'out').mkdir(exist_ok=True)
(root/'out/capture-checks.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
