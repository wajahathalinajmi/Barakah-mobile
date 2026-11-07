export type RecoveryCredentials={kind:'code';code:string}|{kind:'tokens';access_token:string;refresh_token:string};
export function recoveryCredentials(raw:string,schemes:readonly string[]):RecoveryCredentials|null{
 try{const url=new URL(raw);if(!schemes.includes(url.protocol.slice(0,-1))||url.username||url.password||url.port)return null;
 const route=`${url.hostname}${url.pathname}`.replace(/^\/+|\/+$/g,'');if(route!=='reset-password')return null;
 const code=url.searchParams.get('code');const fragment=new URLSearchParams(url.hash.slice(1));const access_token=fragment.get('access_token'),refresh_token=fragment.get('refresh_token');
 if(code&&(access_token||refresh_token))return null;if(code)return {kind:'code',code};if(access_token&&refresh_token)return {kind:'tokens',access_token,refresh_token};return null;
 }catch{return null;}
}
