/** Same expo-constants identity contract used by the existing staging preview.
 * Load only at an eligible feature boundary; unavailable identity fails closed. */
export function practiceIdentity():unknown {
 try{return require('expo-constants').default?.expoConfig?.android?.package;}catch{return undefined;}
}
