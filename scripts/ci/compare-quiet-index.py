"""Adapt Quran fixture state names to the shared visual review manifest."""
import json
from pathlib import Path
import subprocess
import sys

evidence = Path("quiet-index-evidence")
screens = []
for theme in ("dark", "light"):
    pairs = [(theme, theme), (f"{theme}-saved", f"{theme}-saved")]
    pairs += [(f"reader-{theme}{suffix}", f"reader-{theme}{suffix}")
              for suffix in ("", "-saved", "-translation", "-tafsir")]
    pairs += [(f"study-{theme}", f"reader-{theme}"),
              *[(f"{state}-{theme}{suffix}", f"{state}-{theme}{suffix}")
                for state, suffix in (("study", "-immersive"), ("mushaf", ""), ("mushaf", "-immersive"))]]
    for reference, actual in pairs:
        files = ["QuietSurahIndex"] if reference.startswith(theme) else ["IlluminatedStudyReader", "QuranReaderEditorial", "QuranText"]
        editorial = reference.endswith(("-translation", "-tafsir"))
        bindings = ({"Arabic": "Amiri Regular / 27dp / 54dp", "Translation": "Newsreader / adjustable / adjustable"}
                    if editorial else {"Arabic": "Amiri Regular / source size × reader scale / source leading × reader scale",
                                       "Translation": "Newsreader / 16.5dp / 26dp"})
        screens.append({"name": reference, "theme": theme,
                        "html": str(evidence / "reference" / f"{reference}.png"),
                        "android": str(evidence / f"{actual}.png"),
                        "auditFiles": [f"src/features/quran/{name}.tsx" for name in files],
                        "typography": {} if reference.startswith(theme) else bindings})
manifest = evidence / "review-inputs.json"
manifest.write_text(json.dumps({"density": 3, "htmlChrome": [44, 24], "androidChrome": [24, 24], "screens": screens}))
subprocess.run([sys.executable, "scripts/ci/visual-review.py", str(manifest), str(evidence / "review")], check=True)
