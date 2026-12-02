"""Generate the 2 Veo 3.1 Fast intermediate mini-clips for Villa F3 via OpenRouter Videos API.

Idempotent with strict local ledger (public/f3-main/veo_ledger.json): never duplicates billing.
"""
import base64
import json
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
F3_DIR = ROOT / "public" / "f3-main"
LEDGER_PATH = F3_DIR / "veo_ledger.json"
MODEL = "google/veo-3.1-fast"


def get_openrouter_key() -> str:
    env = Path(r"C:\Users\HP\Desktop\Archi Cam AI\archi-cameroun-ai\.env.local")
    for line in env.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.startswith("OPENROUTER_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("OPENROUTER_API_KEY introuvable")


def to_data_url(path: Path) -> str:
    mime = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def load_ledger() -> dict:
    if LEDGER_PATH.exists():
        return json.loads(LEDGER_PATH.read_text(encoding="utf-8"))
    return {"model": MODEL, "clips": {}}


def save_ledger(data: dict) -> None:
    LEDGER_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def request_json(url: str, key: str, payload: dict | None = None) -> dict:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Authorization": f"Bearer {key}", "X-Title": "ArchiCam Studio Remotion"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"HTTP {e.code} on {url}: {body[:400]}")


def run_clip(key: str, ledger: dict, clip_cfg: dict) -> None:
    cid = clip_cfg["id"]
    out_mp4 = F3_DIR / clip_cfg["file"]
    if out_mp4.exists() and out_mp4.stat().st_size > 100_000:
        print(f"[SKIP] {cid} déjà présent ({out_mp4.stat().st_size} octets)")
        return

    entry = ledger["clips"].get(cid, {})
    job_id = entry.get("jobId")

    if not job_id:
        frames = [{"type": "image_url", "image_url": {"url": to_data_url(clip_cfg["first"])}, "frame_type": "first_frame"}]
        if clip_cfg.get("last"):
            frames.append({"type": "image_url", "image_url": {"url": to_data_url(clip_cfg["last"])}, "frame_type": "last_frame"})
        payload = {
            "model": MODEL,
            "prompt": clip_cfg["prompt"],
            "duration": clip_cfg["duration"],
            "resolution": "1080p",
            "aspect_ratio": "16:9",
            "generate_audio": False,
            "frame_images": frames,
        }
        print(f"[SUBMIT] {cid} -> {MODEL} ({clip_cfg['duration']}s 1080p)...")
        res = request_json("https://openrouter.ai/api/v1/videos", key, payload)
        job_id = res.get("id")
        if not job_id:
            raise RuntimeError(f"Pas d'ID retourné pour {cid}: {res}")
        entry = {"jobId": job_id, "status": res.get("status", "pending"), "file": clip_cfg["file"]}
        ledger["clips"][cid] = entry
        save_ledger(ledger)
        print(f"[QUEUED] {cid} job={job_id}")
    else:
        print(f"[RESUME] {cid} job={job_id}")

    deadline = time.time() + 360
    while time.time() < deadline:
        state = request_json(f"https://openrouter.ai/api/v1/videos/{job_id}", key)
        status = state.get("status", "")
        entry["status"] = status
        if state.get("usage", {}).get("cost") is not None:
            entry["cost"] = state["usage"]["cost"]
        save_ledger(ledger)
        if status == "completed":
            urls = state.get("unsigned_urls") or state.get("urls") or [f"https://openrouter.ai/api/v1/videos/{job_id}/content?index=0"]
            dl_url = urls[0]
            headers = {"Authorization": f"Bearer {key}"} if dl_url.startswith("https://openrouter.ai/api/") else {}
            req = urllib.request.Request(dl_url, headers=headers)
            with urllib.request.urlopen(req, timeout=60) as r:
                raw = r.read()
            tmp = out_mp4.with_suffix(".mp4.tmp")
            tmp.write_bytes(raw)
            tmp.replace(out_mp4)
            entry["size"] = len(raw)
            save_ledger(ledger)
            print(f"[DONE] {cid} -> {out_mp4.name} ({len(raw) // 1024} KB, cost={entry.get('cost')})")
            return
        if status in ("failed", "cancelled", "expired"):
            raise RuntimeError(f"Job {cid} {status}: {state.get('error')}")
        print(f"  poll {cid}: {status}...")
        time.sleep(6)
    raise TimeoutError(f"Timeout sur {cid}")


def main() -> None:
    key = get_openrouter_key()
    ledger = load_ledger()
    clips = [
        {
            "id": "veo_f3_croquis_vers_3d",
            "file": "veo_f3_croquis_vers_3d.mp4",
            "first": F3_DIR / "veo_kf_sketch_16x9.png",
            "last": F3_DIR / "veo_kf_model3d_16x9.png",
            "duration": 4,
            "prompt": (
                "Cinematic architectural overhead animation on a warm drafting table. "
                "The blue ballpoint ink lines on lined paper smoothly rise and transform into clean 3D plaster walls, "
                "warm oak parquet flooring, minimalist sofas, kitchen counters, double beds, and lush indoor plants "
                "under calm natural sunlight, preserving exact wall proportions and room positions."
            ),
        },
        {
            "id": "veo_f3_facade_vivante",
            "file": "veo_f3_facade_vivante.mp4",
            "first": F3_DIR / "veo_kf_facade_16x9.png",
            "last": None,
            "duration": 4,
            "prompt": (
                "Ultra-smooth stabilized architectural gimbal push-in moving gently closer to the contemporary villa "
                "with stone-clad veranda pillars and dark slate hipped roof. Warm late-afternoon sunlight glints softly "
                "on the aluminium windows while a gentle equatorial breeze moves the tropical leaves and palms. "
                "Architecture and proportions remain completely locked."
            ),
        },
    ]
    for clip in clips:
        run_clip(key, ledger, clip)


if __name__ == "__main__":
    main()
