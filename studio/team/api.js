const roles=['admin','designer','reviewer','viewer']
const uid=()=>crypto.randomUUID(),now=()=>new Date().toISOString()
function empty(){return {members:{},keys:[],credits:100,spent:0,limit:24,blanks:['tee','hoodie'],batches:[],log:[],revision:0}}
function check(ok,msg='Access denied',code=403){if(!ok)throw {msg,code}}
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('')
export default {async fetch(req,env){
const u=new URL(req.url),path=u.pathname
if(!path.startsWith('/api/'))return env.ASSETS?env.ASSETS.fetch(req):new Response('Not found',{status:404})
const json=(v,status=200)=>Response.json(v,{status,headers:{'cache-control':'private, no-store'}})
try{
let bucket=env.BUCKET,record=await bucket.get('workspace.json'),s=record?await record.json():empty(),email=env.actor,owner=env.owner,role=email===owner?'owner':Object.hasOwn(s.members,email)?s.members[email]:null,key=req.headers.get('X-Studio-Key')
if(key){const digest=await hash(key);check(s.keys.some(k=>k.hash===digest));check(role);role='viewer';email='Export key'}
check(role,'Ask the owner for Studio access.',403)
let own=role==='owner',admin=own||role==='admin',edit=admin||role==='designer',qa=admin||role==='reviewer',viewer=role==='viewer',list=s.batches.flatMap(b=>b.items)
let log=(action,detail)=>s.log.unshift({actor:email,role,action,detail,at:now()})
let publicState=()=>({email,role,revision:s.revision,credits:viewer?null:s.credits,spent:own?s.spent:null,limit:s.limit,blanks:s.blanks,members:admin?s.members:{},keys:own?s.keys.map(k=>k.id):[],log:viewer?[]:s.log,batches:viewer?s.batches.map(b=>({...b,items:b.items.filter(v=>v.status==='approved')})).filter(b=>b.items.length):s.batches})
if(req.method==='GET'){
if(path==='/api/state')return json(publicState())
let [, ,kind,id]=path.split('/'),v=list.find(t=>t.id===id)
check(v&&(kind==='result'||kind==='source')&&(!viewer||(kind==='result'&&v.status==='approved')))
let o=await bucket.get(kind+'/'+(v.file||id));check(o,'Missing file',404);return new Response(o.body,{headers:{'content-type':kind==='result'?'image/webp':'image/png','cache-control':'private,no-store','x-content-type-options':'nosniff'}})}
check(req.method==='POST'&&!key&&req.headers.get('X-Studio')==='1')
let secret=null,cleanup=[]
if(path==='/api/render'){
check(edit);let f=await req.formData(),id=f.get('id'),v=list.find(t=>t.id===id)
check(v?.status==='draft'&&s.credits>0&&s.blanks.includes(v.blank),'Draft unavailable or no credits',409)
 v.file=uid();for(let kind of ['source','result']){let file=f.get(kind);check(file?.size>20&&file.size<12000000&&file.type===(kind==='source'?'image/png':'image/webp'),'Invalid render',400);await bucket.put(kind+'/'+(v.file||id),await file.arrayBuffer())}
v.status='qa_pending';s.credits--;s.spent++;log('Rendered',v.sku+' · '+id)
}else{
let a=await req.json()
if(path==='/api/batch'){
check(edit);check(Array.isArray(a.items)&&a.items.length&&a.items.length<=s.limit&&a.items.length<=s.credits,'Check batch limit and credits',400)
let seen=new Set(),items=a.items.map(t=>{let name=[t.sku,t.blank,t.color,t.angle].join('_').toLowerCase()
check(['black','white','original'].includes(t.ink)&&/^#[a-f0-9]{6}$/i.test(t.hex)&&t.flags.every(f=>typeof f==='string'&&f.length<120)&&t.placement&&Object.values(t.placement).every(Number.isFinite)&&!seen.has(name)&&/^[\w-]{1,48}$/.test(t.sku)&&s.blanks.includes(t.blank)&&['ivory','sage','pepper','rose','navy'].includes(t.color)&&['front','tight','clean'].includes(t.angle)&&Array.isArray(t.flags)&&Number.isFinite(t.dpi),'Invalid or duplicate variant',400);seen.add(name)
return {id:uid(),sku:t.sku,blank:t.blank,color:t.color,hex:t.hex,angle:t.angle,placement:t.placement,ink:t.ink,dpi:t.dpi,flags:t.flags,width:2048,height:2048,ratio:'1:1',status:'draft',notes:''}})
let b={id:uid(),created:now(),creator:email,items};s.batches.unshift(b);log('Template saved',JSON.stringify(items[0].placement)+' · '+b.id);log('Batch created',items.length+' variants · '+b.id)
}else if(path==='/api/decision'){check(qa);let v=list.find(t=>t.id===a.id);check(v?.status==='qa_pending','Already reviewed',409);check(['approved','rejected','qa_pending'].includes(a.status)&&typeof a.notes==='string'&&a.notes.length<=1000&&(a.status!=='rejected'||a.notes.trim()),'A rejection needs a reason.',400);Object.assign(v,{status:a.status,notes:a.notes.trim(),reviewer:email,reviewed:now()});log(a.status,v.sku+' · '+v.id+' · '+v.notes)
}else if(path==='/api/member'){check(admin);let addr=String(a.email).trim().toLowerCase();check(/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(addr)&&addr!==owner&&[...roles,'remove'].includes(a.role),'Invalid member',400);check(own||(!s.members[addr]&&['designer','reviewer','viewer'].includes(a.role)));if(a.role==='remove')delete s.members[addr];else s.members[addr]=a.role;log('Member '+a.role,addr)
}else if(path==='/api/rules'){check(admin);check(Number.isInteger(a.limit)&&a.limit>0&&a.limit<=48&&a.blanks?.length&&a.blanks.every(n=>['tee','hoodie'].includes(n)),'Select blanks and a limit from 1 to 48',400);s.limit=a.limit;s.blanks=a.blanks;log('Template & pack rules',a.blanks.join(', ')+' · '+a.limit)
}else if(path==='/api/key'){check(own);if(a.id)s.keys=s.keys.filter(k=>k.id!==a.id);else{secret=uid()+uid();s.keys.push({id:uid(),hash:await hash(secret)})}log(a.id?'Revoked key':'Created read-only key',a.id||'Approved assets')
}else if(path==='/api/credits'){check(own);s.credits+=100;log('Added test credits','100')}
else if(path==='/api/delete'){check(own&&a.confirm==='DELETE');cleanup=list.flatMap(v=>['source/'+(v.file||v.id),'result/'+(v.file||v.id)]);s.batches=[];s.log=[];log('Project deleted','All batches removed')}
else check(false)}
s.revision++;let saved=await bucket.put('workspace.json',JSON.stringify(s),{onlyIf:record?{etagMatches:record.etag}:{etagDoesNotMatch:'*'}});check(saved,'Workspace changed. Refresh and retry.',409)
for(let i=0;i<cleanup.length;i+=500)await bucket.delete(cleanup.slice(i,i+500))
return json({...publicState(),secret})
}catch(e){return json({error:e.msg||'Workspace request failed'},e.code||500)}
}}
