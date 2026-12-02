"""Original procedural instrumental sketch, no third-party recording or external API."""
from pathlib import Path
import json,wave
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/audio';OUT.mkdir(parents=True,exist_ok=True)
RATE=44100;DURATION=120
rng=np.random.default_rng(276)
y=np.zeros((RATE*DURATION,2),dtype=np.float32)
def tone(start,duration,note,amp=.04,pan=0,kind='bell'):
 a=int(start*RATE);n=min(int(duration*RATE),len(y)-a)
 if n<=0:return
 t=np.arange(n)/RATE;freq=440*2**((note-69)/12)
 if kind=='pad':
  env=np.minimum(t/1.1,1)*np.minimum((duration-t)/1.4,1)
  s=(np.sin(2*np.pi*freq*t)+.25*np.sin(2*np.pi*freq*2.002*t))*.65*env
 elif kind=='bass':s=np.sin(2*np.pi*freq*t)*np.exp(-t*3)*(1-np.exp(-t*50))
 else:s=(np.sin(2*np.pi*freq*t)+.22*np.sin(2*np.pi*freq*2.76*t))*np.exp(-t*3.8)*(1-np.exp(-t*240))
 y[a:a+n,0]+=s*amp*np.sqrt((1-pan)/2)
 y[a:a+n,1]+=s*amp*np.sqrt((1+pan)/2)
beat=60/92;bar=beat*4
chords=[[50,57,60,64],[46,53,57,60],[53,60,64,69],[48,55,60,64]]
for i,start in enumerate(np.arange(0,DURATION,bar*2)):
 chord=chords[i%4]
 for j,note in enumerate(chord):tone(start,bar*2+.6,note,.022,(j-1.5)*.3,'pad')
 for j in range(4):
  at=start+j*beat*2
  tone(at,1.6,chord[0]-12,.025,0,'bass')
  tone(at+beat*.5,1.7,chord[(j+i)%4]+12,.025,(-1 if j%2 else 1)*.45)
# Quiet hand-percussion-like texture synthesized from filtered noise, not samples.
for i,at in enumerate(np.arange(beat,DURATION,beat)):
 a=int(at*RATE);n=min(int(.1*RATE),len(y)-a);t=np.arange(n)/RATE
 noise=rng.normal(0,1,n);noise=np.convolve(noise,np.ones(5)/5,mode='same')
 s=noise*np.exp(-t*75)*(1-np.exp(-t*1200))*.008
 y[a:a+n,:]+=s[:,None]
t=np.arange(len(y))/RATE
env=np.minimum(t/3,1)*np.minimum((DURATION-t)/5,1)
y*=env[:,None];y=np.tanh(y)
# Intentionally quiet bed; final ducking and speech mix still required.
peak=float(np.max(np.abs(y)));y*=.14/max(peak,1e-9)
def save(name,samples):
 path=OUT/name
 if path.exists():raise FileExistsError(path)
 with wave.open(str(path),'wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(RATE);w.writeframes((samples*32767).astype('<i2').tobytes())
 return path
save('music-originale.wav',y)
sample=y[:15*RATE].copy();sample[-RATE:]*=np.linspace(1,0,RATE)[:,None]
save('music-essai-15s.wav',sample)
(OUT/'music-provenance.json').write_text(json.dumps({'type':'Original procedural synthesis','externalSamples':False,'externalApiCalls':0,'durationSeconds':120,'bpm':92,'status':'Draft for listening approval; not yet mixed with narration','script':'scripts/generate_music.py'},indent=2),encoding='utf-8')
print('Musique originale 120 s + essai 15 s créés localement. Aucun appel API.')
