from pathlib import Path
import sys
from PIL import Image, ImageChops, ImageDraw, ImageStat

root = Path(sys.argv[1])
reference, emulator, output = (root / name for name in ("reference", "emulator", "comparison"))
output.mkdir(parents=True, exist_ok=True)
states = ("index", "reader", "counted", "source", "saved", "free")
for theme in ("dark", "light"):
    report = Image.new("RGB", (922, 566 * len(states) + 40), "#1b211f")
    draw = ImageDraw.Draw(report)
    for label, x in [("HTML reference", 10), ("Android emulator", 310), ("Pixel difference", 610)]:
        draw.text((x, 12), label, fill="white")
    for index, state in enumerate(states):
        filename = f"dhikr-{state}-{theme}.png"
        left = Image.open(reference / filename).convert("RGB")
        right = Image.open(emulator / filename).convert("RGB")
        assert left.size == right.size == (1116, 2478), (left.size, right.size)
        diff = ImageChops.difference(left, right)
        average = sum(ImageStat.Stat(diff).mean) / (255 * 3)
        print(f"{theme:5} {state:8} mean RGB difference {average:.2%}")
        y = 40 + index * 566
        for item, x in [(left, 10), (right, 310), (diff, 610)]:
            report.paste(item.resize((240, 533), Image.Resampling.LANCZOS), (x, y))
        draw.text((10, y + 539), state.capitalize(), fill="white")
        draw.text((610, y + 539), f"{average:.2%} mean RGB difference", fill="white")
    report.save(output / f"dhikr-comparison-{theme}.png")
