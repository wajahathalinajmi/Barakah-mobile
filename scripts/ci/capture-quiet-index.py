"""Run the Android index fixture at the approved reference viewport."""
from pathlib import Path
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

PACKAGE = "com.barakah.spiritualtracker.indexqa"
OUTPUT = Path("quiet-index-evidence")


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
                if node.get("package") == PACKAGE and label in (node.get("text"), node.get("content-desc"), node.get("resource-id")):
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


def main():
    OUTPUT.mkdir(exist_ok=True)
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
            wait_for("Al-Fatihah")
            capture(theme)
            tap("Continue Al-Mulk, ayah 14")
            wait_for("Continue: Al-Mulk 14")
            tap("Back to index")
            tap("Saved")
            wait_for("Al-Kahf, ayah 10, bookmarked")
            capture(f"{theme}-saved")
            tap("Al-Kahf, ayah 10, bookmarked")
            wait_for("Saved: Al-Kahf 10")
            tap("Back to index")
            tap("Search Surahs")
            adb("shell", "input", "text", "Mulk")
            wait_for("Al-Mulk, bookmarked")
            tap("Al-Mulk, bookmarked")
            wait_for("Surah: Al-Mulk")
            tap("Back to index")
            tap("Juz")
            tap("Juz 1")
            wait_for("Juz: 1")
            tap("Open Illuminated Study fixture")
            wait_for("1 / 30")
            wait_for("Open full translation")
            capture(f"reader-{theme}")
            tap("Bookmark")
            wait_for("Remove bookmark")
            capture(f"reader-{theme}-saved")
            tap("Open full translation")
            wait_for("Full translation")
            wait_for("Marmaduke Pickthall")
            capture(f"reader-{theme}-translation")
            tap("Next Ayah")
            wait_for("67 · Al-Mulk · Ayah 2")
            tap("Previous Ayah")
            wait_for("67 · Al-Mulk · Ayah 1")
            tap("Back to ayah")
            wait_for("1 / 30")
            tap("Reading layers")
            tap("Tafsir")
            tap("Open full tafsir")
            wait_for("Source on Quran.com ↗")
            capture(f"reader-{theme}-tafsir")
            tap("Back to ayah")
            tap("Reading layers")
            tap("Translation")
            tap("Play recitation")
            wait_for("Pause recitation")
            capture(f"reader-{theme}-playing")
            tap("Open Listening Sanctuary")
            wait_for("Listening Sanctuary")
            tap("Back to ayah")
            tap("Pause recitation")
            tap("Play recitation", milliseconds=650)
            wait_for("Listening Sanctuary")
            tap("Back to ayah")
            tap_canvas("Hide reader controls")
            wait_for("Show reader controls")
            assert_immersive()
            capture(f"study-{theme}-immersive")
            swipe()
            wait_for("He who created death and life to test you as to which of you is best in deed — and He is the Exalted in Might, the Forgiving.")
            assert_immersive()
            swipe(next_page=False)
            wait_for("Blessed is He in whose hand is dominion, and He is over all things competent.")
            assert_immersive()
            tap_canvas("Show reader controls")
            wait_for("1 / 30")
            tap("Reading layers")
            tap("Pure Mushaf")
            wait_for("Page 562 / 604")
            capture(f"mushaf-{theme}")
            verify_mushaf_clearance(theme)
            tap_canvas("Hide reader controls")
            wait_for("Show reader controls")
            assert_immersive()
            wait_for("PAGE 562")
            capture(f"mushaf-{theme}-immersive")
            swipe()
            wait_for("Show reader controls")
            assert_immersive()
            tap_canvas("Show reader controls")
            wait_for("Page 563 / 604")
            tap("Back to Surah index")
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
