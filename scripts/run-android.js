const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const readProperty = (file, key) => {
  const contents = fs.readFileSync(path.join(projectRoot, file), 'utf8');
  const match = contents.match(new RegExp(`^${key.replaceAll('.', '\\.')}=(.*)$`, 'm'));
  if (!match) throw new Error(`Missing ${key} in ${file}`);
  return match[1].trim().replaceAll('\\\\', '\\').replaceAll('\\', path.sep);
};

try {
  const sdkPath = path.normalize(readProperty('android/local.properties', 'sdk.dir'));
  const javaHome = path.normalize(readProperty('android/gradle.properties', 'org.gradle.java.home'));
  if (!fs.existsSync(path.join(sdkPath, 'platform-tools', 'adb.exe'))) {
    throw new Error(`Android SDK is missing at ${sdkPath}`);
  }
  if (!fs.existsSync(path.join(javaHome, 'bin', 'java.exe'))) {
    throw new Error(`JDK is missing at ${javaHome}`);
  }

  process.env.ANDROID_HOME = sdkPath;
  process.env.ANDROID_SDK_ROOT = sdkPath;
  process.env.JAVA_HOME = javaHome;
  // Gradle runs the Worklets validator from a short Windows alias outside the
  // package's dependency tree. Preserve its own semver resolution there.
  const worklets = path.dirname(require.resolve('react-native-worklets/package.json', { paths: [projectRoot] }));
  const semver = require.resolve('semver/package.json', { paths: [worklets] });
  process.env.NODE_PATH = [
    path.dirname(path.dirname(semver)),
    path.join(projectRoot, 'node_modules'),
    process.env.NODE_PATH,
  ].filter(Boolean).join(path.delimiter);
  process.env.PATH = [
    path.join(javaHome, 'bin'),
    path.join(sdkPath, 'platform-tools'),
    path.join(sdkPath, 'emulator'),
    process.env.PATH,
  ].filter(Boolean).join(path.delimiter);

  const args = process.argv.slice(2);
  const development = args.includes('--dev');
  const passthrough = args.filter((arg) => arg !== '--dev');

  if (development) {
    const expoPackage = require.resolve('expo/package.json', { paths: [projectRoot] });
    const expoCli = path.join(path.dirname(expoPackage), 'bin', 'cli');
    const result = spawnSync(process.execPath, [expoCli, 'run:android', ...passthrough], {
      cwd: projectRoot,
      env: process.env,
      stdio: 'inherit',
    });
    process.exit(result.status ?? 1);
  }

  const androidDir = path.join(projectRoot, 'android');
  const gradleArgs = [
    ':app:assembleRelease',
    '--offline',
    '--max-workers=1',
    '-PreactNativeArchitectures=arm64-v8a',
    '-x',
    'lintVitalRelease',
  ];
  const build = spawnSync(process.env.ComSpec || 'cmd.exe', [
    '/d',
    '/s',
    '/c',
    `gradlew.bat ${gradleArgs.join(' ')}`,
  ], {
    cwd: androidDir,
    env: process.env,
    stdio: 'inherit',
    windowsHide: true,
  });
  if (build.status !== 0) process.exit(build.status ?? 1);

  const apkPath = path.join(androidDir, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
  if (!fs.existsSync(apkPath)) throw new Error(`Release APK was not created at ${apkPath}`);

  const adbPath = path.join(sdkPath, 'platform-tools', 'adb.exe');
  const listedDevices = spawnSync(adbPath, ['devices'], { encoding: 'utf8', windowsHide: true });
  if (listedDevices.status !== 0) throw new Error(listedDevices.stderr || 'Unable to query Android devices.');
  const devices = (listedDevices.stdout || '')
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim().split(/\s+/))
    .filter((parts) => parts.length > 1 && parts[1] === 'device')
    .map(([serial]) => serial);
  const deviceFlag = passthrough.indexOf('--device');
  const requestedDevice = deviceFlag >= 0 ? passthrough[deviceFlag + 1] : null;
  const device = requestedDevice || (devices.length === 1 ? devices[0] : null);
  if (!device) {
    console.log(`Release APK created at ${apkPath}`);
    console.log('Connect one Android device or pass --device <serial> to install it.');
    process.exit(0);
  }
  if (!devices.includes(device)) throw new Error(`Android device ${device} is not connected and authorized.`);

  const adb = (adbArgs, options = {}) => {
    const result = spawnSync(adbPath, ['-s', device, ...adbArgs], {
      cwd: projectRoot,
      env: process.env,
      stdio: options.quiet ? 'ignore' : 'inherit',
      windowsHide: true,
    });
    if (result.status !== 0 && !options.ignoreFailure) process.exit(result.status ?? 1);
  };
  adb(['reverse', '--remove', 'tcp:8081'], { quiet: true, ignoreFailure: true });
  adb(['install', '-r', apkPath]);
  adb(['shell', 'am', 'force-stop', 'com.barakah.spiritualtracker']);
  adb(['shell', 'monkey', '-p', 'com.barakah.spiritualtracker', '1']);
  console.log('Installed and launched the standalone release app. It includes the JavaScript bundle and does not need Metro.');
} catch (error) {
  console.error(`Android setup error: ${error.message}`);
  console.error('Update android/local.properties and android/gradle.properties with the installed SDK and JDK paths.');
  process.exit(1);
}
