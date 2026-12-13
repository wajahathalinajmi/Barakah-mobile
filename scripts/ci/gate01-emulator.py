"""Drive the isolated Gate 01 APK through its on-screen controls and capture review PNGs."""
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

PACKAGE = "com.barakah.spiritualtracker.gate01emu"
ROOT = Path(__file__).resolve().parents[2]
COMPARATOR = ROOT / "scripts/visual-qa.py"
BASELINE = ROOT / "docs/design/gate-01/emulator-baseline"
UI_DUMP = "/sdcard/gate01-window.xml"


def installed_emulator_version():
    sdk = os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT")
    if sdk:
        try:
            properties = (Path(sdk) / "emulator/source.properties").read_text(encoding="utf-8")
            for line in properties.splitlines():
                key, _, value = line.partition("=")
                if key.strip() == "Pkg.Revision" and value.strip():
                    return value.strip()
        except OSError:
            pass
    print("::warning::The installed emulator revision could not be read from SDK metadata.")
    return "unknown"


class EmulatorReview:
    def __init__(self, output):
        self.output = output
        self.originals = output / "screenshots"
        self.originals.mkdir(parents=True, exist_ok=True)
        self.cases = []

    def adb(self, *args):
        return subprocess.run(
            ["adb", "-s", "emulator-5554", *map(str, args)],
            check=True, capture_output=True, timeout=45,
        ).stdout

    def settings(self):
        self.adb("shell", "wm", "size", "1080x1920")
        self.adb("shell", "wm", "density", "480")
        self.adb("shell", "settings", "put", "system", "font_scale", "1.0")
        self.adb("shell", "settings", "put", "secure", "show_ime_with_hard_keyboard", "1")
        self.adb("shell", "settings", "put", "global", "sysui_demo_allowed", "1")
        for command, fields in [
            ("enter", []), ("clock", ["--es", "hhmm", "0900"]),
            ("battery", ["--es", "level", "100", "--es", "plugged", "false"]),
            ("notifications", ["--es", "visible", "false"]),
        ]:
            self.adb("shell", "am", "broadcast", "-a", "com.android.systemui.demo",
                     "--es", "command", command, *fields)
        return {
            "profile": "api35-google_apis-x86_64-1080x1920-d480",
            "fingerprint": self.adb("shell", "getprop", "ro.build.fingerprint").decode().strip(),
            "emulator_version": installed_emulator_version(),
            "locale": self.adb("shell", "getprop", "persist.sys.locale").decode().strip(),
            "font_scale": "1.0",
            "acceleration": os.environ.get("GATE01_ACCELERATION", "unknown"),
        }

    def node(self, label):
        deadline = time.monotonic() + 36
        last_error = None
        while time.monotonic() < deadline:
            try:
                self.adb("shell", "rm", "-f", UI_DUMP)
                self.adb("shell", "uiautomator", "dump", UI_DUMP)
                xml = self.adb("shell", "cat", UI_DUMP)
                self.output.joinpath("latest-window.xml").write_bytes(xml)
                for node in ET.fromstring(xml).iter("node"):
                    if node.get("package") == PACKAGE and label in (node.get("text"), node.get("content-desc")):
                        return node
            except (ET.ParseError, subprocess.SubprocessError) as error:
                last_error = error
            time.sleep(0.35)
        try:
            self.adb("shell", "uiautomator", "dump", UI_DUMP)
            xml = self.adb("shell", "cat", UI_DUMP)
            self.output.joinpath("latest-window.xml").write_bytes(xml)
            nodes = list(ET.fromstring(xml).iter("node"))
            labels = [node.get("text") or node.get("content-desc") for node in nodes]
            packages = sorted({node.get("package", "") for node in nodes})
            summary = f"Packages {packages}. Visible labels {[value for value in labels if value][:18]}."
        except (ET.ParseError, subprocess.SubprocessError) as error:
            summary = f"Unable to read current window: {error}."
        raise RuntimeError(f"Visible control or text missing: {label!r}. {summary} Last dump error: {last_error}")

    def tap(self, label):
        node = self.node(label)
        left, top, right, bottom = map(int, re.findall(r"\d+", node.attrib["bounds"]))
        if left >= right or top >= bottom:
            raise RuntimeError(f"Control has empty bounds: {label!r}")
        self.adb("shell", "input", "tap", (left + right) // 2, (top + bottom) // 2)

    def capture(self, case, visible):
        self.node(visible)
        time.sleep(0.7)
        out = self.originals / f"{case}.png"
        subprocess.run(
            [sys.executable, COMPARATOR, "capture", "--serial", "emulator-5554", out],
            check=True, timeout=30,
        )
        self.cases.append(case)

    def theme(self, paper):
        capture = lambda case, label: self.capture(f"{paper}-{case}", label)
        capture("index", "Opening praise")
        self.tap("Search passages")
        capture("search-focused", "Search passages")
        self.adb("shell", "input", "text", "Kursi")
        capture("search-result", "Ayat al-Kursi")
        self.tap("Clear search")
        self.adb("shell", "input", "text", "zzzz")
        capture("search-empty", "No matching passages")
        self.tap("Clear search")
        self.adb("shell", "input", "keyevent", "KEYCODE_BACK")

        self.tap("Simulate next save failure")
        self.tap("Opening praise")
        capture("reader", "Save passage")
        self.tap("Save passage")
        capture("save-failure", "Could not update bookmark.")
        self.tap("Retry")
        capture("saved", "Remove bookmark")
        self.tap("Virtue & Context ↗")
        capture("context", "Virtue & Context")
        self.tap("Close editorial view")
        self.tap("Source")
        capture("source", "Source attribution")
        self.adb("shell", "input", "keyevent", "KEYCODE_BACK")
        self.tap("Remove saved passage")
        self.node("Bookmark")
        self.tap("Contents")

        self.tap("Ayat al-Kursi")
        capture("reader-long", "Save passage")
        self.tap("Contents")

    def verify(self, metadata):
        manifest_path = BASELINE / "manifest.json"
        if not manifest_path.is_file():
            return "Candidate PNGs collected. Owner approval of the first emulator baseline is pending."
        if metadata["emulator_version"] == "unknown":
            raise RuntimeError("The emulator revision must be known to compare against an approved baseline.")
        approved = json.loads(manifest_path.read_text())
        if approved.get("profile") != metadata:
            raise RuntimeError("Emulator metadata differs from the approved baseline. Review the runner configuration.")
        if set(approved["cases"]) != set(self.cases):
            raise RuntimeError("Current screenshot cases differ from the approved baseline manifest.")
        changed = []
        for case in self.cases:
            reference = BASELINE / f"{case}.png"
            if hashlib.sha256(reference.read_bytes()).hexdigest() != approved["png_sha256"][case]:
                raise RuntimeError(f"Approved reference checksum differs for {case}")
            result = subprocess.run([
                sys.executable, COMPARATOR, "compare", reference,
                self.originals / f"{case}.png", self.output / "diffs" / case,
            ], check=False, timeout=60)
            if result.returncode == 1:
                changed.append(case)
            elif result.returncode != 0:
                raise RuntimeError(f"Pixel comparison failed to run for {case}")
        if changed:
            raise RuntimeError("Pixel changes in " + ", ".join(changed))
        return "All approved emulator states match exactly."

    def run(self, apk):
        metadata = self.settings()
        print(f"Emulator profile: {metadata}", flush=True)
        print(self.adb("install", apk).decode().strip(), flush=True)
        print(self.adb("shell", "monkey", "-p", PACKAGE, "-c", "android.intent.category.LAUNCHER", "1").decode().strip(), flush=True)
        self.theme("light")
        self.tap("Use dark theme")
        self.theme("dark")
        self.output.joinpath("candidate-manifest.json").write_text(json.dumps({
            "profile": metadata, "cases": self.cases,
            "source": os.environ.get("GATE01_APK_SOURCE_SHA") or os.environ.get("GITHUB_SHA"),
            "capture_source": os.environ.get("GITHUB_SHA"),
            "png_sha256": {case: hashlib.sha256((self.originals / f"{case}.png").read_bytes()).hexdigest()
                           for case in self.cases},
        }, indent=2) + "\n")
        print(self.verify(metadata), flush=True)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: gate01-emulator.py APK OUTPUT")
    EmulatorReview(Path(sys.argv[2])).run(Path(sys.argv[1]))
