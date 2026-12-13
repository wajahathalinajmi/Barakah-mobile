"""Capture Android PNGs and compare decoded pixels with an approved baseline."""
import argparse
from pathlib import Path
import subprocess


def capture(args):
    result = subprocess.run(
        [args.adb, "-s", args.serial, "exec-out", "screencap", "-p"],
        check=True,
        capture_output=True,
    )
    if not result.stdout.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("ADB did not return a PNG")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_bytes(result.stdout)
    print(args.output)
    return 0


def compare(args):
    from PIL import Image, ImageChops

    with Image.open(args.reference) as original, Image.open(args.candidate) as captured:
        if original.format != "PNG" or captured.format != "PNG":
            raise ValueError("Both inputs must be PNGs")
        reference = original.convert("RGBA")
        candidate = captured.convert("RGBA")
    if reference.size != candidate.size:
        raise ValueError(f"Image dimensions differ: {reference.size} and {candidate.size}")

    changed = Image.new("L", reference.size)
    for channel in ImageChops.difference(reference, candidate).split():
        changed = ImageChops.lighter(changed, channel)
    mask = changed.point(lambda value: 255 if value else 0)
    for left, top, right, bottom in args.ignore:
        if not (0 <= left < right <= reference.width and 0 <= top < bottom <= reference.height):
            raise ValueError("An exclusion rectangle is outside the image")
        mask.paste(0, (left, top, right, bottom))

    args.output.mkdir(parents=True, exist_ok=True)
    Image.blend(reference, candidate, 0.5).save(args.output / "overlay.png")
    diff = Image.composite(
        Image.new("RGB", reference.size, "#ff0055"),
        candidate.convert("L").convert("RGB").point(lambda value: value // 3),
        mask,
    )
    diff.save(args.output / "diff.png")
    side_by_side = Image.new("RGBA", (reference.width * 2, reference.height))
    side_by_side.paste(reference, (0, 0))
    side_by_side.paste(candidate, (reference.width, 0))
    side_by_side.save(args.output / "side-by-side.png")
    count = mask.histogram()[255]
    print(f"Changed pixels: {count}; bounds: {mask.getbbox()}; exclusions: {args.ignore}")
    return int(count != 0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(required=True)
    grab = commands.add_parser("capture")
    grab.add_argument("--adb", default="adb")
    grab.add_argument("--serial", required=True, help="Authorized Wi-Fi ADB serial")
    grab.add_argument("output", type=Path)
    grab.set_defaults(run=capture)
    diff = commands.add_parser("compare")
    diff.add_argument("reference", type=Path)
    diff.add_argument("candidate", type=Path)
    diff.add_argument("output", type=Path)
    diff.add_argument("--ignore", action="append", type=int, nargs=4, default=[],
                      metavar=("LEFT", "TOP", "RIGHT", "BOTTOM"))
    diff.set_defaults(run=compare)
    args = parser.parse_args()
    try:
        return args.run(args)
    except (OSError, ValueError, ImportError, subprocess.CalledProcessError) as error:
        parser.exit(2, f"{error}\n")


if __name__ == "__main__":
    raise SystemExit(main())
