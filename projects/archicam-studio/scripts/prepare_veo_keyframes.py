"""Prepare aligned 1280x720 (16:9) keyframes for Veo 3.1 image-to-video transitions."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
F3_DIR = ROOT / "public" / "f3-main"

W, H = 1280, 720
BG = (245, 242, 235)  # Calm Architectural Luxury #F5F2EB


def drafting_canvas() -> Image.Image:
    im = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(im)
    for x in range(0, W, 40):
        draw.line([(x, 0), (x, H)], fill=(232, 227, 217), width=1)
    for y in range(0, H, 40):
        draw.line([(0, y), (W, y)], fill=(232, 227, 217), width=1)
    return im


def place_centered(path: Path, target_h: int = 660) -> Image.Image:
    base = drafting_canvas()
    src = Image.open(path).convert("RGB")
    scale = target_h / src.height
    tw = int(round(src.width * scale))
    resized = src.resize((tw, target_h), Image.Resampling.LANCZOS)
    x0 = (W - tw) // 2
    y0 = (H - target_h) // 2
    # Crisp shadow border
    draw = ImageDraw.Draw(base)
    draw.rectangle([x0 - 4, y0 - 4, x0 + tw + 4, y0 + target_h + 4], outline=(20, 34, 28), width=2)
    base.paste(resized, (x0, y0))
    return base


def crop_facade_16x9(path: Path) -> Image.Image:
    src = Image.open(path).convert("RGB")
    # 1080x806 -> target aspect 16:9 => 1080 x 608, preserving roof ridge + porch + lawn path
    target_h = int(round(src.width * 9 / 16))
    y0 = max(0, min(src.height - target_h, int(round((src.height - target_h) * 0.56))))
    cropped = src.crop((0, y0, src.width, y0 + target_h))
    return cropped.resize((W, H), Image.Resampling.LANCZOS)


def main() -> None:
    # Align wall scale cleanly between the hand sketch and the 3D top-down model
    sketch = Image.open(F3_DIR / "01_croquis_main.png").convert("RGB")
    place_centered_img(sketch, target_h=650).save(F3_DIR / "veo_kf_sketch_16x9.png")

    m3d = Image.open(F3_DIR / "03_plan_3d_meuble.jpeg").convert("RGB")
    # Crop outer empty beige margins of 03_plan_3d_meuble.jpeg (806x1080) so walls align 1:1 with sketch
    m3d_cropped = m3d.crop((68, 125, m3d.width - 52, m3d.height - 95))
    place_centered_img(m3d_cropped, target_h=650).save(F3_DIR / "veo_kf_model3d_16x9.png")

    crop_facade_16x9(F3_DIR / "04_facade_principale.jpeg").save(F3_DIR / "veo_kf_facade_16x9.png")
    print("Keyframes 1280x720 alignées prêtes dans", F3_DIR)


def place_centered_img(src: Image.Image, target_h: int = 650) -> Image.Image:
    base = drafting_canvas()
    scale = target_h / src.height
    tw = int(round(src.width * scale))
    resized = src.resize((tw, target_h), Image.Resampling.LANCZOS)
    x0 = (W - tw) // 2
    y0 = (H - target_h) // 2
    draw = ImageDraw.Draw(base)
    draw.rectangle([x0 - 4, y0 - 4, x0 + tw + 4, y0 + target_h + 4], outline=(20, 34, 28), width=2)
    base.paste(resized, (x0, y0))
    return base


if __name__ == "__main__":
    main()
