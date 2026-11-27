// Review-only, dependency-injected handler. Never logs request bodies or identities.
export type Claims={sub?:unknown;iss?:unknown;aud?:unknown;role?:unknown;iat?:unknown;exp?:unknown;nbf?:unknown;amr?:unknown};
export type Admin={lookup:(owner:string)=>Promise<'exists'|'missing'>;removeRows:(table:'user_tracker_data'|'user_tracker_mutations',owner:string)=>Promise<void>;removeUser:(owner:string)=>Promise<void>};
export type Dependencies={verify:(token:string)=>Promise<Claims>;admin:Admin;issuer:string;origins:string[];now:()=>number};
export function deletionHandler(deps:Dependencies){return async(request:Request):Promise<Response>=>{
 const origin=request.headers.get('origin');const allowed=!origin||deps.origins.includes(origin);
 const headers:Record<string,string>={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
 if(origin&&allowed){headers['Access-Control-Allow-Origin']=origin;headers['Access-Control-Allow-Headers']='authorization, apikey, content-type';headers['Access-Control-Allow-Methods']='POST, OPTIONS';}
 const result=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
 if(!allowed)return result(403,{code:'origin_denied'});
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return result(405,{code:'method_not_allowed'});
 const bearer=request.headers.get('authorization');if(!bearer?.startsWith('Bearer '))return result(401,{code:'unauthorized'});
 let phase='validation';
 try{
  if(Number(request.headers.get('content-length')??0)>1024)return result(413,{code:'request_too_large'});
  const raw=await request.text();if(raw.length>1024)return result(413,{code:'request_too_large'});
  const body=JSON.parse(raw||'{}');if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>k!=='statusOnly')||(body.statusOnly!==undefined&&typeof body.statusOnly!=='boolean'))return result(400,{code:'invalid_request'});
  const c=await deps.verify(bearer.slice(7));const now=deps.now();
  if(typeof c.sub!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c.sub)||c.iss!==deps.issuer||c.role!=='authenticated'||!(c.aud==='authenticated'||Array.isArray(c.aud)&&c.aud.includes('authenticated'))||typeof c.iat!=='number'||!Number.isFinite(c.iat)||c.iat>now+30||typeof c.exp!=='number'||!Number.isFinite(c.exp)||c.exp<=c.iat||(c.nbf!==undefined&&(typeof c.nbf!=='number'||c.nbf>now)))return result(401,{code:'unauthorized'});
  if(!body.statusOnly&&c.exp<=now)return result(401,{code:'expired'});
  phase='lookup';if(await deps.admin.lookup(c.sub)==='missing')return result(200,{status:'deleted',owner:c.sub});
  if(body.statusOnly)return result(409,{code:'reauthenticate'});
  const methods=Array.isArray(c.amr)?c.amr:[];
  const fresh=methods.some((a:unknown)=>{const m=a as {method?:unknown;timestamp?:unknown};return m?.method==='password'&&typeof m.timestamp==='number'&&Number.isFinite(m.timestamp)&&m.timestamp<=now+30&&m.timestamp>=now-300;});
  if(!fresh||c.iat<now-300)return result(401,{code:'fresh_password_required'});
  phase='tracker';await deps.admin.removeRows('user_tracker_data',c.sub);
  phase='receipts';await deps.admin.removeRows('user_tracker_mutations',c.sub);
  phase='auth';await deps.admin.removeUser(c.sub);
  return result(200,{status:'deleted',owner:c.sub});
 }catch{return result(phase==='validation'?401:503,{code:phase==='validation'?'unauthorized':'deletion_unconfirmed',phase,retryable:phase!=='validation'});}
};}
