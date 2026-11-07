/** Two temporary captures, released once, including late completions after cancellation. */
export function capturePair(front:()=>Promise<string>,next:()=>Promise<string>,release:(uri:string)=>void){
 let active=true;const files=new Set<string>();
 const dispose=()=>{for(const uri of files){files.delete(uri);release(uri);}};
 async function keep(request:()=>Promise<string>){const uri=await request();if(!active){release(uri);return null;}files.add(uri);return uri;}
 const promise=(async()=>{try{const a=await keep(front);if(a===null)return null;const b=await keep(next);return active&&b!==null?{front:a,next:b}:null;}catch(error){dispose();if(active)throw error;return null;}})();
 return {promise,isActive:()=>active,cancel(){active=false;dispose();}};
}
