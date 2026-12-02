"""Single approved TTS test using the existing internal credential loader.
No credentials printed or copied; no retries; no writes to reference projects.
"""
import sys
sys.dont_write_bytecode=True
import contextlib, io, json, urllib.request, urllib.error, wave
from pathlib import Path
from probe_voice import load
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public'/'audio'
OUT.mkdir(parents=True,exist_ok=True)
LOG=OUT/'sample-request.json'
TEXT='Je suis KOA Marie Gervais Nelly. Du génie civil à l’intelligence artificielle, je construis des outils pour comprendre et structurer les données. Découvrez mes projets à Ngaoundéré et sur mon portfolio.'
STYLE='Voix masculine adulte, français avec un accent camerounais francophone léger et naturel, sans caricature. Ton chaleureux et professionnel, diction claire, rythme posé mais vivant. Respecter exactement le texte, ne prononcer aucune consigne. Prononcer naturellement les noms camerounais et Ngaoundéré.'
if LOG.exists():
 print('Test déjà tenté : aucun nouvel appel automatique.');sys.exit(0)
log={'status':'preparing','model':'google/gemini-3.8-flash-tts','voice':'Charon','text':TEXT,'direction':STYLE,'requests':0,'accentStatus':'Requires human listening validation','cost':'Not reported/verified'}
auth=None
try:
 _,studio=load()
 with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
  auth=studio._load_openrouter_api_key()
 original=urllib.request.urlopen
 def once(req,*args,**kwargs):
  if not isinstance(req,urllib.request.Request) or req.full_url!='https://openrouter.ai/api/v1/audio/speech':raise PermissionError('Only approved speech endpoint allowed')
  if log['requests']:raise RuntimeError('Automatic retry blocked')
  data=json.loads(req.data)
  data['provider']['options']['google']['speech_metadata']['style']=STYLE
  req.data=json.dumps(data).encode('utf-8')
  log.update(status='attempted',requests=1)
  LOG.write_text(json.dumps(log,ensure_ascii=False,indent=2),encoding='utf-8')
  return original(req,*args,**kwargs)
 urllib.request.urlopen=once
 try:
  with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
   output=studio._openrouter_speech_sync(TEXT,OUT/'sample-cameroon.raw',auth,log['model'],log['voice'])
 finally:urllib.request.urlopen=original
 output=Path(output)
 if output.suffix=='.wav':
  with wave.open(str(output),'rb') as audio:log['durationSeconds']=audio.getnframes()/audio.getframerate()
 log.update(status='success',file=str(output.relative_to(ROOT)))
except BaseException as error:
 log.update(status='blocked',errorType=type(error).__name__)
 if isinstance(error,urllib.error.HTTPError):log['httpStatus']=error.code
finally:
 auth=None
 LOG.write_text(json.dumps(log,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({k:log[k] for k in ['status','requests','file','durationSeconds','errorType','httpStatus'] if k in log},ensure_ascii=False))
