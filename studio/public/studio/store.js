const vault=new Promise((resolve,reject)=>{let r=indexedDB.open(dbName('Timasla-Projects'),1)
 r.onupgradeneeded=()=>r.result.createObjectStore('drafts',{keyPath:'id'})
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
async function shelf(op,key){let d=await vault;return new Promise((resolve,reject)=>{
 let tr=d.transaction('drafts',['all','get'].includes(op)?'readonly':'readwrite'),s=tr.objectStore('drafts'),r=op==='all'?s.getAll():op==='get'?s.get(key):op==='del'?s.delete(key):s.put(key)
 tr.oncomplete=()=>resolve(r.result);tr.onabort=()=>reject(tr.error)})}
async function stash(obj,manual=false){
 let name=manual?prompt('Save a copy as',obj.name||'New project'):'Autosave · '+({scene:'Design',mock:'Mockup',build:'Batch',listing:'Listing'})[obj.kind]
 if(!name?.trim())return
 try{await shelf('put',{...obj,id:manual?crypto.randomUUID():obj.kind,name:name.trim(),at:Date.now()});if(manual)toast('Project saved on this device')}
 catch{toast('Could not save. Check browser storage and export a copy.')}}
function applySkin(){document.documentElement.classList.toggle('night',prefsStore.skin==='night')}
applySkin()

