"""Run the Android index fixture at the approved reference viewport."""
from pathlib import Path
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

PACKAGE = "com.barakah.spiritualtracker.indexqa"
OUTPUT = Path("dhikr-visual/emulator")


def adb(*args):
    result = subprocess.run(["adb", "-s", "emulator-5554", *args], capture_output=True, timeout=45)
    if result.returncode:
        detail = (result.stderr or result.stdout).decode(errors="replace").strip()
        raise RuntimeError(f"ADB {args[0]} failed ({result.returncode}): {detail}")
    return result.stdout


def wait_for(label):
    deadline = time.monotonic() + 48
    last_error = None
    labels = []
    packages = set()
    while time.monotonic() < deadline:
        try:
            adb("shell", "rm", "-f", "/sdcard/quiet-index.xml")
            adb("shell", "uiautomator", "dump", "/sdcard/quiet-index.xml")
            xml = adb("shell", "cat", "/sdcard/quiet-index.xml")
            (OUTPUT / "window.xml").write_bytes(xml)
            nodes = list(ET.fromstring(xml).iter("node"))
            labels = [node.get("text") or node.get("content-desc") for node in nodes]
            packages = {node.get("package") for node in nodes if node.get("package")}
            if label == "Show reader controls" and "Viewing full screen" in labels:
                confirm = next((node for node in nodes if node.get("package") == "android"
                                and node.get("text") == "Got it"), None)
                if confirm is not None:
                    left, top, right, bottom = map(int, re.findall(r"\d+", confirm.get("bounds", "")))
                    adb("shell", "input", "tap", str((left + right) // 2), str((top + bottom) // 2))
                    continue
            for node in nodes:
                if node.get("package") == PACKAGE and any(
                    label(value or "") if callable(label) else label == value
                    for value in (node.get("text"), node.get("content-desc"), node.get("resource-id"))
                ):
                    return [int(n) for n in re.findall(r"\d+", node.get("bounds", ""))]
        except (RuntimeError, subprocess.TimeoutExpired, ET.ParseError) as error:
            last_error = error
        time.sleep(1)
    raise RuntimeError(f"Missing {label!r}. Packages: {sorted(packages)}. "
                       f"Visible labels: {[v for v in labels if v][:18]}. Last error: {last_error}")


def tap(label, milliseconds=None):
    left, top, right, bottom = wait_for(label)
    x, y = str((left + right) // 2), str((top + bottom) // 2)
    if milliseconds:
        adb("shell", "input", "swipe", x, y, x, y, str(milliseconds))
    else:
        adb("shell", "input", "tap", x, y)


def tap_canvas(label):
    wait_for(label)
    # Blank side gutter, outside native glyph and medallion touch zones.
    adb("shell", "input", "tap", "40", "1400")


def swipe(next_page=True):
    start, end = ("230", "880") if next_page else ("880", "230")
    adb("shell", "input", "swipe", start, "1400", end, "1400", "320")


def assert_immersive():
    xml = ET.parse(OUTPUT / "window.xml")
    labels = {node.get("text") or node.get("content-desc") for node in xml.iter("node")}
    for label in ("Reading layers", "Back to Surah index", "Bookmark", "Remove bookmark"):
        if label in labels:
            raise RuntimeError(f"Immersive capture exposed reader chrome: {label}")


def verify_mushaf_clearance(theme):
    arabic = wait_for("mushaf-page-arabic")
    _, dock_top, _, _ = wait_for("Jump")
    if arabic[3] > dock_top - 12:
        raise RuntimeError(f"Page 562 Arabic reaches the dock in {theme}: {arabic[3]} vs {dock_top}.")
    adb("shell", "input", "swipe", "90", "1810", "90", "630", "350")
    scrolled = wait_for("mushaf-page-arabic")
    if scrolled == arabic or scrolled[3] > dock_top - 12:
        raise RuntimeError(f"Page 562 did not scroll clear of the dock in {theme}: {arabic} -> {scrolled}.")
    capture(f"mushaf-{theme}-scrolled")
    adb("shell", "input", "swipe", "90", "360", "90", "1990", "220")
    if wait_for("mushaf-page-arabic") != arabic:
        raise RuntimeError(f"Page 562 did not return to its opening in {theme}.")
    print(annotation("notice", f"Page 562 clearance ({theme})",
                     f"Arabic bounds {arabic} -> {scrolled}; dock starts at y={dock_top}px."))


def capture(name):
    png = adb("exec-out", "screencap", "-p")
    if png[:8] != b"\x89PNG\r\n\x1a\n" or png[16:24] != bytes.fromhex("0000045c000009ae"):
        raise RuntimeError("Expected a 1116 × 2478 PNG")
    (OUTPUT / f"{name}.png").write_bytes(png)
    (OUTPUT / f"{name}.xml").write_bytes((OUTPUT / "window.xml").read_bytes())


def wait_matching(*prefixes):
    return wait_for(lambda value: value.startswith(prefixes))


def tap_matching(*prefixes):
    tap(lambda value: value.startswith(prefixes))


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "device.txt").write_text(
        f"Revision: {os.environ.get('GITHUB_SHA', 'local')}\n"
        f"API level: {adb('shell', 'getprop', 'ro.build.version.sdk').decode().strip()}\n"
        "Viewport: 1116 × 2478 px at 480 dpi\n"
    )
    apk = Path("android/app/build/outputs/apk/release/app-release.apk")
    try:
        adb("install", "-r", str(apk))
        adb("shell", "wm", "size", "1116x2478")
        adb("shell", "wm", "density", "480")
        adb("shell", "settings", "put", "system", "font_scale", "1.0")
        # This fresh emulator has no paper-mode history. Keep Android's one-time
        # full-screen tutorial from covering the first immersive screenshot.
        adb("shell", "settings", "put", "secure", "immersive_mode_confirmations", "confirmed")
        adb("shell", "settings", "put", "secure", "show_ime_with_hard_keyboard", "1")
        adb("shell", "input", "keyevent", "82")
        for theme, night in [("dark", "yes"), ("light", "no")]:
            adb("shell", "cmd", "uimode", "night", night)
            adb("shell", "am", "force-stop", PACKAGE)
            adb("shell", "monkey", "-p", PACKAGE, "-c", "android.intent.category.LAUNCHER", "1")
            wait_for("Search adhkar and duas")
            capture(f"dhikr-index-{theme}")
            tap_matching("Continue Evening Adhkar", "Continue Morning Adhkar")
            wait_for("Virtue & Context")
            capture(f"dhikr-reader-{theme}")
            tap_matching("Count recitation: 0")
            wait_matching("Count recitation: 1")
            capture(f"dhikr-counted-{theme}")
            tap("Virtue & Context")
            wait_for("dhikr-source-sheet")
            capture(f"dhikr-source-{theme}")
            tap("← Back")
            tap("Bookmark")
            wait_for("Remove bookmark")
            adb("shell", "input", "keyevent", "4")
            wait_for("Search adhkar and duas")
            tap("Saved")
            wait_for("dhikr-saved-row")
            capture(f"dhikr-saved-{theme}")
            tap("Daily")
            tap("Free Tasbih, Unguided counting")
            tap_matching("Count recitation: 0")
            wait_matching("Count recitation: 1")
            capture(f"dhikr-free-{theme}")
            adb("shell", "input", "keyevent", "4")
            wait_for("Search adhkar and duas")
            tap("Quran")
            wait_for("Open full translation")
            capture(f"illuminated-study-{theme}")

    except Exception:
        try:
            crash = adb("logcat", "-d", "-s", "AndroidRuntime:E", "ReactNativeJS:E").decode(errors="replace")
            if crash.strip():
                print(annotation("notice", "Android fixture runtime log", "\n".join(crash.splitlines()[-18:])))
        except (RuntimeError, subprocess.TimeoutExpired):
            pass
        raise
    finally:
        try:
            (OUTPUT / "logcat.txt").write_bytes(adb("logcat", "-d", "-t", "1600"))
            adb("shell", "wm", "size", "reset")
            adb("shell", "wm", "density", "reset")
        except (RuntimeError, subprocess.TimeoutExpired) as error:
            print(annotation("warning", "Android capture cleanup", str(error)))


def annotation(level, title, message):
    safe = message.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
    return f"::{level} title={title}::{safe}"


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, subprocess.TimeoutExpired) as error:
        print(annotation("error", "Quiet Index fixture capture", str(error)), flush=True)
        sys.exit(1)
