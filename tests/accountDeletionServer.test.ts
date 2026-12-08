import {deletionHandler,type Claims,type Admin} from '../supabase/functions/delete-account/handler';
const A='11111111-1111-4111-8111-111111111111',now=10000;
function fixture(){let claims:Claims={sub:A,iss:'https://fixture.invalid/auth/v1',aud:'authenticated',role:'authenticated',iat:9900,exp:11000,amr:[{method:'password',timestamp:9900}]};const admin:Admin={lookup:jest.fn(async()=> 'exists'),removeUser:jest.fn(async()=>{})};const verify=jest.fn(async()=>claims);const handler=deletionHandler({verify,admin,issuer:'https://fixture.invalid/auth/v1',origins:['https://delete.fixture.invalid'],now:()=>now});return {admin,verify,claims,call:(body:unknown={},headers:Record<string,string>={Authorization:'Bearer signed'})=>handler(new Request('https://fixture.invalid',{method:'POST',headers,body:JSON.stringify(body)}))};}
it('hard-deletes only the owner from the verified JWT',async()=>{const f=fixture();expect((await f.call()).status).toBe(200);expect(f.admin.removeUser).toHaveBeenCalledTimes(1);expect(f.admin.removeUser).toHaveBeenCalledWith(A);});
it('denies missing bearer and invalid signature',async()=>{const f=fixture();expect((await f.call({},{})).status).toBe(401);f.verify.mockRejectedValue(Error('invalid'));expect((await f.call()).status).toBe(401);expect(f.admin.removeUser).not.toHaveBeenCalled();});
it.each(['sub','iss','aud','role'] as const)('denies invalid %s',async field=>{const f=fixture();f.claims[field]='invalid';expect((await f.call()).status).toBe(401);expect(f.admin.removeUser).not.toHaveBeenCalled();});
it('does not accept refreshed iat as fresh password evidence',async()=>{const f=fixture();f.claims.iat=9999;f.claims.amr=[{method:'password',timestamp:9000}];expect((await f.call()).status).toBe(401);expect(f.admin.removeUser).not.toHaveBeenCalled();});
it('fails closed for missing password AMR',async()=>{const f=fixture();delete f.claims.amr;expect((await f.call()).status).toBe(401);});
it('accepts exactly 300 seconds, rejects older or future authentication',async()=>{const f=fixture();f.claims.amr=[{method:'password',timestamp:9700}];expect((await f.call()).status).toBe(200);f.claims.amr=[{method:'password',timestamp:9699}];expect((await f.call()).status).toBe(401);f.claims.amr=[{method:'password',timestamp:10031}];expect((await f.call()).status).toBe(401);});
it('rejects client owner ids rather than acting on them',async()=>{const f=fixture();expect((await f.call({owner:'B'})).status).toBe(400);expect(f.admin.lookup).not.toHaveBeenCalled();});
it('already-gone signed status is idempotent even after token expiry; never deletes existing users',async()=>{const f=fixture();f.claims.exp=9999;(f.admin.lookup as jest.Mock).mockResolvedValue('missing');expect((await f.call({statusOnly:true})).status).toBe(200);expect(f.admin.removeUser).not.toHaveBeenCalled();(f.admin.lookup as jest.Mock).mockResolvedValue('exists');expect((await f.call({statusOnly:true})).status).toBe(409);expect((await f.call()).status).toBe(401);});
it.each(['lookup','auth'])('reports %s failure without false success',async phase=>{const f=fixture();const operation=phase==='lookup'?f.admin.lookup:f.admin.removeUser;(operation as jest.Mock).mockRejectedValue(Error('down'));const response=await f.call();expect(response.status).toBe(503);expect(await response.json()).toMatchObject({phase,retryable:true});});
it('enforces exact CORS allowlist including preflight',async()=>{const f=fixture();expect((await f.call({}, {Authorization:'Bearer signed',Origin:'https://evil.invalid'})).status).toBe(403);expect(f.verify).not.toHaveBeenCalled();const response=await f.call({}, {Authorization:'Bearer signed',Origin:'https://delete.fixture.invalid'});expect(response.headers.get('access-control-allow-origin')).toBe('https://delete.fixture.invalid');});

it('old issued access token cannot authorize an existing-user deletion even with a recent AMR',async()=>{const f=fixture();f.claims.iat=9600;expect((await f.call()).status).toBe(401);expect(f.admin.removeUser).not.toHaveBeenCalled();});
it('retry after a lost response is idempotent and performs no second delete',async()=>{const f=fixture();expect((await f.call()).status).toBe(200);(f.admin.lookup as jest.Mock).mockResolvedValue('missing');expect((await f.call()).status).toBe(200);expect(f.admin.removeUser).toHaveBeenCalledTimes(1);});

it('reconciles a committed hard delete whose response was lost',async()=>{
 const f=fixture();
 (f.admin.removeUser as jest.Mock).mockImplementationOnce(async()=>{
  (f.admin.lookup as jest.Mock).mockResolvedValue('missing');
  throw Error('Response lost');
 });
 expect((await f.call()).status).toBe(503);
 expect(await (await f.call()).json()).toEqual({status:'deleted',owner:A});
 expect(f.admin.removeUser).toHaveBeenCalledTimes(1);
});
