"""Adapt Dhikr fixture captures to the shared visual review manifest."""
import json
import os
import re
from statistics import median
import xml.etree.ElementTree as ET

from PIL import Image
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

# Sample empty gutters on either side of the measured tab boundary, away from the rail and icons.
notes = ["", "## Dhikr tab-bar background continuity", "",
         "| Capture | Largest median RGB channel step | Result |", "|---|---|---|"]
for theme in ("dark", "light"):
    for state in ("index", "saved"):
        name = f"dhikr-{state}-{theme}"
        xml = ET.parse(root / "emulator" / f"{name}.xml")
        bar = next((node for node in xml.iter("node") if node.get("resource-id") == "dhikr-tab-bar"), None)
        if bar is None:
            notes.append(f"| {name} | — | Tab bounds unavailable |")
            continue
        left, top, right, _ = map(int, re.findall(r"\d+", bar.get("bounds", "")))
        with Image.open(root / "emulator" / f"{name}.png") as screenshot:
            image = screenshot.convert("RGB")
            steps = []
            for x in (left + 12, right - 12):
                above = image.crop((x - 5, top - 21, x + 6, top - 12))
                below = image.crop((x - 5, top + 12, x + 6, top + 21))
                for channel_a, channel_b in zip(above.split(), below.split()):
                    steps.append(abs(median(channel_a.getdata()) - median(channel_b.getdata())))
        step = max(steps)
        result = "Pass" if step <= 4 else "Review visible boundary"
        notes.append(f"| {name} | {step:g}/255 | {result} |")
notes.extend(["", "Pass threshold is 4/255 across the two empty gutters, allowing for archival grain "
              "and gradual lighting. The intentional cradle rail is excluded.", ""])
report = "\n".join(notes)
with (root / "review" / "visual-qa-report.md").open("a") as output:
    output.write(report)
if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
    with open(summary, "a") as output:
        output.write(report)
