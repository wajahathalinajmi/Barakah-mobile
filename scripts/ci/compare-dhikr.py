"""Adapt Dhikr fixture captures to the shared visual review manifest."""
import json
from pathlib import Path
import subprocess
import sys

root = Path("dhikr-visual")
roles = {
    "index": {"Title": "Newsreader / 40dp / 52dp", "First row": "Newsreader / 20dp / 25dp"},
    "reader": {"Arabic": "Amiri Regular / 29dp / 58dp", "Translation": "Newsreader / 17dp / 27dp",
               "Title": "AppBody (DM Sans) / inherited / inherited"},
    "source": {"Title": "Newsreader / 22dp / inherited", "Attribution": "Newsreader / 17dp / 27dp"},
    "free": {"Counter": "Newsreader / 38dp / inherited"},
}
files = [f"src/features/learn/{name}.tsx" for name in ("DhikrScreen", "DhikrReader", "DhikrProgress")]
screens = []
for theme in ("dark", "light"):
    for state in ("index", "reader", "counted", "source", "saved", "free"):
        name = f"dhikr-{state}-{theme}"
        screens.append({
            "name": name, "theme": theme, "html": str(root / "reference" / f"{name}.png"),
            "android": str(root / "emulator" / f"{name}.png"), "auditFiles": files,
            "typography": roles.get({"counted": "reader", "saved": "index"}.get(state, state), {}),
            "textChecks": {"First row": "Android row titles are limited to three lines; Saved truncation is visible in both Android captures."}
            if state == "saved" else {},
        })
manifest = root / "review-inputs.json"
manifest.write_text(json.dumps({"requirePairs": True, "density": 3, "androidChrome": [24, 24], "htmlChrome": [54, 0], "screens": screens}))
subprocess.run([sys.executable, "scripts/ci/visual-review.py", str(manifest), str(root / "review")], check=True)
