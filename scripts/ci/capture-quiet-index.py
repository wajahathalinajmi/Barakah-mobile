"""Run the Android index fixture at the approved reference viewport."""
from pathlib import Path
import os
import re
import subprocess
import time
import xml.etree.ElementTree as ET

PACKAGE = "com.barakah.spiritualtracker.indexqa"
OUTPUT = Path("quiet-index-evidence")


def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=45)


def wait_for(label):
    for _ in range(15):
        try:
            adb("shell", "uiautomator", "dump", "/sdcard/quiet-index.xml")
            xml = adb("exec-out", "cat", "/sdcard/quiet-index.xml")
            (OUTPUT / "window.xml").write_bytes(xml)
            for node in ET.fromstring(xml).iter("node"):
                if label in (node.get("text"), node.get("content-desc")):
                    return [int(n) for n in re.findall(r"\d+", node.get("bounds", ""))]
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ET.ParseError):
            pass
        time.sleep(1)
    raise RuntimeError(f"Android fixture did not display {label!r}")


def tap(label):
    left, top, right, bottom = wait_for(label)
    adb("shell", "input", "tap", str((left + right) // 2), str((top + bottom) // 2))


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
        adb("shell", "input", "keyevent", "82")
        for theme, night in [("dark", "yes"), ("light", "no")]:
            adb("shell", "cmd", "uimode", "night", night)
            adb("shell", "am", "force-stop", PACKAGE)
            adb("shell", "am", "start", "-W", "-n", f"{PACKAGE}/.MainActivity")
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
    finally:
        (OUTPUT / "logcat.txt").write_bytes(adb("logcat", "-d", "-t", "1600"))
        adb("shell", "wm", "size", "reset")
        adb("shell", "wm", "density", "reset")


if __name__ == "__main__":
    main()
