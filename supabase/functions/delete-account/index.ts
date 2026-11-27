// REVIEW ONLY. Deployment and function secrets are the owner's responsibility.
// @ts-ignore Deno resolves pinned npm imports; native TypeScript does not.
import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
// @ts-ignore Deno uses explicit TS extensions.
import {deletionHandler} from './handler.ts';
// @ts-ignore Explicit extension for Deno.
import {accessProofVerifier} from './verifyAccessProof.ts';
declare const Deno:{env:{get:(key:string)=>string|undefined};serve:(handler:(request:Request)=>Promise<Response>)=>void};
const url=Deno.env.get('SUPABASE_URL');const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!url||!secret)throw Error('Function configuration is incomplete.');
if(new URL(url).hostname!=='hskfztwamaogkvlmzxbf.supabase.co')throw Error('Review function is staging-only.');
const issuer=url.replace(/\/$/,'')+'/auth/v1';
const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
Deno.serve(deletionHandler({issuer,origins:(Deno.env.get('DELETE_ACCOUNT_ALLOWED_ORIGINS')??'').split(',').map(s=>s.trim()).filter(Boolean),now:()=>Date.now()/1000,
 verify:accessProofVerifier(admin.auth),
 admin:{
  async lookup(owner){const {data,error}=await admin.auth.admin.getUserById(owner);if(error){if(error.status===404&&error.code==='user_not_found')return 'missing';throw Error('Lookup failed.');}if(!data.user)throw Error('Ambiguous lookup.');return 'exists';},
  async removeRows(table,owner){const {error}=await admin.from(table).delete().eq('user_id',owner);if(error)throw Error('Row deletion unconfirmed.');},
  async removeUser(owner){const {error}=await admin.auth.admin.deleteUser(owner,false);if(error&&!(error.status===404&&error.code==='user_not_found'))throw Error('Auth deletion unconfirmed.');},
 },
}));
