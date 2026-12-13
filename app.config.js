// Build profiles are explicit opt-ins.
module.exports = ({ config }) => {
  if (process.env.BARAKAH_GATE01_EMULATOR === '1') {
    if (process.env.CI !== 'true' || process.env.EXPO_PUBLIC_GATE01_EMULATOR !== '1') {
      throw new Error('The Gate 01 emulator package is reserved for its CI workflow.');
    }
    return {
      ...config,
      name: 'Barakah Gate 01 Emulator',
      scheme: 'barakah-gate01-emulator',
      android: {
        ...config.android,
        package: 'com.barakah.spiritualtracker.gate01emu',
        intentFilters: [],
      },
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
