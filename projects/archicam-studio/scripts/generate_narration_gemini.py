"""Synthesize French voiceover cues via Gemini TTS on OpenRouter and build exact narration timing JSON.

Caches each sentence by SHA256 digest in public/audio/narration/requests.json (never re-bills identical text).
Outputs 48 kHz mono WAVs and src/generated/narration.json aligned at 30 fps.
"""
import hashlib
import json
import math
import subprocess
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "audio" / "narration"
OUT_DIR.mkdir(parents=True, exist_ok=True)
GEN_DIR = ROOT / "src" / "generated"
GEN_DIR.mkdir(parents=True, exist_ok=True)
LEDGER_PATH = OUT_DIR / "requests.json"

MODEL = "google/gemini-3.8-flash-tts"
VOICE = "Charon"
STYLE = (
    "Voix masculine d'architecte français : posée, chaleureuse, élégante et rassurante, "
    "avec une diction nette et un rythme cinématographique fluide. "
    "Respecter exactement le texte sans lire d'indication."
)

# 7 scènes : tension (la table du cabinet) + arc produit mixte
# Villa F3 tracée à la main + Résidence des Vérandas (R+1)
SCENES = [
    {
        "id": "s0_cabinet",
        "label": "La table du cabinet",
        "minDurationS": 12.0,
        "leadS": 0.65,
        "tailS": 0.95,
        "text": "Chaque cabinet connaît cette table. Des plans corrigés au feutre, un métré recopié à la main, des relances qui s’empilent. Vendredi soir, la présentation est lundi. C’est exactement ici qu’ArchiCam Studio est né.",
    },
    {
        "id": "s1_accroche",
        "label": "De la feuille au volume 3D",
        "minDurationS": 8.0,
        "leadS": 0.65,
        "tailS": 0.85,
        "text": "Un croquis au stylo sur la table, ou un plan d’exécution. En quelques secondes avec ArchiCam Studio, toute votre présentation client prend vie.",
    },
    {
        "id": "s2_editeur",
        "label": "Éditeur R+1 temps réel",
        "minDurationS": 10.5,
        "leadS": 0.65,
        "tailS": 0.85,
        "text": "Importez vos planches et naviguez instantanément entre plan coté et maquette trois D temps réel, du rez-de-chaussée jusqu’à l’étage.",
    },
    {
        "id": "s3_visite_veo",
        "label": "Visite 3D & Animation IA Veo",
        "minDurationS": 13.5,
        "leadS": 0.65,
        "tailS": 0.85,
        "text": "Faites explorer chaque espace comme si votre client y habitait déjà : de la villa F trois dessinée à la main jusqu’aux vérandas baignées de lumière.",
    },
    {
        "id": "s4_photorealisme",
        "label": "Rendus fidèles zéro hallucination",
        "minDurationS": 11.5,
        "leadS": 0.65,
        "tailS": 0.85,
        "text": "Chaque rendu photoréaliste respecte vos murs, vos ouvertures et vos proportions, validé automatiquement par notre contrôle de fidélité géométrique.",
    },
    {
        "id": "s5_devis_planche",
        "label": "Chiffrage FCFA & Planche Client",
        "minDurationS": 11.0,
        "leadS": 0.65,
        "tailS": 0.85,
        "text": "En un clic, le métré complet en francs CFA chiffre vos parpaings et vos lots, tandis que la planche maquette F trois réunit plans, matériaux et perspectives.",
    },
    {
        "id": "s6_portail",
        "label": "Portail Client & Validation",
        "minDurationS": 8.0,
        "leadS": 0.65,
        "tailS": 1.25,
        "text": "Partagez un portail clair pour valider chaque décision sereinement. ArchiCam Studio : dessinez, chiffrez, impressionnez.",
    },
]


def get_openrouter_key() -> str:
    env = Path(r"C:\Users\HP\Desktop\Archi Cam AI\archi-cameroun-ai\.env.local")
    for line in env.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.startswith("OPENROUTER_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("OPENROUTER_API_KEY introuvable")


def synth_one(key: str, text: str, dest_wav: Path) -> float:
    payload = {
        "model": MODEL,
        "input": text,
        "voice": VOICE,
        "response_format": "pcm",
        "provider": {
            "options": {
                "google": {
                    "speech_metadata": {"style": STYLE}
                }
            }
        },
    }
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/audio/speech",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://archicam.studio",
            "X-Title": "ArchiCam Studio Remotion",
        },
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        raw = resp.read()
    if not raw:
        raise RuntimeError("Réponse TTS vide")

    raw_src = dest_wav.with_suffix(".raw.wav")
    if raw.startswith(b"RIFF"):
        raw_src.write_bytes(raw)
    else:
        with wave.open(str(raw_src), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(24000)
            wf.writeframes(raw)

    # Normalize loudness and convert cleanly to 48 kHz mono PCM16
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(raw_src),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", "48000", "-ac", "1", "-sample_fmt", "s16",
            str(dest_wav),
        ],
        check=True,
    )
    raw_src.unlink(missing_ok=True)
    with wave.open(str(dest_wav), "rb") as w:
        return w.getnframes() / w.getframerate()


def main() -> None:
    key = get_openrouter_key()
    ledger = json.loads(LEDGER_PATH.read_text(encoding="utf-8")) if LEDGER_PATH.exists() else {"model": MODEL, "voice": VOICE, "entries": {}}

    timeline_scenes = []
    cues = []
    speech_segments = []
    cursor_frames = 0
    fps = 30

    for idx, sc in enumerate(SCENES, start=1):
        digest = hashlib.sha256(f"{MODEL}|{VOICE}|{STYLE}|{sc['text']}".encode("utf-8")).hexdigest()[:16]
        wav_name = f"{idx:02d}_{sc['id']}_{digest}.wav"
        wav_path = OUT_DIR / wav_name

        # Cache par CONTENU (SHA du texte), pas par nom de fichier : insérer,
        # réordonner ou renommer des scènes ne re-facture JAMAIS un texte déjà
        # synthétisé. Si le nom attendu change (l'index préfixe le nom, ex.
        # 01_s1_… devient 02_s1_…), l'ancien fichier annoncé par le ledger est
        # renommé vers le nom attendu — zéro appel API.
        entry = ledger["entries"].get(digest)
        if (
            entry
            and entry.get("status") == "success"
            and entry.get("file")
            and not wav_path.exists()
        ):
            previous = OUT_DIR / entry["file"]
            if previous.exists() and previous != wav_path:
                previous.replace(wav_path)
                entry["file"] = wav_name
                LEDGER_PATH.write_text(
                    json.dumps(ledger, ensure_ascii=False, indent=2), encoding="utf-8"
                )
                print(f"[RENAME] {previous.name} -> {wav_name} (cache conservé, zéro appel API)")

        if wav_path.exists() and entry and entry.get("status") == "success":
            dur_s = float(entry["durationSeconds"])
            print(f"[CACHE] {sc['id']} -> {wav_name} ({dur_s:.2f}s)")
        else:
            print(f"[TTS] {sc['id']} via {MODEL} ({VOICE})...")
            dur_s = synth_one(key, sc["text"], wav_path)
            ledger["entries"][digest] = {"status": "success", "file": wav_name, "durationSeconds": round(dur_s, 3), "text": sc["text"]}
            LEDGER_PATH.write_text(json.dumps(ledger, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"[DONE] {sc['id']} -> {wav_name} ({dur_s:.2f}s)")

        needed_s = max(sc["minDurationS"], sc["leadS"] + dur_s + sc["tailS"])
        scene_frames = math.ceil(needed_s * fps)
        lead_frames = round(sc["leadS"] * fps)
        voice_start_frame = cursor_frames + lead_frames
        voice_frames = math.ceil(dur_s * fps)
        voice_end_frame = voice_start_frame + voice_frames

        timeline_scenes.append({
            "id": sc["id"],
            "label": sc["label"],
            "startFrame": cursor_frames,
            "durationInFrames": scene_frames,
            "endFrame": cursor_frames + scene_frames,
            "audioFile": f"audio/narration/{wav_name}",
            "voiceOffsetFrames": lead_frames,
            "voiceDurationFrames": voice_frames,
            "text": sc["text"],
        })
        cues.append({
            "sceneId": sc["id"],
            "startFrame": voice_start_frame,
            "endFrame": voice_end_frame,
            "durationSeconds": round(dur_s, 3),
            "file": f"audio/narration/{wav_name}",
            "text": sc["text"],
        })
        speech_segments.append({"startFrame": voice_start_frame, "endFrame": voice_end_frame})
        cursor_frames += scene_frames

    out = {
        "fps": fps,
        "totalFrames": cursor_frames,
        "totalSeconds": round(cursor_frames / fps, 2),
        "model": MODEL,
        "voice": VOICE,
        "scenes": timeline_scenes,
        "cues": cues,
        "speechSegments": speech_segments,
    }
    (GEN_DIR / "narration.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Narration prête : {cursor_frames} frames ({out['totalSeconds']} s @ {fps} fps)")


if __name__ == "__main__":
    main()
