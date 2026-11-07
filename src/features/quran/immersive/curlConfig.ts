/** Central tuning values, in logical page coordinates. */
export const curlConfig = {
  radiusStart: 0.25, radiusEnd: 0.47, cornerTilt: Math.PI * 0.15,
  commitProgress: 0.5, commitVelocity: 800, releaseTravel: 1.8,
  spring: {mass: 1, stiffness: 120, damping: 18, overshootClamping: true},
  backsideOpacity: 0.2, shadowStrength: 0.22, edgeFeather: 1,
} as const;
export function shouldCommit(progress: number, velocity: number, cancelled = false) {
  'worklet';
  return !cancelled && Number.isFinite(progress) && Number.isFinite(velocity) &&
    (progress > curlConfig.commitProgress || velocity > curlConfig.commitVelocity);
}
