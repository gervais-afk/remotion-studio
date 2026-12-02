"""Test candidate AI providers (Gemini / OpenRouter / Fal) safely without printing secrets."""
import json
import os
import urllib.error
import urllib.request
from pathlib import Path
from google import genai


def read_env_map(path: Path) -> dict[str, str]:
    out: dict[str, str] = {}
    if not path.exists():
        return out
    for line in path.read_text(encoding="utf-8", errors="ignore").splitlines():
        s = line.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.split("=", 1)
        out[k.strip()] = v.strip().strip('"').strip("'")
    return out


def collect_keys() -> dict[str, list[tuple[str, str]]]:
    sources = [
        Path(r"C:\Users\HP\Desktop\Archi Cam AI\archi-cameroun-ai\.env.local"),
        Path(r"C:\Users\HP\Desktop\Archi Cam AI\archi-cameroun-ai\.env"),
        Path(r"c:\Users\HP\Desktop\plan de maison animé\.env"),
    ]
    gem, openr, fal = [], [], []
    seen = set()
    for p in sources:
        m = read_env_map(p)
        for name, target in [("GEMINI_API_KEY", gem), ("GOOGLE_API_KEY", gem), ("OPENROUTER_API_KEY", openr), ("FAL_KEY", fal)]:
            val = m.get(name, "")
            if val and not val.lower().startswith("your") and "xxxx" not in val.lower() and val not in seen:
                seen.add(val)
                target.append((f"{p.parent.name}/{p.name}:{name}", val))
    or_key_file = Path(r"c:\Users\HP\Desktop\plan de maison animé\openrouter.key")
    if or_key_file.exists():
        val = or_key_file.read_text(encoding="utf-8").strip()
        if val and val not in seen:
            seen.add(val)
            openr.append(("openrouter.key", val))
    for name, target in [("GEMINI_API_KEY", gem), ("OPENROUTER_API_KEY", openr), ("FAL_KEY", fal)]:
        val = os.environ.get(name, "").strip()
        if val and val not in seen:
            seen.add(val)
            target.append((f"env:{name}", val))
    return {"gemini": gem, "openrouter": openr, "fal": fal}


def main() -> None:
    keys = collect_keys()
    print("CANDIDATES:", {k: [lbl for lbl, _ in v] for k, v in keys.items()})

    for lbl, val in keys["gemini"]:
        try:
            client = genai.Client(api_key=val)
            names = [m.name for m in client.models.list() if any(x in (m.name or "").lower() for x in ("veo", "tts"))]
            print(f"GEMINI OK ({lbl}) ->", names)
        except Exception as e:
            print(f"GEMINI ERR ({lbl}) ->", type(e).__name__, str(e)[:120])

    for lbl, val in keys["openrouter"]:
        try:
            req = urllib.request.Request("https://openrouter.ai/api/v1/key", headers={"Authorization": f"Bearer {val}"})
            with urllib.request.urlopen(req, timeout=8) as r:
                data = json.loads(r.read().decode("utf-8"))
                d = data.get("data", {})
                print(f"OPENROUTER OK ({lbl}) -> label={d.get('label')} limit_rem={d.get('limit_remaining')} free={d.get('is_free_tier')}")
        except Exception as e:
            print(f"OPENROUTER ERR ({lbl}) ->", type(e).__name__, str(e)[:120])

    for lbl, val in keys["fal"]:
        try:
            req = urllib.request.Request("https://rest.alpha.fal.ai/tokens/current", headers={"Authorization": f"Key {val}"})
            with urllib.request.urlopen(req, timeout=8) as r:
                print(f"FAL OK ({lbl}) -> status={r.status}")
        except urllib.error.HTTPError as e:
            print(f"FAL HTTP ({lbl}) -> {e.code}")
        except Exception as e:
            print(f"FAL ERR ({lbl}) ->", type(e).__name__, str(e)[:120])


if __name__ == "__main__":
    main()
