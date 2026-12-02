"""Normalize speech, place actual WAV sentences and duck the original music locally."""
from pathlib import Path
import json,subprocess,wave
import numpy as np
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/'public';OUT=PUBLIC/'audio';RATE=48000
FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
timeline=json.loads((ROOT/'src/generated/narration.json').read_text(encoding='utf-8'))
length=int(np.ceil(timeline['durationInFrames']/30*RATE))
voice=np.zeros(length,dtype=np.float32)
duck=np.ones(length,dtype=np.float32)
normal=OUT/'normalized';normal.mkdir(exist_ok=True)
def run(args):
 p=subprocess.run([FFMPEG,'-v','error','-y',*args],capture_output=True)
 if p.returncode:raise RuntimeError(p.stderr.decode(errors='replace')[:800])
def read(path):
 with wave.open(str(path),'rb') as w:
  assert w.getsampwidth()==2 and w.getframerate()==RATE
  channels=w.getnchannels()
  return np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32).reshape(-1,channels)/32768
for cue in timeline['cues']:
 source=PUBLIC/cue['file'];target=normal/source.name
 run(['-i',str(source),'-af','loudnorm=I=-18:TP=-2:LRA=7','-ar',str(RATE),'-ac','1','-c:a','pcm_s16le',str(target)])
 data=read(target)[:,0];a=round(cue['start']*RATE);b=min(length,a+len(data))
 voice[a:b]+=data[:b-a]
 attack=int(.15*RATE);release=int(.35*RATE)
 duck[a:b]=np.minimum(duck[a:b],.32)
 pre=max(0,a-attack);post=min(length,b+release)
 duck[pre:a]=np.minimum(duck[pre:a],np.linspace(1,.32,a-pre))
 duck[b:post]=np.minimum(duck[b:post],np.linspace(.32,1,post-b))
music48=OUT/'music-48k.wav'
run(['-i',str(OUT/'music-originale.wav'),'-ar',str(RATE),'-ac','2','-c:a','pcm_s16le',str(music48)])
music=read(music48)
if len(music)<length:music=np.pad(music,((0,length-len(music)),(0,0)))
mix=voice[:,None]+music[:length]*duck[:,None]*.4
peak=float(np.max(np.abs(mix)))
assert peak<1,peak
premix=OUT/'premix.wav'
with wave.open(str(premix),'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(RATE);w.writeframes((mix*32767).astype('<i2').tobytes())
# Two-pass measured loudness normalization, no limiting claims without measurement.
measure=subprocess.run([FFMPEG,'-hide_banner','-i',str(premix),'-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True)
s=measure.stderr.decode(errors='replace');stats=json.loads(s[s.rfind('{'):s.rfind('}')+1])
settings=f"loudnorm=I=-16:TP=-1.5:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
final=OUT/'mix-final.wav'
run(['-i',str(premix),'-af',settings,'-ar',str(RATE),'-ac','2','-c:a','pcm_s16le',str(final)])
check=subprocess.run([FFMPEG,'-hide_banner','-i',str(final),'-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True)
s=check.stderr.decode(errors='replace');actual=json.loads(s[s.rfind('{'):s.rfind('}')+1])
report={'speechSentences':len(timeline['cues']),'durationSeconds':length/RATE,'premixPeak':peak,'integratedLufs':float(actual['input_i']),'truePeakDbtp':float(actual['input_tp']),'lra':float(actual['input_lra']),'captionTiming':'Actual per-sentence WAV durations; no word-level alignment claimed','music':'Original local procedural instrumental, approval received','humanReview':'Final continuous audiovisual listening still required'}
(ROOT/'out/audio-checks.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report),flush=True)
