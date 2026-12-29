const localDB=new Promise((ok,fail)=>{
 const r=indexedDB.open(dbName('Timasla-Personal-Studio'),1)
 r.onupgradeneeded=()=>r.result.createObjectStore('workspace')
 r.onsuccess=()=>ok(r.result)
 r.onerror=()=>fail(r.error)
})
const assetURLs=new Map()
function localURL(v,k){
 const key=v.id+'/'+k
 if(!assetURLs.has(key))assetURLs.set(key,URL.createObjectURL(v[k]))
 return assetURLs.get(key)
}
async function localApi(path,data){
 const db=await localDB
 return new Promise((ok,fail)=>{
 let tx=db.transaction('workspace','readwrite'),store=tx.objectStore('workspace'),get=store.get('personal'),s
 tx.oncomplete=()=>ok(s)
 tx.onabort=()=>fail(tx.error||Error('Storage unavailable'))
 get.onsuccess=()=>{try{
 s=get.result||{email:'Local',role:'personal',credits:100,limit:24,blanks:['tee','hoodie'],batches:[],log:[]}
 const now=new Date().toISOString(),id=()=>crypto.randomUUID()
 const log=(action,detail)=>s.log.unshift({actor:'This browser',role:'personal',action,detail,at:now})
 if(path==='state')return
 if(path==='batch'){
 if(data.items.length>s.limit||data.items.length>s.credits)throw Error('Check batch size and test credits.')
 const batch={id:id(),created:now,items:data.items.map(v=>({...v,id:id(),width:2048,height:2048,ratio:'1:1',status:'draft',notes:''}))}
 s.batches.unshift(batch);log('Batch created',batch.id+' · '+batch.items.length+' variants')
 }else if(path==='clear'){store.clear();return}
 else if(path==='credits'){s.credits+=100;log('Test credits added','100')}
 else{
 let v=s.batches.flatMap(b=>b.items).find(v=>v.id===(path==='render'?data.get('id'):data.id))
 if(path==='render'&&v?.status==='draft'&&s.credits>0){
 v.source=data.get('source');v.result=data.get('result');v.status='qa_pending';s.credits--;log('Rendered',v.sku+' · '+v.id)
 }else if(path==='decision'&&v?.status==='qa_pending'){
 if(data.status==='rejected'&&!data.notes.trim())throw Error('Enter a rejection reason.')
 Object.assign(v,{status:data.status,notes:data.notes,reviewed:now,reviewer:'Local reviewer'});log(v.status,v.sku+' · '+v.id+' · '+v.notes)
 }else throw Error('Workspace changed. Refresh to continue.')
 }
 store.put(s,'personal')
 }catch(e){fail(e);tx.abort()}}
 })
}
async function clearLocal(){if(confirm('Clear local batches and reviews? Saved projects and My files are kept.')){await localApi('clear');location.reload()}}
async function topup(){await api('credits',{});render()}
