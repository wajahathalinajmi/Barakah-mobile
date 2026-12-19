"""Adapt Dhikr fixture captures to the shared visual review manifest."""
import json
from pathlib import Path
import subprocess
import sys

root = Path("dhikr-visual")
roles = {
    "index": {"Title": "Newsreader / 29dp / 34dp", "First row": "DM Sans / 15.5dp / 21dp"},
    "reader": {"Arabic": "Amiri Regular / 34dp / 63dp", "Translation": "Newsreader Italic / 15.5dp / 24.5dp",
               "Title": "AppBody (DM Sans) / inherited / inherited"},
    "source": {"Title": "DM Sans / 10.5dp / 16dp", "Attribution": "Newsreader Italic / 16dp / 25dp"},
    "free": {"Counter": "DM Sans / 14dp / inherited"},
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
            "textChecks": {"First row": "Android row titles are limited to one line; Saved truncation is visible in both Android captures."}
            if state == "saved" else {},
        })
    name = f"illuminated-study-{theme}"
    screens.append({"name": name, "theme": theme,
                    "html": f"quiet-index-evidence/reference/reader-{theme}.png",
                    "android": str(root / "emulator" / f"{name}.png"),
                    "typography": {"Arabic": "Amiri Regular", "Translation": "Newsreader"},
                    "auditFiles": ["src/features/quran/IlluminatedStudyReader.tsx", "src/features/sanctuary/SanctuarySurface.tsx"]})
manifest = root / "review-inputs.json"
manifest.write_text(json.dumps({"requirePairs": True, "density": 3, "androidChrome": [24, 24], "htmlChrome": [54, 0], "screens": screens}))
subprocess.run([sys.executable, "scripts/ci/visual-review.py", str(manifest), str(root / "review")], check=True)
