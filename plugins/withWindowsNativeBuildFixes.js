const { withAppBuildGradle, withDangerousMod, withGradleProperties } = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const markerStart = '// @generated begin BarakahWindowsNativeBuildFixes';
const markerEnd = '// @generated end BarakahWindowsNativeBuildFixes';

function findSupportedJavaHome() {
  const candidates = [];
  if (process.env.JAVA_HOME) candidates.push(path.join(process.env.JAVA_HOME, 'bin', 'java.exe'));
  const fromPath = spawnSync('where.exe', ['java.exe'], { encoding: 'utf8', windowsHide: true });
  if (fromPath.status === 0) candidates.push(...fromPath.stdout.split(/\r?\n/).filter(Boolean));

  for (const javaExe of candidates) {
    if (!fs.existsSync(javaExe)) continue;
    const version = spawnSync(javaExe, ['-version'], { encoding: 'utf8', windowsHide: true });
    const text = `${version.stdout || ''}\n${version.stderr || ''}`;
    const major = Number(text.match(/version\s+"?(\d+)/i)?.[1]);
    if (Number.isFinite(major) && major >= 17) return path.dirname(path.dirname(javaExe));
  }
  return null;
}

function findAndroidSdk() {
  const candidates = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT];
  if (process.env.LOCALAPPDATA) candidates.push(path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'));
  candidates.push('C:/Users/wasif/AppData/Local/Android/Sdk');
  return candidates.find((candidate) => candidate && fs.existsSync(path.join(candidate, 'platform-tools', 'adb.exe')));
}

module.exports = function withWindowsNativeBuildFixes(config) {
  config = withAppBuildGradle(config, (modConfig) => {
    const gradle = modConfig.modResults;
    if (gradle.language !== 'groovy') {
      throw new Error('Barakah Windows native build fixes require Groovy app/build.gradle.');
    }

    const fixPath = path.join(__dirname, 'windows-native-build-fixes.gradle');
    const snippet = fs.readFileSync(fixPath, 'utf8').trim();
    const existing = gradle.contents;
    const start = existing.indexOf(markerStart);
    const end = existing.indexOf(markerEnd);
    if (start !== -1 && end !== -1) {
      gradle.contents = `${existing.slice(0, start)}${snippet}${existing.slice(end + markerEnd.length)}`;
    } else {
      gradle.contents = `${existing.trimEnd()}\n\n${snippet}\n`;
    }
    return modConfig;
  });

  config = withGradleProperties(config, (modConfig) => {
    if (process.platform === 'win32') {
      const javaHome = findSupportedJavaHome();
      if (javaHome) {
        modConfig.modResults = modConfig.modResults.filter((entry) => entry.key !== 'org.gradle.java.home');
        modConfig.modResults.push({
          type: 'property',
          key: 'org.gradle.java.home',
          value: javaHome.replaceAll('\\', '/'),
        });
      }
    }
    return modConfig;
  });

  config = withDangerousMod(config, ['android', async (modConfig) => {
    if (process.platform === 'win32') {
      const sdkPath = findAndroidSdk();
      if (!sdkPath) throw new Error('Android SDK not found. Set ANDROID_HOME or install it under the Windows user profile.');
      const androidDir = path.join(modConfig.modRequest.projectRoot, 'android');
      fs.writeFileSync(path.join(androidDir, 'local.properties'), `sdk.dir=${sdkPath.replaceAll('\\', '/')}\n`);

      const rootBuildGradlePath = path.join(androidDir, 'build.gradle');
      let rootBuildGradle = fs.readFileSync(rootBuildGradlePath, 'utf8');
      const nativePathFix = `// @generated begin BarakahWindowsNativeModulePathFix
if (System.getProperty("os.name").toLowerCase(Locale.ROOT).contains("windows")) {
  subprojects { nativeProject ->
    nativeProject.plugins.withId("com.android.library") {
      def nativeCmake = nativeProject.extensions.getByName("android").defaultConfig.externalNativeBuild.cmake
      nativeCmake.arguments("-DCMAKE_OBJECT_PATH_MAX=240")
    }
  }
}
// @generated end BarakahWindowsNativeModulePathFix`;
      const nativePathMarkerStart = '// @generated begin BarakahWindowsNativeModulePathFix';
      const nativePathMarkerEnd = '// @generated end BarakahWindowsNativeModulePathFix';
      const nativePathStart = rootBuildGradle.indexOf(nativePathMarkerStart);
      const nativePathEnd = rootBuildGradle.indexOf(nativePathMarkerEnd);
      if (nativePathStart !== -1 && nativePathEnd !== -1) {
        rootBuildGradle = `${rootBuildGradle.slice(0, nativePathStart)}${nativePathFix}${rootBuildGradle.slice(nativePathEnd + nativePathMarkerEnd.length)}`;
      } else {
        rootBuildGradle = `${rootBuildGradle.trimEnd()}\n\n${nativePathFix}\n`;
      }
      fs.writeFileSync(rootBuildGradlePath, rootBuildGradle);

      const settingsGradlePath = path.join(androidDir, 'settings.gradle');
      let settingsGradle = fs.readFileSync(settingsGradlePath, 'utf8');
      const workletsPathFix = `// @generated begin BarakahWindowsWorkletsPathFix
if (System.getProperty("os.name").toLowerCase(Locale.ROOT).contains("windows")) {
  def workletsProject = findProject(":react-native-worklets")
  if (workletsProject != null) workletsProject.projectDir = new File("C:/_g/worklets/android")
}
// @generated end BarakahWindowsWorkletsPathFix`;
      const workletsPathMarkerStart = '// @generated begin BarakahWindowsWorkletsPathFix';
      const workletsPathMarkerEnd = '// @generated end BarakahWindowsWorkletsPathFix';
      const workletsPathStart = settingsGradle.indexOf(workletsPathMarkerStart);
      const workletsPathEnd = settingsGradle.indexOf(workletsPathMarkerEnd);
      if (workletsPathStart !== -1 && workletsPathEnd !== -1) {
        settingsGradle = `${settingsGradle.slice(0, workletsPathStart)}${workletsPathFix}${settingsGradle.slice(workletsPathEnd + workletsPathMarkerEnd.length)}`;
      } else {
        settingsGradle = `${settingsGradle.trimEnd()}\n\n${workletsPathFix}\n`;
      }
      fs.writeFileSync(settingsGradlePath, settingsGradle);

      const autolinkingCli = require.resolve('expo/bin/autolinking', {
        paths: [modConfig.modRequest.projectRoot],
      });
      const autolinking = spawnSync(process.execPath, [
        autolinkingCli,
        'react-native-config',
        '--platform',
        'android',
        '--json',
        '--project-root',
        modConfig.modRequest.projectRoot,
      ], {
        cwd: modConfig.modRequest.projectRoot,
        encoding: 'utf8',
        windowsHide: true,
      });
      if (autolinking.status !== 0) {
        throw new Error(`Unable to resolve React Native packages for Windows: ${autolinking.stderr || autolinking.stdout}`);
      }
      const nativeDependencies = JSON.parse(autolinking.stdout).dependencies || {};
      const workletsPackageRoot = nativeDependencies['react-native-worklets']?.root;
      if (!workletsPackageRoot) throw new Error('React Native autolinking did not find react-native-worklets.');
      const workletsNodeModules = path.dirname(workletsPackageRoot);
      const workletsAliasNodeModules = path.join('C:/_g/worklets', 'node_modules');
      fs.mkdirSync(workletsAliasNodeModules, { recursive: true });
      for (const dependencyName of ['semver', 'react-native']) {
        const dependencyAlias = path.join(workletsAliasNodeModules, dependencyName);
        const dependencyTarget = path.join(workletsNodeModules, dependencyName);
        if (!fs.existsSync(dependencyAlias)) {
          fs.symlinkSync(dependencyTarget, dependencyAlias, 'junction');
        }
      }

      const wrapperPath = path.join(androidDir, 'gradlew.bat');
      let wrapper = fs.readFileSync(wrapperPath, 'utf8');
      if (!wrapper.includes('if not defined GRADLE_USER_HOME set')) {
        wrapper = wrapper.replace(
          'if "%OS%"=="Windows_NT" setlocal',
          'if "%OS%"=="Windows_NT" setlocal\r\nif not defined GRADLE_USER_HOME set "GRADLE_USER_HOME=%USERPROFILE%\\.gradle"',
        );
      }
      if (!wrapper.includes('Barakah JDK 17 fallback')) {
        const start = wrapper.indexOf(':findJavaFromJavaHome');
        const execute = wrapper.indexOf(':execute', start);
        if (start < 0 || execute < 0) throw new Error('Unrecognized Gradle Windows wrapper layout.');
        const replacement = `:findJavaFromJavaHome\r\n` +
          `set JAVA_HOME=%JAVA_HOME:"=%\r\n` +
          `set JAVA_EXE=%JAVA_HOME%/bin/java.exe\r\n` +
          `if exist "%JAVA_EXE%" goto barakahCheckJavaHome\r\n` +
          `goto barakahFindJavaOnPath\r\n` +
          `:barakahCheckJavaHome\r\n` +
          `call :barakahCheckJavaVersion\r\n` +
          `if %JAVA_MAJOR% GEQ 17 goto execute\r\n` +
          `:barakahFindJavaOnPath\r\n` +
          `set "JAVA_PATH="\r\n` +
          `for /f "delims=" %%j in ('where.exe java.exe 2^>nul') do if not defined JAVA_PATH set "JAVA_PATH=%%j"\r\n` +
          `if not defined JAVA_PATH goto barakahMissingJava\r\n` +
          `set "JAVA_EXE=%JAVA_PATH%"\r\n` +
          `for %%j in ("%JAVA_PATH%") do set "JAVA_HOME=%%~dpj.."\r\n` +
          `for %%j in ("%JAVA_HOME%") do set "JAVA_HOME=%%~fj"\r\n` +
          `call :barakahCheckJavaVersion\r\n` +
          `if %JAVA_MAJOR% GEQ 17 goto execute\r\n` +
          `:barakahMissingJava\r\n` +
          `echo ERROR: Android builds require JDK 17 or newer.\r\n` +
          `goto fail\r\n` +
          `:barakahCheckJavaVersion\r\n` +
          `set "JAVA_MAJOR=0"\r\n` +
          `set "JAVA_VERSION="\r\n` +
          `for /f "tokens=3" %%v in ('call "%JAVA_EXE%" -version 2^>^&1 ^| findstr /I "version"') do set "JAVA_VERSION=%%~v"\r\n` +
          `for /f "tokens=1 delims=." %%v in ("%JAVA_VERSION%") do set "JAVA_MAJOR=%%v"\r\n` +
          `exit /b 0\r\n` +
          `:execute`;
        wrapper = wrapper.slice(0, start) + replacement + wrapper.slice(execute + ':execute'.length);
        wrapper = wrapper.replace('if defined JAVA_HOME goto findJavaFromJavaHome', 'goto findJavaFromJavaHome');
        wrapper = wrapper.replace(':findJavaFromJavaHome', ':findJavaFromJavaHome\r\n@REM Barakah JDK 17 fallback');
        fs.writeFileSync(wrapperPath, wrapper);
      }
    }
    return modConfig;
  }]);

  return config;
};
