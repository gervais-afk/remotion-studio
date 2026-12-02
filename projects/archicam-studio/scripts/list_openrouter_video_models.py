"""List all OpenRouter video & TTS models from /api/v1/videos/models and /api/v1/models."""
import json
import urllib.request
from pathlib import Path


def get_openrouter_key() -> str:
    env = Path(r"C:\Users\HP\Desktop\Archi Cam AI\archi-cameroun-ai\.env.local")
    for line in env.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.startswith("OPENROUTER_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("OPENROUTER_API_KEY introuvable")


def main() -> None:
    key = get_openrouter_key()
    req = urllib.request.Request("https://openrouter.ai/api/v1/videos/models", headers={"Authorization": f"Bearer {key}"})
    with urllib.request.urlopen(req, timeout=15) as r:
        data = json.loads(r.read().decode("utf-8"))
    for m in data.get("data", []):
        print(
            m.get("id"),
            "| frames=", m.get("supported_frame_images"),
            "| dur=", m.get("supported_durations"),
            "| res=", m.get("supported_resolutions"),
            "| pricing=", m.get("pricing_skus"),
        )


if __name__ == "__main__":
    main()
