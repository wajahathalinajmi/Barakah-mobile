import type {QuranAyah} from '@/services/quranResources';
export type PreviewFrame={page:number;dark:boolean;colored:boolean;current:QuranAyah[];next:QuranAyah[];key:string};
/** Readiness is local to a single source/edition/viewport identity. */
export function canPrepareFrame(frame:PreviewFrame|null,key:string,target:number|null,reduced:boolean,currentFits:boolean,nextFits:boolean,synthetic=false){
 if(!frame||frame.key!==key||target===null||Math.abs(target-frame.page)!==1||reduced||!currentFits||!nextFits)return false;
 return synthetic||(frame.current.length>0&&frame.next.length>0&&frame.current.every(a=>a.page===frame.page)&&frame.next.every(a=>a.page===target));
}
/** Prepared adjacent content is promoted atomically; new capture waits for next source. */
export function promoteAdjacent(frame:PreviewFrame,target:number|null,nextKey:string,synthetic=false):PreviewFrame|null{
 if(target===null||target<1||target>604||Math.abs(target-frame.page)!==1||(!synthetic&&(!frame.next.length||frame.next.some(a=>a.page!==target))))return null;
 return {...frame,page:target,current:frame.next,next:[],key:nextKey+':handoff'};
}
