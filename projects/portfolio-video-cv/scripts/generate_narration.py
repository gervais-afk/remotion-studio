"""Approved narration: one request per caption, cache, no automatic retries.
Uses existing internal authentication; never prints credentials or API bodies.
"""
import sys
sys.dont_write_bytecode=True
import contextlib,hashlib,io,json,math,re,urllib.request,urllib.error,wave
from pathlib import Path
from probe_voice import load
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/audio/narration';OUT.mkdir(parents=True,exist_ok=True)
LEDGER=OUT/'requests.json'
config=json.loads((ROOT/'public/audio/sample-request.json').read_text(encoding='utf-8'))
source=(ROOT/'src/story.ts').read_text(encoding='utf-8')
scenes=[{'id':sid,'start':float(a),'end':float(b),'label':label} for sid,a,b,label in re.findall(r"\{id: '([^']+)', start: ([\d.]+), end: ([\d.]+), label: '([^']+)'\}",source)]
cues=[{'start':float(a),'end':float(b),'text':text} for a,b,text in re.findall(r"\{start: ([\d.]+), end: ([\d.]+), text: '(.*)'\}",source)]
assert len(scenes)==8 and len(cues)>15
ledger=json.loads(LEDGER.read_text(encoding='utf-8')) if LEDGER.exists() else {'model':config['model'],'voice':config['voice'],'attempts':[],'price':'not reported/verified'}
def save():LEDGER.write_text(json.dumps(ledger,ensure_ascii=False,indent=2),encoding='utf-8')
auth=None
try:
 _,studio=load()
 with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):auth=studio._load_openrouter_api_key()
 for i,cue in enumerate(cues):
  digest=hashlib.sha256((config['model']+config['voice']+config['direction']+cue['text']).encode()).hexdigest()[:16]
  dest=OUT/f'{i+1:02d}-{digest}.src.wav'
  prior=next((a for a in ledger['attempts'] if a['digest']==digest),None)
  if prior:
   if prior['status']=='success' and dest.exists():
    cue.update(file=f'audio/narration/{dest.name}',durationSeconds=prior['durationSeconds']);continue
   raise RuntimeError('Previous attempt not successful; automatic retry blocked')
  attempt={'id':i+1,'digest':digest,'text':cue['text'],'status':'preparing','requests':0}
  ledger['attempts'].append(attempt);save()
  original=urllib.request.urlopen
  def once(req,*args,**kwargs):
   if not isinstance(req,urllib.request.Request) or req.full_url!='https://openrouter.ai/api/v1/audio/speech':raise PermissionError('Unapproved endpoint')
   if attempt['requests']:raise RuntimeError('Automatic retry blocked')
   data=json.loads(req.data);data['provider']['options']['google']['speech_metadata']['style']=config['direction']
   req.data=json.dumps(data).encode('utf-8')
   attempt.update(status='attempted',requests=1);save()
   return original(req,*args,**kwargs)
  urllib.request.urlopen=once
  try:
   with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
    output=Path(studio._openrouter_speech_sync(cue['text'],dest.with_suffix('').with_suffix('.raw'),auth,config['model'],config['voice']))
   # Helper changes suffix; resolve the actual WAV, then retain its generated name.
   with wave.open(str(output),'rb') as w:
    duration=w.getnframes()/w.getframerate()
   if output!=dest:
    if dest.exists():raise FileExistsError(dest)
    output.rename(dest)
   attempt.update(status='success',file=dest.name,durationSeconds=duration);save()
   cue.update(file=f'audio/narration/{dest.name}',durationSeconds=duration)
   print(f'Voix {i+1}/{len(cues)} : {duration:.2f} s',flush=True)
  except BaseException as error:
   attempt.update(status='blocked',errorType=type(error).__name__)
   if isinstance(error,urllib.error.HTTPError):attempt['httpStatus']=error.code
   save();raise RuntimeError('TTS blocked; see sanitized ledger') from None
  finally:urllib.request.urlopen=original
 # Keep each original chapter duration unless measured speech requires more time.
 timeline=[];captions=[];cursor=0
 for scene in scenes:
  group=[c for c in cues if scene['start']<=c['start']<scene['end']]
  speech=sum(c['durationSeconds'] for c in group)
  duration=max(scene['end']-scene['start'],math.ceil((speech+.45*(len(group)+1))*30)/30)
  timeline.append({**scene,'start':cursor,'end':cursor+duration})
  gap=(duration-speech)/(len(group)+1)
  at=cursor+gap
  for cue in group:
   captions.append({'start':round(at,6),'end':round(at+cue['durationSeconds'],6),'text':cue['text'],'file':cue['file'],'durationSeconds':cue['durationSeconds']})
   at+=cue['durationSeconds']+gap
  cursor+=duration
 result={'fps':30,'durationInFrames':math.ceil(cursor*30),'durationSeconds':cursor,'scenes':timeline,'cues':captions,'timing':'Sentence-level boundaries from actual generated WAV duration; no claimed word-level forced alignment. Listening review still required.'}
 (ROOT/'src/generated/narration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({'status':'complete','requestsTotal':sum(a['requests'] for a in ledger['attempts']),'durationSeconds':cursor}),flush=True)
except BaseException as error:
 print(json.dumps({'status':'blocked','errorType':type(error).__name__,'note':'No automatic retry; inspect sanitized ledger.'}),flush=True)
 sys.exit(1)
finally:auth=None
