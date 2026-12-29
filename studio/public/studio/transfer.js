let backupDir=null
function transferBar(){
 return `<div class="panel block"><h2>Project backups</h2><p>Save your projects as separate files. For Google Drive, choose a private synced folder on your computer. Your device handles syncing. Backups include artwork and listing details.</p>
 <div class="line saveRow">${typeof showDirectoryPicker==='function'?'<button onclick="chooseDir()">Choose folder</button>':''}
 <button onclick="exportGroup(this)" class="primary">Download all as ZIP</button>
 <label>Import projects <input type="file" accept=".timasla" multiple onchange="restoreGroup(this)"></label></div>
 <div id="backupInfo" aria-live="polite"></div><small>Unzip archives before importing. Imports create new copies. A backup covers Projects only, not My files or the review queue.</small></div>`
}
function transferStatus(msg=''){
 const host=document.querySelector('#backupInfo');if(!host)return
 host.innerHTML=(backupDir?'<div class="line"><b>'+esc(backupDir.name)+'</b><button onclick="exportGroup(this,true)">Save all to folder</button><button onclick="backupDir=null;transferStatus()">Disconnect</button></div>':'')+'<p>'+esc(msg)+'</p>'
}
async function chooseDir(){
 try{backupDir=await showDirectoryPicker({mode:'readwrite',id:'studio-projects'});transferStatus('Folder connected for this tab. Choose Save all to create a new backup.')}
 catch(e){if(e.name!=='AbortError')transferStatus('Could not access folder. Download a ZIP instead.')}
}
async function exportGroup(button,folder=false){
 button.disabled=true
 let saved=0
 try{
 const rows=await shelf('all')
 if(!rows.length)return transferStatus('Save a project first.')
 const batch='Timasla-'+new Date().toISOString().slice(0,10)+'-'+crypto.randomUUID().slice(0,8)
 const dest=folder?await backupDir.getDirectoryHandle(batch,{create:true}):null
 const pack={};let total=0
 for(const row of rows){
 const blob=await portable(row.id),name=String(saved+1).padStart(3,'0')+'-'+row.name.replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,45)+'.timasla'
 if(dest){const handle=await dest.getFileHandle(name,{create:true}),stream=await handle.createWritable()
 try{await stream.write(blob);await stream.close()}catch(e){await stream.abort().catch(()=>{});throw e}}
 else{total+=blob.size;if(total>150000000)throw Error('Select a folder or export separately for more than 150 MB.');pack[name]=new Uint8Array(await blob.arrayBuffer())}
 saved++;button.textContent=saved+' / '+rows.length
 }
 if(!dest)saveData(new Blob([fflate.zipSync(pack,{level:0})],{type:'application/zip'}),batch+'.zip')
 transferStatus(saved+' project(s) '+(dest?'saved in '+batch:'included in the ZIP.'))
 }catch(e){transferStatus((folder?saved+' saved. ':'')+e.message)}
 finally{button.disabled=false;button.textContent=folder?'Save all to folder':'Download all as ZIP'}
}
async function restoreGroup(input){
 const files=[...input.files];input.disabled=true;let n=0
 try{for(const file of files)if(await importWork(file,true))n++
 transferStatus(n+' imported, '+(files.length-n)+' skipped.');await loadRecent()}
 finally{input.value='';input.disabled=false}
}
