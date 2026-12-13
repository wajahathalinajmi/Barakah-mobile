#!/usr/bin/env bash
set -euo pipefail

output=gate01-emulator-results
mkdir -p "$output"
collect_android_log() {
  adb -s emulator-5554 logcat -d -s AndroidRuntime ReactNativeJS > "$output/android-log.txt" || true
}
trap collect_android_log EXIT

printf '%s\n' "$GITHUB_SHA" > "$output/source-revision.txt"
apk=android/app/build/outputs/apk/release/app-release.apk
sha256sum "$apk" > "$output/apk-sha256.txt"
python3 scripts/ci/gate01-emulator.py "$apk" "$output" | tee "$output/capture.log"
