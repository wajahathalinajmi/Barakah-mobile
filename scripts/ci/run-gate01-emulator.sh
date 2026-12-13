#!/usr/bin/env bash
set -euo pipefail

output=gate01-emulator-results
mkdir -p "$output"
collect_android_log() {
  adb -s emulator-5554 logcat -d -s AndroidRuntime ReactNativeJS > "$output/android-log.txt" || true
}
trap collect_android_log EXIT

printf '%s\n' "${GATE01_APK_SOURCE_SHA:-$GITHUB_SHA}" > "$output/source-revision.txt"
printf '%s\n' "$GITHUB_SHA" > "$output/capture-revision.txt"
apk=android/app/build/outputs/apk/release/app-release.apk
sha256sum "$apk" > "$output/apk-sha256.txt"
python3 scripts/ci/gate01-emulator.py "$apk" "$output" 2>&1 | tee "$output/capture.log" || {
  status=${PIPESTATUS[0]}
  message=$(tail -n 8 "$output/capture.log")
  message=${message//'%'/'%25'}
  message=${message//$'\n'/'%0A'}
  message=${message//$'\r'/'%0D'}
  printf '::error title=Gate 01 screenshot capture::%s\n' "$message"
  exit "$((status == 0 ? 1 : status))"
}
