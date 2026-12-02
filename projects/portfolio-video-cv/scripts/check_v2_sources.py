"""Read-only checks of derived captures; never touches originals or source code."""
from pathlib import Path
import json
import math
import subprocess

import cv2
import imageio_ffmpeg
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'out' / 'source-review-v2'
OUT.mkdir(parents=True, exist_ok=True)
manifest = json.loads((ROOT / 'public/captures-v2/manifest.json').read_text(encoding='utf-8'))
report = {'scope': 'Derived public/captures-v2 files only; originals unchanged.', 'videos': {}}
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
for name, entry in manifest['sources'].items():
    path = ROOT / 'public' / entry['file']
    cap = cv2.VideoCapture(str(path))
    fps = cap.get(cv2.CAP_PROP_FPS)
    declared_frames = round(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = round(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = round(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    samples = []
    count = 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        # All integer seconds, plus the final decoded frame, are reviewed.
        if count == 0 or math.floor(count / fps) > math.floor((count - 1) / fps):
            samples.append((count / fps, Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))))
        last_frame = frame
        count += 1
    cap.release()
    if count and abs(samples[-1][0] - (count - 1) / fps) > 0.1:
        samples.append(((count - 1) / fps, Image.fromarray(cv2.cvtColor(last_frame, cv2.COLOR_BGR2RGB))))
    result = subprocess.run([ffmpeg, '-v', 'error', '-xerror', '-i', str(path), '-f', 'null', '-'], capture_output=True)
    cell_w, cell_h = (400, 750) if height > width else (800, 490)
    cols, per_page = (4, 8) if height > width else (2, 6)
    sheets = []
    for start in range(0, len(samples), per_page):
        batch = samples[start:start + per_page]
        sheet = Image.new('RGB', (cell_w * cols, cell_h * math.ceil(len(batch) / cols)), '#eeeeee')
        draw = ImageDraw.Draw(sheet)
        for index, (timestamp, image) in enumerate(batch):
            image.thumbnail((cell_w, cell_h - 30))
            x, y = index % cols * cell_w, index // cols * cell_h
            sheet.paste(image, (x, y))
            draw.text((x + 8, y + cell_h - 23), f'{name} derived {timestamp:.3f}s', fill='black')
        target = OUT / f'{name}-{start // per_page + 1:02d}.jpg'
        sheet.save(target, quality=92)
        sheets.append(target.name)
    report['videos'][name] = {
        'dimensions': [width, height], 'fps': fps,
        'declaredFrames': declared_frames, 'decodedFrames': count,
        'decodedDurationSeconds': count / fps if fps else None,
        'manifestDurationSeconds': entry['durationSeconds'],
        'durationWithinOneFrame': abs(count / fps - entry['durationSeconds']) <= 1 / fps + 0.001 if fps else False,
        'fullDecodePassed': count == declared_frames and result.returncode == 0 and not result.stderr.strip(),
        'ffmpegExitCode': result.returncode,
        'sampleTimesSeconds': [round(t, 3) for t, _ in samples], 'contactSheets': sheets,
        'visualReview': 'pending',
    }
report['selectionChecks'] = {
    'datasetStartsAtOrAfter9s': all(s['sourceStart'] >= 9 for s in manifest['sources']['dataset']['segments']),
    'k1EndsAtOrBefore37_125s': all(s['sourceEnd'] <= 37.125 for s in manifest['sources']['k1']['segments']),
}
(OUT / 'checks.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('Derived checks and review sheets written to out/source-review-v2; no frame text logged.')
