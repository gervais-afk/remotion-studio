"""Inspect callable interface only; never print credentials or module source."""
import sys
sys.dont_write_bytecode=True
import contextlib, importlib.util, inspect, io, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
GENERATOR=Path(r'C:\Users\HP\Desktop\K1_MATHINFO_CLOUD\scripts\generate_premium_voice.py')
def audit(event,args):
 if event=='open':
  path,mode,flags=args
  writing=(isinstance(mode,str) and any(c in mode for c in 'wax+')) or (isinstance(flags,int) and flags & (1|2|64|512|1024))
  if writing and not isinstance(path,int) and not Path(path).resolve().is_relative_to(ROOT):raise PermissionError('External write blocked')
 if event in {'os.mkdir','os.remove','os.rmdir','os.chmod','os.utime','os.truncate'} and not Path(args[0]).resolve().is_relative_to(ROOT):raise PermissionError('External mutation blocked')
 if event in {'os.rename','os.replace'} and not all(Path(p).resolve().is_relative_to(ROOT) for p in args[:2]):raise PermissionError('External move blocked')
def load():
 sys.addaudithook(audit)
 spec=importlib.util.spec_from_file_location('approved_voice_generator',GENERATOR)
 module=importlib.util.module_from_spec(spec)
 with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
  spec.loader.exec_module(module)
  studio=module._load_studio()
 return module,studio
if __name__=='__main__':
 try:
  _,studio=load()
  names=['_openrouter_speech_sync','normalize_for_tts','_load_openrouter_api_key']
  result={name:{'parameters':list(inspect.signature(getattr(studio,name)).parameters),'references':list(getattr(studio,name).__code__.co_names)} for name in names if callable(getattr(studio,name,None))}
  print(json.dumps({'status':'loaded','interfaces':result},indent=2))
 except BaseException as error:
  print(json.dumps({'status':'blocked','errorType':type(error).__name__}))
  sys.exit(1)
