import Constants from 'expo-constants';
export function stagingCurlEnabled(){const id=Constants.expoConfig?.android?.package;return id==='com.barakah.spiritualtracker.cloudqa'||id==='com.barakah.spiritualtracker.staging';}
