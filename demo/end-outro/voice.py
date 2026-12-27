"""Makes the voiceover lines with Kokoro, offline, through Voicebox's own server (see README).
usage: python voice.py [server]   ->  build/voice/<line>.wav"""
import json, sys, time, urllib.request
from pathlib import Path

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:17599"
OUT = Path(__file__).parent / "build" / "voice"
OUT.mkdir(parents=True, exist_ok=True)
NAME = "[oolo](/ˈulO/)"  # said "OO-low"
LIVE = "[live](/lˈIv/)"  # rhymes with "five"
LINES = {
    "main": "Play over a hundred free games, all in one place!",
    "url": f"{NAME}... dot {LIVE}!",
}


def call(path, body=None):
    r = urllib.request.Request(BASE + path, json.dumps(body).encode() if body else None, {"Content-Type": "application/json"})
    return urllib.request.urlopen(r, timeout=300).read()


profiles = json.loads(call("/profiles"))
pid = next((p["id"] for p in profiles if p["name"] == "outro"), None) or json.loads(call("/profiles", {
    "name": "outro", "language": "en", "voice_type": "preset", "preset_engine": "kokoro",
    "preset_voice_id": "af_alloy", "default_engine": "kokoro"}))["id"]
for key, text in LINES.items():
    t = time.time()
    wav = call("/generate/stream", {"profile_id": pid, "text": text, "engine": "kokoro", "language": "en"})
    (OUT / f"{key}.wav").write_bytes(wav)
    print(key, len(wav), f"{time.time() - t:.1f}s", flush=True)
