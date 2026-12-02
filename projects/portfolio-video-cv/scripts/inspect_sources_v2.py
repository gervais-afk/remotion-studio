from pathlib import Path
from PIL import Image,ImageDraw
import subprocess,imageio_ffmpeg
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'out/source-review';OUT.mkdir(exist_ok=True)
ff=imageio_ffmpeg.get_ffmpeg_exe()
for key,filename in [('archi','video á acelerer pour archicam ai.mp4'),('k1','video á acelerer pour k1 math infos.mp4'),('dataset','video á acelerer pour dataset automator.mp4')]:
 sheet=Image.new('RGB',(360*6,680),'#eee');draw=ImageDraw.Draw(sheet)
 for i,t in enumerate([0,3,8,16,26,34]):
  dest=OUT/f'{key}-{t}.png'
  subprocess.run([ff,'-v','error','-y','-ss',str(t),'-i',str(ROOT.parent/filename),'-frames:v','1',str(dest)],check=True)
  sheet.paste(Image.open(dest).convert('RGB'),(i*360,0));draw.text((i*360+10,650),f'{t}s',fill='black')
 sheet.save(OUT/f'{key}.jpg')
# Existing portfolio clip: establish where browser initial load ends.
sheet=Image.new('RGB',(720*3,450*2+60),'#eee');draw=ImageDraw.Draw(sheet)
for i,t in enumerate([0,2,4,6,8,10]):
 dest=OUT/f'portfolio-{t}.png'
 subprocess.run([ff,'-v','error','-y','-ss',str(t),'-i',str(ROOT/'public/captures/desktop-portfolio.webm'),'-frames:v','1',str(dest)],check=True)
 im=Image.open(dest);im.thumbnail((720,450));x=i%3*720;y=i//3*480;sheet.paste(im,(x,y));draw.text((x+10,y+453),f'{t}s',fill='black')
sheet.save(OUT/'portfolio-start.jpg')
