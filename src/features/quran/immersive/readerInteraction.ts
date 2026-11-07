/** Staging full-page reader: short intentional horizontal swipes, no scroll arbitration. */
export function readerSwipeCommits(distance:number,vertical:number,velocity:number){
 'worklet';
 return Number.isFinite(distance)&&Number.isFinite(vertical)&&Number.isFinite(velocity)&&distance>=6&&Math.abs(distance)>Math.abs(vertical)*1.1&&(distance>=12||velocity>=200);
}
export const readerSpring={mass:.7,stiffness:250,damping:28,overshootClamping:true} as const;
