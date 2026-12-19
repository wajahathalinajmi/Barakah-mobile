"""Build the primary visual review bundle from paired screenshots and capture metadata."""
import argparse
import json
import os
from pathlib import Path
import re
import xml.etree.ElementTree as ET

from PIL import Image, ImageChops, ImageStat


TOKEN_NAMES = ("bgBase", "bgGlowCenter", "inkPrimary", "inkTranslation", "inkMuted", "goldPrimary")


def cell(value):
    return str(value).replace("|", "\\|").replace("\n", " ")


def offsets(box, viewport):
    x0, y0, x1, y1 = box
    return x0, y0, viewport[0] - x1, viewport[1] - y1


def geometry(xml, elements, viewport, density, html_chrome, android_chrome):
    nodes = list(ET.parse(xml).iter("node")) if xml.exists() else []
    lines = ["| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |",
             "|---|---|---|---|---|"]
    for role, info in elements.items():
        html = info.get("box")
        bounds = []
        for expression in info.get("android", []):
            node = next((node for node in nodes if any(
                re.search(expression, node.get(key, "")) for key in ("text", "content-desc", "resource-id")
            )), None)
            if node is not None:
                coordinates = re.findall(r"-?\d+", node.get("bounds", ""))
                if len(coordinates) == 4:
                    bounds.append([int(value) / density for value in coordinates])
        native = [min(b[0] for b in bounds), min(b[1] for b in bounds),
                  max(b[2] for b in bounds), max(b[3] for b in bounds)] if bounds else None
        h = offsets(html, viewport) if html is not None else None
        n = offsets(native, viewport) if native is not None else None

        def fmt(values, signed=False):
            return " / ".join(format(value, "+.1f" if signed else ".1f") for value in values) if values else "Unavailable"

        clear = [fmt((edge[1] - chrome[0], edge[3] - chrome[1])) if edge else "Unavailable"
                 for edge, chrome in ((h, html_chrome), (n, android_chrome))]
        delta = [a - b for a, b in zip(n, h)] if n and h else None
        lines.append(f"| {cell(role)} | {fmt(h)} | {fmt(n)} | {fmt(delta, True)} | {' → '.join(clear)} |")
    return lines if elements else ["Element measurements unavailable for this capture."]


def token_rows(theme, html_tokens, files):
    text = Path("src/theme/sanctuaryTokens.ts").read_text()
    palette = re.search(rf"const {theme} = \{{(.*?)\n\}}", text, re.S)
    colors = dict(re.findall(r"(\w+): '(#[\da-fA-F]+)'", palette[1])) if palette else {}
    rows = ["| Token | HTML computed value | Android theme value from source |", "|---|---|---|"]
    rows.extend(f"| `{name}` | {html_tokens.get(name) or 'Unavailable'} | {colors.get(name, 'Unavailable')} |"
                for name in TOKEN_NAMES)
    approved = {value.lower() for value in re.findall(r"'(#[\da-fA-F]{3,8})'", text)}
    findings = []
    for path in map(Path, files):
        for number, line in enumerate(path.read_text().splitlines(), 1):
            for value in re.findall(r"(?<!\w)#[a-fA-F0-9]{3,8}(?!\w)", line):
                if value.lower() not in approved:
                    findings.append(f"`{path.name}:{number}` (`{value}`)")
    audit = ("Off-palette literal candidates: " + ", ".join(findings)) if findings else (
        "Zero off-palette hex literals in the listed screen source files." if files else "Hex audit unavailable.")
    return rows + ["", audit, "Audit scope: " + ", ".join(f"`{file}`" for file in files)] if files else rows + ["", audit]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text())
    args.output.mkdir(parents=True, exist_ok=True)
    lines = ["# Visual QA report", "",
             "Images preserve native pixels, with HTML on the left and Android on the right. Geometry uses HTML DOM boxes "
             "and Android accessibility bounds (which can include tap areas and clipping). Safe-area clearances use the declared "
             "top and bottom chrome masks. Negative clearance means an element enters the masked band.", "",
             "Typography values labeled Android source are bindings, not runtime glyph measurements. Android accessibility "
             "dumps do not expose line breaks, typeface resolution, or per-glyph font fallback. Any missing evidence is marked unavailable.", ""]
    for screen in manifest["screens"]:
        name = screen["name"]
        screen_metadata = Path(screen.get("metadata", Path(screen["html"]).with_suffix(".json")))
        metadata = json.loads(screen_metadata.read_text()) if screen_metadata.exists() else {}
        lines.extend([f"## {name}", ""])
        if not all(Path(screen[key]).exists() for key in ("html", "android")):
            if manifest.get("requirePairs"):
                raise FileNotFoundError(f"Missing screenshot pair for {name}")
            lines.extend(["Screenshot pair unavailable.", ""])
            continue
        with Image.open(screen["html"]) as left_file, Image.open(screen["android"]) as right_file:
            left, right = left_file.convert("RGB"), right_file.convert("RGB")
        if left.size != right.size:
            raise ValueError(f"{name}: incompatible dimensions {left.size} and {right.size}")
        width, height = left.size
        pair = Image.new("RGB", (width * 2, height))
        pair.paste(left, (0, 0))
        pair.paste(right, (width, 0))
        pair.save(args.output / f"{name}.png")
        density = manifest["density"]
        html_chrome = metadata.get("chrome", screen.get("htmlChrome", manifest["htmlChrome"]))
        android_chrome = screen.get("androidChrome", manifest["androidChrome"])
        top, bottom = (round(max(x, y) * density) for x, y in zip(html_chrome, android_chrome))
        diff = ImageChops.difference(left.crop((0, top, width, height - bottom)),
                                    right.crop((0, top, width, height - bottom)))
        mean = sum(ImageStat.Stat(diff).mean) / 765
        red, green, blue = diff.split()
        unchanged = ImageChops.lighter(ImageChops.lighter(red, green), blue).histogram()[0]
        changed = 1 - unchanged / (diff.width * diff.height)
        lines.extend([f"Mean RGB delta **{mean:.2%}** · Changed pixels **{changed:.2%}** "
                      f"· excluded top {top / density:g}dp and bottom {bottom / density:g}dp.", "",
                      "### Geometry and safe areas", ""])
        elements = metadata.get("elements") or {
            label: {"box": box, "android": [f"^{re.escape(label)}$"]} for label, box in metadata.get("boxes", {}).items()
        }
        lines.extend(geometry(Path(screen.get("xml", Path(screen["android"]).with_suffix(".xml"))),
                              elements, (width / density, height / density), density, html_chrome, android_chrome))
        lines.extend(["", "### Typography and text", "",
                      "| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |",
                      "|---|---|---|---|"])
        for role, element in elements.items():
            style = element.get("typography", {})
            binding = screen.get("typography", {}).get(role, "Unavailable")
            observation = screen.get("textChecks", {}).get(role, "Android line layout unavailable")
            family = style.get("family", "Unavailable")
            if style.get("resolved"):
                family += f" (rendered: {style['resolved']})"
            html = f"{family} / {style.get('size', '—')} / {style.get('leading', '—')}"
            if "lines" in style:
                observation = f"HTML {style['lines']} line(s), clipped: {style['clipped']}. {observation}"
            lines.append(f"| {cell(role)} | {cell(html)} | {cell(binding)} | {cell(observation)} |")
        if not elements:
            lines.append("| — | Unavailable | Unavailable | Unavailable |")
        lines.extend(["", "### Surface and token checks", ""])
        lines.extend(token_rows(screen["theme"], metadata.get("tokens", {}), screen.get("auditFiles", [])))
        lines.append("")
    report = "\n".join(lines) + "\n"
    (args.output / "visual-qa-report.md").write_text(report)
    if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(summary, "a") as out:
            out.write(report)


if __name__ == "__main__":
    main()
