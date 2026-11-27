import {createClient} from '@supabase/supabase-js';
import {deletionHandler} from '../supabase/functions/delete-account/handler';
import {accessProofVerifier} from '../supabase/functions/delete-account/verifyAccessProof';
const {readFileSync}=require('node:fs'),ts=require('typescript'),{webcrypto}=require('node:crypto'),{Buffer}=require('node:buffer');
it('executes review entry wiring with real SDK/JWKS verification and mocked HTTP, never opening a listener',async()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'crypto');Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
 try{
 const owner='11111111-1111-4111-8111-111111111111',base='https://hskfztwamaogkvlmzxbf.supabase.co',now=Math.floor(Date.now()/1000);const pair=await webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);const jwk={...await webcrypto.subtle.exportKey('jwk',pair.publicKey),kid:'entry-synthetic-key',alg:'ES256'};
 const header=Buffer.from(JSON.stringify({alg:'ES256',kid:jwk.kid})).toString('base64url');const body=Buffer.from(JSON.stringify({sub:owner,iss:base+'/auth/v1',aud:'authenticated',role:'authenticated',iat:now-1,exp:now+300,amr:[{method:'password',timestamp:now-1}]})).toString('base64url');const input=header+'.'+body;const sig=await webcrypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,Buffer.from(input));const token=input+'.'+Buffer.from(sig).toString('base64url');
 const requests:{method:string;path:string}[]=[];
 const fakeFetch=jest.fn(async(url:any,options:any={})=>{const u=new URL(String(url));const method=options.method??'GET';requests.push({method,path:u.pathname+u.search});if(u.pathname.endsWith('/.well-known/jwks.json'))return new Response(JSON.stringify({keys:[jwk]}),{status:200,headers:{'Content-Type':'application/json'}});if(u.pathname==='/auth/v1/admin/users/'+owner)return new Response(JSON.stringify({id:owner}),{status:200,headers:{'Content-Type':'application/json'}});if(method==='DELETE'&&u.pathname.startsWith('/rest/v1/user_tracker_'))return new Response(null,{status:204});throw Error('Unexpected mock HTTP request');});
 let served:((request:Request)=>Promise<Response>)|undefined;
 const sdk={createClient:(url:string,key:string,options:any)=>createClient(url,key,{...options,global:{fetch:fakeFetch as any}})};
 const env={get:(key:string)=>({'SUPABASE_URL':base,'SUPABASE_SERVICE_ROLE_KEY':'synthetic-server-fixture','DELETE_ACCOUNT_ALLOWED_ORIGINS':'https://delete.fixture.invalid'} as Record<string,string>)[key]};
 const compiled=ts.transpileModule(readFileSync('supabase/functions/delete-account/index.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','Deno','exports',compiled)((name:string)=>{if(name.startsWith('npm:@supabase/supabase-js@'))return sdk;if(name==='./handler.ts')return {deletionHandler};if(name==='./verifyAccessProof.ts')return {accessProofVerifier};throw Error('Unexpected review import');},{env,serve:(handler:any)=>{served=handler;}},{});
 expect(served).toBeDefined();const response=await served!(new Request(base+'/functions/v1/delete-account',{method:'POST',headers:{Authorization:'Bearer '+token},body:'{}'}));expect(response.status).toBe(200);expect(await response.json()).toEqual({status:'deleted',owner});
 expect(requests.filter(r=>r.method==='DELETE')).toEqual([{method:'DELETE',path:'/rest/v1/user_tracker_data?user_id=eq.'+owner},{method:'DELETE',path:'/rest/v1/user_tracker_mutations?user_id=eq.'+owner},{method:'DELETE',path:'/auth/v1/admin/users/'+owner}]);
 }finally{if(previous)Object.defineProperty(globalThis,'crypto',previous);}
});
