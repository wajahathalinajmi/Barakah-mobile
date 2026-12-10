const { spawnSync } = require('node:child_process');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');

const android = path.resolve(__dirname, '../android');
const windows = process.platform === 'win32';
const wrapper = windows ? 'gradlew.bat' : './gradlew';
if (!existsSync(path.join(android, wrapper))) {
  console.error('Generate the local development host as described in docs/ANDROID_DEVELOPMENT.md.');
  process.exit(1);
}

const appGradle = path.join(android, 'app', 'build.gradle');
if (!existsSync(appGradle) || !/^\s*applicationId\s+['"]com\.barakah\.spiritualtracker\.dev['"]/m.test(readFileSync(appGradle, 'utf8'))) {
  console.error('This Android host is for another package. Generate the Barakah Dev host before building.');
  process.exit(1);
}

const args = [':app:assembleDebug', '--build-cache', '-PreactNativeArchitectures=arm64-v8a'];
const command = windows ? process.env.ComSpec || 'cmd.exe' : wrapper;
const commandArgs = windows ? ['/d', '/c', wrapper, ...args] : args;
const startedAt = performance.now();
const result = spawnSync(command, commandArgs, { cwd: android, stdio: 'inherit' });
const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
console.log(`Development Gradle invocation: ${seconds}s`);
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
