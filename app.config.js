// Build profiles are explicit opt-ins.
module.exports = ({ config }) => {
  if (process.env.BARAKAH_INDEX_EMULATOR === '1') {
    if (process.env.CI !== 'true' || process.env.EXPO_PUBLIC_INDEX_EMULATOR !== '1') {
      throw new Error('The Surah index fixture is restricted to CI.');
    }
    return {
      ...config,
      name: 'Barakah Index Emulator',
      scheme: 'barakah-index-emulator',
      android: { ...config.android, package: 'com.barakah.spiritualtracker.indexqa', intentFilters: [] },
    };
  }

  if (process.env.BARAKAH_LOCAL_DEV !== '1') return config;

  return {
    ...config,
    name: 'Barakah Dev',
    scheme: 'barakah-dev',
    android: {
      ...config.android,
      package: 'com.barakah.spiritualtracker.dev',
      intentFilters: [],
    },
  };
};
