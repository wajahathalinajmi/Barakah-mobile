const appConfig = require('../app.config.js') as (
  input: { config: typeof appJson.expo },
) => typeof appJson.expo;
const appJson = require('../app.json') as {
  expo: { name: string; scheme: string; android: { package: string; intentFilters: unknown[] } };
};

const keys = ['CI', 'BARAKAH_GATE01_EMULATOR', 'EXPO_PUBLIC_GATE01_EMULATOR', 'BARAKAH_LOCAL_DEV'] as const;
let original: Map<string, string | undefined>;

beforeEach(() => {
  original = new Map(keys.map(key => [key, process.env[key]]));
  for (const key of keys) delete process.env[key];
});

afterEach(() => {
  for (const [key, value] of original) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('a bundle flag alone leaves the normal app identity intact', () => {
  process.env.EXPO_PUBLIC_GATE01_EMULATOR = '1';
  expect(appConfig({ config: appJson.expo })).toBe(appJson.expo);
});

test('the emulator build requires an explicit CI opt-in and has its own package and scheme', () => {
  process.env.BARAKAH_GATE01_EMULATOR = '1';
  process.env.EXPO_PUBLIC_GATE01_EMULATOR = '1';
  expect(() => appConfig({ config: appJson.expo })).toThrow(/reserved for its CI workflow/);

  process.env.CI = 'true';
  expect(appConfig({ config: appJson.expo })).toMatchObject({
    scheme: 'barakah-gate01-emulator',
    android: { package: 'com.barakah.spiritualtracker.gate01emu', intentFilters: [] },
  });
  expect(appJson.expo.android.package).toBe('com.barakah.spiritualtracker');
});
