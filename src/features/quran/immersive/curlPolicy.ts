/** Prototype policy only; no tracker, bookmark or synchronization writes. */
export function curlTarget(page:number,direction:1|-1){return Number.isInteger(page)&&page>=1&&page<=604&&page+direction>=1&&page+direction<=604?page+direction:null;}
export function acceptCurl(distance:number,velocity:number,width:number,cancelled=false){return !cancelled&&Number.isFinite(distance)&&Number.isFinite(velocity)&&Number.isFinite(width)&&width>0&&(distance/width>=.45||(distance/width>=.12&&velocity>=900));}
export function textureIdentity(page:number,script:string,dark:boolean,width:number,height:number,scale:number){return JSON.stringify([page,script,dark,width,height,scale]);}
