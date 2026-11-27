// Verification uses the supported Auth SDK's WebCrypto path. Header parsing
// only rejects unsupported inputs; it never grants authorization.
// @ts-ignore Explicit extension for the Deno runtime.
import type {Claims} from './handler.ts';
export type ClaimsVerifier={getClaims:(token:string,options:{allowExpired:boolean})=>Promise<{data:{claims:Claims}|null;error:unknown}>};
export function accessProofVerifier(auth:ClaimsVerifier){return async(token:string):Promise<Claims>=>{
 if(token.length>32768||!globalThis.crypto?.subtle)throw Error('Unsupported proof.');
 const parts=token.split('.');if(parts.length!==3||parts.some(p=>!p))throw Error('Invalid proof.');
 const header=JSON.parse(atob(parts[0].replace(/-/g,'+').replace(/_/g,'/')));
 if(!['ES256','RS256'].includes(header.alg)||typeof header.kid!=='string'||!header.kid||header.kid.length>200)throw Error('Unsupported signing method.');
 // Expired signed proofs are usable ONLY for owner-gone status. The handler
 // still enforces expiry and password recency before every destructive action.
 const {data,error}=await auth.getClaims(token,{allowExpired:true});
 if(error||!data?.claims)throw Error('Invalid proof.');return data.claims;
};}
