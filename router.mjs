import original from './plan-for-me-worker.mjs'
import {jwtVerify,createRemoteJWKSet} from './identity-lib.mjs'
const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
const sid='__Host-timasla_sid', challenge='__Host-timasla_nonce'
const random=()=>crypto.randomUUID()+crypto.randomUUID()
async function digest(s){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
function json(data,status=200,cookies=[]){
 const h=new Headers({'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'})
 for(const [name,value,seconds] of cookies)h.append('Set-Cookie',name+'='+value+'; Secure; Path=/; HttpOnly; SameSite=Lax; Max-Age='+seconds)
 return new Response(JSON.stringify(data),{status,headers:h})
}
async function account(req,env,url){
 const clientId=(env.GOOGLE_CLIENT_ID||'642372017872-j1iu3cfednguopjru07oepmognc7hj0a.apps.googleusercontent.com').trim()
 const enabled=['https://timasla.com','https://www.timasla.com'].includes(url.origin)&&/^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId)&&!!env.DB
 const action=url.pathname.slice('/studio-auth/'.length)
 if(!['session','challenge','google','logout'].includes(action))return json({},404)
 if(req.method!==(action==='session'?'GET':'POST'))return json({},405)
 if(req.method==='POST'&&(req.headers.get('Origin')!==url.origin||req.headers.get('X-Timasla')!=='studio'))return json({},403)
 if(!enabled)return json({enabled:false,user:null},action==='session'?200:503)
 const cookies=Object.fromEntries((req.headers.get('Cookie')||'').split(';').map(x=>x.trim().split('=')))
 const token=cookies[sid],nonce=cookies[challenge],now=Math.floor(Date.now()/1000)
 if(action==='session'&&!token)return json({enabled:true,user:null})
 const stmt=(sql,...args)=>env.DB.prepare(sql).bind(...args)
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS timasla_auth_v1 (id TEXT PRIMARY KEY, profile TEXT, expires INTEGER NOT NULL)').run()
 if(action==='session'){
  const entry=await stmt('SELECT profile FROM timasla_auth_v1 WHERE id=? AND expires>? AND profile IS NOT NULL',await digest(token),now).first()
  return json({enabled:true,user:entry?JSON.parse(entry.profile):null})
 }
 if(action==='logout'){
  if(token)await stmt('DELETE FROM timasla_auth_v1 WHERE id=?',await digest(token)).run()
  return json({user:null},200,[[sid,'',0],[challenge,'',0]])
 }
 if(action==='challenge'){
  const value=random()
  await env.DB.batch([stmt('DELETE FROM timasla_auth_v1 WHERE expires<=?',now),stmt('INSERT INTO timasla_auth_v1(id,expires) VALUES(?,?)',await digest(value),now+600)])
  return json({clientId,nonce:value},200,[[challenge,value,600]])
 }
 if(!nonce||!req.headers.get('Content-Type')?.startsWith('application/json')||Number(req.headers.get('Content-Length'))>16000)return json({},400)
 const body=await req.json().catch(()=>null)
 if(typeof body?.credential!=='string'||body.credential.length>15000)return json({},400)
 let claims
 try{claims=(await jwtVerify(body.credential,keys,{issuer:['https://accounts.google.com','accounts.google.com'],audience:clientId,algorithms:['RS256'],requiredClaims:['exp','iat','sub','nonce'],maxTokenAge:'10m',clockTolerance:10})).payload}catch{return json({},401)}
 if(claims.nonce!==nonce||!claims.sub||claims.email_verified!==true||typeof claims.email!=='string'||(claims.azp&&claims.azp!==clientId))return json({},401)
 const once=await stmt('DELETE FROM timasla_auth_v1 WHERE id=? AND profile IS NULL AND expires>?',await digest(nonce),now).run()
 if(once.meta.changes!==1)return json({},401)
 const user={key:await digest('Timasla/Google/'+claims.sub),name:String(claims.name||'').slice(0,70),email:claims.email}
 const value=random(),ttl=604800
 const ops=[stmt('INSERT INTO timasla_auth_v1(id,profile,expires) VALUES(?,?,?)',await digest(value),JSON.stringify(user),now+ttl)]
 if(token)ops.push(stmt('DELETE FROM timasla_auth_v1 WHERE id=?',await digest(token)))
 await env.DB.batch(ops)
 return json({user},200,[[sid,value,ttl],[challenge,'',0]])
}
export default {async fetch(req,env,ctx){
 const url=new URL(req.url)
 if(!url.pathname.startsWith('/studio-auth/'))return original.fetch(req,env,ctx)
 try{return await account(req,env,url)}catch{return json({error:'Sign-in temporarily unavailable'},503)}
}}
