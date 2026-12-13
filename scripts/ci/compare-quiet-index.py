"""Compare emulator captures against the reference and report measured edges."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

ARTIFACT = Path("quiet-index-evidence")
REFERENCE = ARTIFACT / "reference"
REPORT = ARTIFACT / "comparison.md"


def compare(theme):
    result = subprocess.run(
        [sys.executable, "scripts/visual-qa.py", "compare", str(REFERENCE / f"{theme}.png"),
         str(ARTIFACT / f"{theme}.png"), str(ARTIFACT / "comparison" / theme),
         "--ignore", "0", "0", "1116", "132", "--ignore", "0", "2406", "1116", "2478"],
        capture_output=True, text=True,
    )
    if result.returncode not in (0, 1):
        raise RuntimeError(result.stderr)
    return result.stdout.strip()


def geometry(theme):
    boxes = json.loads((REFERENCE / f"{theme}.json").read_text())["boxes"]
    tree = ET.parse(ARTIFACT / f"{theme}.xml")
    nodes = list(tree.iter("node"))
    rows = []
    for label, box in boxes.items():
        matched = next((n for n in nodes if label in (n.get("text"), n.get("content-desc"))), None)
        bounds = [int(v) / 3 for v in re.findall(r"\d+", matched.get("bounds", ""))] if matched is not None else []
        delta = [round(value - ref, 2) for value, ref in zip(bounds, box)]
        value = ", ".join(f"{v:+.2f}" for v in delta) if len(delta) == 4 else "Unavailable"
        rows.append(f"| {theme} | {label} | {value} |")
    return rows


def main():
    lines = ["# Quiet Surah Index visual comparison", "",
             "Rendered from the approved HTML and captured from the Android CI fixture at 1116 × 2478 px.",
             "The top 44dp and bottom 24dp are excluded to remove system chrome.", "",
             "## Pixel differences", ""]
    for state in ("dark", "light", "dark-saved", "light-saved"):
        result = compare(state)
        lines.append(f"- **{state}** — {result}")
        print(f"::notice title=Quiet Index pixel diff ({state})::{result}")
    lines += ["", "## Sample measured offsets in dp", "",
              "Android accessibility bounds minus HTML element bounds (left, top, right, bottom).",
              "Accessibility targets can be larger than the visible HTML element. These measurements "
              "do not establish a visual match or production-data QA.", "",
              "| Theme | Element | Edge deltas (dp) |", "|---|---|---|"]
    for theme in ("dark", "light"):
        rows = geometry(theme)
        lines.extend(rows)
        for row in rows:
            print(f"::notice title=Quiet Index geometry::{row}")
    report = "\n".join(lines) + "\n"
    REPORT.write_text(report)
    if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(summary, "a") as file:
            file.write(report)


if __name__ == "__main__":
    main()
