"""Capture real 1920x1080 UI views of ArchiCam Studio (Résidence des Vérandas).

Spawns a temporary serve.js instance on PORT=8787 and shuts it down cleanly.
Saves PNGs under public/verandas/captures/.
"""
import os
import subprocess
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
STUDIO_ROOT = Path(r"c:\Users\HP\Desktop\plan de maison animé")
OUT_DIR = ROOT / "public" / "verandas" / "captures"
OUT_DIR.mkdir(parents=True, exist_ok=True)
PORT = int(os.environ.get("ARCHICAM_CAPTURE_PORT", "8787"))
BASE_URL = f"http://127.0.0.1:{PORT}"


def wait_server(url: str, timeout_s: float = 15.0) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.5) as r:
                if r.status < 500:
                    return
        except Exception:
            time.sleep(0.25)
    raise RuntimeError(f"Serveur injoignable sur {url}")


def run() -> None:
    env = os.environ.copy()
    env["PORT"] = str(PORT)
    env["HOST"] = "127.0.0.1"
    srv = subprocess.Popen(
        ["node", "serve.js"],
        cwd=str(STUDIO_ROOT),
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_server(f"{BASE_URL}/studio.html")
        with sync_playwright() as p:
            exe_candidates = [
                Path(r"C:\Users\HP\AppData\Local\ms-playwright\chromium-1243\chrome-win64\chrome.exe"),
                Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
                Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
            ]
            exe = next((str(c) for c in exe_candidates if c.exists()), None)
            browser = p.chromium.launch(headless=True, executable_path=exe) if exe else p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
            page = context.new_page()
            # Evite tout blocage reseau sur Google Fonts en mode hors-ligne / capture rapide
            page.route("**/*fonts.googleapis.com/**", lambda r: r.abort())
            page.route("**/*fonts.gstatic.com/**", lambda r: r.abort())

            # 1. Editeur 2D + 3D temps réel — RDC
            page.goto(f"{BASE_URL}/editor.html?project=residence-verandas", wait_until="networkidle")
            page.wait_for_timeout(1500)
            page.click('[data-view-mode="split"]')
            page.wait_for_timeout(1800)
            page.screenshot(path=str(OUT_DIR / "editor_2d3d_rdc.png"))

            # 2. Editeur 2D + 3D temps réel — Étage 1 (R+1)
            page.click('[data-level="1"]')
            page.wait_for_timeout(1600)
            page.screenshot(path=str(OUT_DIR / "editor_2d3d_etage1.png"))

            # 3. Panneau Estimation FCFA réel
            page.click("#menu-exports summary")
            page.wait_for_timeout(250)
            page.click("#btn-estimate")
            page.wait_for_timeout(900)
            page.screenshot(path=str(OUT_DIR / "editor_estimate_modal.png"))

            # 4. Page visite 3D + commandes ouvertes
            page.goto(f"{BASE_URL}/index.html?project=residence-verandas", wait_until="networkidle")
            page.wait_for_timeout(2200)
            page.screenshot(path=str(OUT_DIR / "viewer_hero_verandas.png"))

            toggle = page.locator("#viewer-command-toggle")
            if toggle.is_visible():
                toggle.click()
                page.wait_for_timeout(600)
                page.screenshot(path=str(OUT_DIR / "viewer_tools_open.png"))

            browser.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except subprocess.TimeoutExpired:
            srv.kill()
    print(f"Captures ArchiCam Studio OK -> {OUT_DIR}")


if __name__ == "__main__":
    run()
