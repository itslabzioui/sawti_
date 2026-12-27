import app from './api.js'
const deny=()=>new Response('Studio login required',{status:401,headers:{'WWW-Authenticate':'Basic realm="Timasla Studio"','Cache-Control':'no-store'}})
export default {async fetch(req,env){
 const url=new URL(req.url)
 if(url.pathname==='/studio')return Response.redirect(url.origin+'/studio/',308)
 if(!url.pathname.startsWith('/studio/'))return new Response('Outside Studio',{status:404})
 if(!env.STUDIO_USERS||!env.STUDIO_OWNER||!env.BUCKET)return new Response('Studio setup incomplete',{status:503})
 let actor,secret,users
 try{
 const auth=req.headers.get('authorization')||''
 if(!auth.startsWith('Basic '))return deny()
 const raw=atob(auth.slice(6)),split=raw.indexOf(':')
 if(split<1)return deny()
 actor=raw.slice(0,split).toLowerCase()
 secret=raw.slice(split+1)
 users=JSON.parse(env.STUDIO_USERS)
 }catch{return deny()}
 if(!Object.hasOwn(users,actor)||typeof users[actor]!=='string'||secret.length<32)return deny()
 const digest=s=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
 const [left,right]=await Promise.all([digest(secret),digest(users[actor])])
 if(!crypto.subtle.timingSafeEqual(left,right))return deny()
 if(req.method==='POST'&&req.headers.get('Origin')!==url.origin)return new Response('Invalid origin',{status:403})
 const api=url.pathname.startsWith('/studio/api/')
 url.pathname=url.pathname.slice(7)
 const headers=new Headers(req.headers)
 headers.delete('authorization')
 const clean=new Request(api?url:req.url,{method:req.method,headers,body:req.body,duplex:'half'})
 const result=api?await app.fetch(clean,{BUCKET:env.BUCKET,actor,owner:env.STUDIO_OWNER.toLowerCase()}):await env.ASSETS.fetch(clean)
 const response=new Response(result.body,result)
 response.headers.set('Cache-Control','private, no-store')
 return response
}}
