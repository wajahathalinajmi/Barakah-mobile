"""Compare emulator captures against the reference and report measured edges."""
import json
import os
from pathlib import Path
import re
from statistics import median
import subprocess
import sys
import xml.etree.ElementTree as ET

from PIL import Image

ARTIFACT = Path("quiet-index-evidence")
REFERENCE = ARTIFACT / "reference"
REPORT = ARTIFACT / "comparison.md"


def compare(theme, reference=None):
    result = subprocess.run(
        [sys.executable, "scripts/visual-qa.py", "compare", str(REFERENCE / f"{reference or theme}.png"),
         str(ARTIFACT / f"{theme}.png"), str(ARTIFACT / "comparison" / (reference or theme)),
         "--ignore", "0", "0", "1116", "132", "--ignore", "0", "2406", "1116", "2478"],
        capture_output=True, text=True,
    )
    if result.returncode not in (0, 1):
        raise RuntimeError(result.stderr)
    return result.stdout.strip()


def paper_samples(theme):
    # Empty gutter and inter-column paper, sampled in 5dp squares at three list heights.
    tokens = Path("src/theme/sanctuaryTokens.ts").read_text()
    base_hex = re.search(rf"const {theme} = \{{\s+bgBase: '#([0-9A-Fa-f]{{6}})'", tokens)
    if base_hex is None:
        raise RuntimeError(f"Missing {theme} bgBase in Sanctuary tokens")
    base = tuple(bytes.fromhex(base_hex.group(1)))
    regions = []
    with Image.open(ARTIFACT / f"{theme}.png") as screenshot:
        image = screenshot.convert("RGB")
        for y in (300, 450, 650):
            for x in (12, 186):
                box = (3 * x - 7, 3 * y - 7, 3 * x + 8, 3 * y + 8)
                channels = zip(*image.crop(box).getdata())
                regions.append(tuple(int(median(channel)) for channel in channels))
    max_delta = max(abs(value - expected) for sample in regions for value, expected in zip(sample, base))
    return f"Max RGB-channel deviation from {base}: {max_delta}/255 across six background samples."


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
    lines += ["", "## Paper samples", ""]
    for theme in ("dark", "light"):
        sample = paper_samples(theme)
        lines.append(f"- **{theme}** — {sample}")
        print(f"::notice title=Quiet Index paper ({theme})::{sample}")
    lines += ["", "## Sample measured offsets in dp", "",
              "Android accessibility bounds minus HTML element bounds (left, top, right, bottom).",
              "Accessibility targets can be larger than the visible HTML element. These measurements "
              "do not establish a visual match or production-data QA.", "",
              "| Theme | Element | Edge deltas (dp) |", "|---|---|---|"]
    for theme in ("dark", "light"):
        rows = geometry(theme)
        lines.extend(rows)
        print(f"::notice title=Quiet Index geometry ({theme})::{'%0A'.join(rows)}")
    lines += ["", "## Illuminated Study visual comparison", "",
              "Compared the CI fixture to the Illuminated Reader and Editorial Expand HTML.",
              "These are diagnostic differences against the original HTML. Both captures use the bundled Amiri font.",
              "Android uses native text shaping and the locked Sanctuary palette. The fixture uses sample content from the HTML.",
              "The dock follows the unified reader reference. Its immersive images use the same HTML with the reader chrome hidden.",
              "The Mushaf fixture samples the opening page. It does not attest to exact Madani font or line mapping.", ""]
    for theme in ("dark", "light"):
        for suffix in ("", "-saved", "-translation", "-tafsir"):
            state = f"reader-{theme}{suffix}"
            if not (ARTIFACT / f"{state}.png").exists():
                lines.append(f"- **{state}** — Capture unavailable.")
                continue
            result = compare(state)
            lines.append(f"- **{state}** — {result}")
            print(f"::notice title=Illuminated Study pixel diff ({state})::{result}")
    lines += ["", "## Unified Reader and immersive states", ""]
    for theme in ("dark", "light"):
        for actual, reference in (
            (f"reader-{theme}", f"study-{theme}"),
            (f"study-{theme}-immersive", None),
            (f"mushaf-{theme}", None),
            (f"mushaf-{theme}-immersive", None),
        ):
            if not (ARTIFACT / f"{actual}.png").exists():
                lines.append(f"- **{actual}** — Capture unavailable.")
                continue
            result = compare(actual, reference)
            lines.append(f"- **{reference or actual}** — {result}")
            print(f"::notice title=Unified Reader pixel diff ({reference or actual})::{result}")
    report = "\n".join(lines) + "\n"
    REPORT.write_text(report)
    if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(summary, "a") as file:
            file.write(report)


if __name__ == "__main__":
    main()
