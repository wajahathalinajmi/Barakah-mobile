// Build profiles are explicit opt-ins.
module.exports = ({ config }) => {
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
