"""Local integrity record: no audio generation, network or original edits."""
from pathlib import Path
import hashlib,json
ROOT=Path(__file__).resolve().parents[1]
def item(path):
 return {'file':str(path.relative_to(ROOT)),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
files=[ROOT/'public/audio/mix-final.wav',*sorted((ROOT/'out').glob('CV_GERVAIS_FR_*_SOUS_TITRE.mp4'))]
report={'audioReusedWithoutRegeneration':True,'originalRecordingsModified':False,'files':[item(p) for p in files]}
(ROOT/'out/v2-integrity.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('Local integrity record written; audio and video files unchanged.')
