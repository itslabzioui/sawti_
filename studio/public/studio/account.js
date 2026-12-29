const studioAuth=(()=>{
 let session={enabled:false,user:null}
 const request=async(action,body={})=>{
 const opts=action==='session'?{}:{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json','X-Timasla':'studio'}}
 const response=await fetch('/studio-auth/'+action,{...opts,cache:'no-store',signal:AbortSignal.timeout(10000)})
 if(!response.ok)throw Error('Please try again.')
 return response.json()
 }
 const channel='BroadcastChannel' in window?new BroadcastChannel('Timasla-account'):null
 function reload(){channel?.postMessage('refresh');history.replaceState(null,'','#overview');location.reload()}
 if(self===top&&channel)channel.onmessage=()=>location.reload()
 async function login(){
 modal('Your workspace','<p>Sign in to use a separate workspace in this browser. Guest projects stay in Guest. Export and import a project to transfer it.</p><div style="margin:22px auto" id="signin">Connecting to Google…</div><p><a href="/privacy" target="_blank" rel="noopener">Privacy policy</a></p>')
 const slot=document.querySelector('#signin')
 try{
 const {clientId,nonce}=await request('challenge')
 if(!window.google?.accounts?.id)await new Promise((ok,no)=>{let j=document.createElement('script');j.src='https://accounts.google.com/gsi/client';j.async=true;j.onload=ok;j.onerror=no;document.head.append(j)})
 if(!slot.isConnected)return
 slot.replaceChildren()
 google.accounts.id.initialize({client_id:clientId,nonce,auto_select:false,callback:async({credential})=>{
 try{slot.textContent='Verifying your account…';const result=await request('google',{credential});if(!result.user)throw Error();reload()}catch{slot.textContent='Could not verify this account. Close and retry.'}}})
 google.accounts.id.renderButton(slot,{theme:'outline',size:'large',shape:'pill',text:'signin_with',width:250})
 }catch{slot.textContent='Google could not load. Check your connection and retry.'}
 }
 async function signout(){try{await request('logout');window.google?.accounts?.id?.disableAutoSelect();reload()}catch{toast('Sign-out failed. Reconnect and try again.')}}
 async function init(){
 try{session=await request('session')}catch{session={enabled:false,user:null,offline:true}}
 if(session.user&&!/^[a-f0-9]{64}$/.test(session.user.key))session={enabled:false,user:null}
 if(self===top){
 document.addEventListener('visibilitychange',async()=>{if(document.hidden||!session.enabled)return
 try{const now=await request('session');if(now.user?.key!==session.user?.key)location.reload()}catch{if(session.user)location.reload()}})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 }
 }
 return {init,login,signout,get session(){return session}}
})()
const localAccount=()=>self!==top&&new URLSearchParams(location.search).has('panel')?parent.studioAuthSession():studioAuth.session
function studioAuthSession(){return studioAuth.session}
const dbName=n=>n+(localAccount().user?':'+localAccount().user.key:'')
const prefsStore=new Proxy({},{
 get:(_,k)=>localStorage.getItem(dbName(String(k))),
 set:(_,k,v)=>{localStorage.setItem(dbName(String(k)),String(v));return true}
})
async function launchStudio(){
 const signin=location.hash==='#signin'
 if(signin)history.replaceState(null,'','#overview')
 await studioAuth.init()
 if(!studioAuth.session.user){
 document.body.innerHTML='<main><p>Sign in to open Studio. <a href="/studio/">Continue with Google</a></p></main>'
 return
 }
 const names=['store','local','batch','hub','transfer']
 try{for(let n of names)await new Promise((ok,no)=>{let s=document.createElement('script');s.src=n+'.js?v=st29d';s.onload=ok;s.onerror=no;document.body.append(s)})
 await start()

 }catch{document.querySelector('article').innerHTML='<p>Studio could not load. <a href="/studio/">Reload Studio</a></p>'}}
function accountArea(){
 const s=studioAuth.session
 if(!s.enabled)return ''
 if(!s.user)return '<button onclick="studioAuth.login()" class="accountBtn">Sign in with Google</button>'
 return '<small style="text-transform:none;word-break:break-all;letter-spacing:0">'+esc(s.user.email)+'</small><button class="accountBtn" onclick="studioAuth.signout()">Sign out</button>'
}
