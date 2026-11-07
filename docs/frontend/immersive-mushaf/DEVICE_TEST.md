# Device validation (not yet performed)

Branch: codex/mushaf-shader-validation-20261104. Cylinder remains default. Do not install the production package. Build only after final TypeScript and dependency gates pass.

Use the existing separate staging workspace, after copying the reviewed immersive source folder, fixtures and app/mushaf-evidence.tsx and aligning its package/lockfile dependencies. Preserve its staging configuration and custom native registration. Never copy production app.json or environment files.

```powershell
Set-Location C:/Users/wasif/AppData/Local/Temp/Barakah-B01-Staging/native-staging-project
pnpm install --frozen-lockfile
pnpm typecheck
# Inspect app.json: package must be com.barakah.spiritualtracker.staging.
# Check staging Supabase endpoint and independent storage before installation.
pnpm android:dev -- --device
# This builds AND installs: obtain device-test approval first.
adb shell am start -a android.intent.action.VIEW -d barakah-staging://mushaf-evidence -p com.barakah.spiritualtracker.staging
adb logcat -v time ReactNativeJS:I '*:S' | Select-String 'Mushaf curl'
```

Native build needs the repository's configured JDK/Android SDK. Keep Metro running and use adb reverse tcp:8081 tcp:8081 for a USB-connected dev build when necessary. The route renders nothing in release builds.

Capture the compile-result log (including null/exception errors), device/model/API, dimensions and pixel density. Select exact fold presets 0.25, 0.5 and 0.75 and capture each screen, holding radius/angle/touch Y fixed. Save via adb shell screencap -p /sdcard/mushaf-evidence.png followed by adb pull; do not redirect binary screenshot output through Windows PowerShell.

Sweep the fold slider slowly for 10 seconds and quickly for 10 seconds. Record overlay JS RAF and UI callback FPS; they are sampled callback rates, not GPU presentation or proof of no dropped frames. Record texture dimensions/count and RGBA-byte estimate; it excludes driver allocations and intermediate surfaces. Collect independent gfxinfo/Perfetto evidence before asserting performance acceptance.

No physical testing, build, or installation was performed for this iteration. Shader remains opt-in even after compilation: visual quality must also be assessed.
