Object.assign(palette,{linen:'#E5D2BF',sky:'#9BC5EB',sand:'#D7BC96',peach:'#FFAD88',mint:'#99DFC6',lilac:'#BBA9E1',denim:'#406491',forest:'#245144',burgundy:'#753446',mustard:'#D69B35',cocoa:'#785041',slate:'#6C768E',coral:'#D95B54'})
const groups={
 Workspace:['overview','projects','files','favorites'],
 Create:['scene','mock','build'],
 'Image tools':['cut','upscale','resize','convert','bulk'],
 Sell:['listing','movie','calendar'],
 Production:['qa','packs','history'],
 Resources:['library','brand','help'],
 Account:['prefs','audit']
}
Object.assign(extra,{cut:['Background remover','eraser'],upscale:['Upscaler','maximize'],listing:['Etsy listing studio','store'],movie:['Product video','film'],brand:['Brand kit','palette']})
Object.assign(pages,extra,{projects:['Projects','folders'],calendar:['Seasonal calendar','calendar'],prefs:['Settings','settings'],scene:['Design & scene editor','wand-sparkles']})
function sidebar(){return '<a href="/" class="logo"><img src="assets/logo.png" alt="Timasla"></a>'+Object.entries(groups).map(([n,keys])=>'<details '+(keys.includes(page)||!localStorage['fold'+n]?'open':'')+' ontoggle="localStorage[\'fold'+n+'\']=this.open?\'\':1"><summary>'+n+'</summary>'+keys.map(k=>btn(pages[k][0]+(k==='qa'?' <em>'+pending().length+'</em>':''),"go('"+k+"')",pages[k][1],page===k?'selected':'')).join('')+'</details>').join('')+'<a href="https://timasla-creator-studio.icyalbatross129.chatgpt.site/studio/" target="_blank" rel="noopener">Team Studio ↗</a>'+btn('Workflow guide','guide()','circle-help')}
const quick=(k,label=pages[k][0])=>btn(label,"go('"+k+"')",pages[k][1])
function home(){
 const name=localStorage.studioName
 return `<div class="hub"><div class="welcome"><div><small>PERSONAL STUDIO</small><h1>${name?'Welcome back, '+esc(name):'What will you create?'}</h1><p>Drop a PNG, JPG or WebP here to start a mockup.</p><div class="line">${btn('New project','newWork()','plus','primary')}${btn('Upload design',"document.querySelector('#openfile').click()",'upload')}${btn('Watch demo','demo()','play')}</div><input hidden id="openfile" type="file" accept="image/png,image/jpeg,image/webp"></div><img src="assets/hero.webp" alt="Sun Club collection"></div>
 <div class="figures">${[['projects','Projects','–'],['files','Files','–'],['history','Mockups',variants().filter(v=>v.result).length],['qa','Awaiting review',pending().length],['packs','Approved',approved().length]].map(([k,n,v])=>`<button onclick="go('${k}')"><b id="num${k}">${v}</b>${n}</button>`).join('')}</div>
 <h2>Recent projects</h2><div id="recent"></div><h2>Start creating</h2><div class="startgrid">${[['scene','assets/art5.png','Add type, photos and accessories.'],['mock','assets/product0.webp','Place artwork on a product.'],['listing','assets/hero.webp','Prepare a listing and mockup pack.']].map(([k,img,t])=>`<button onclick="go('${k}')"><img src="${img}" alt=""><strong>${pages[k][0]}${ic('arrow-up-right')}</strong><span>${t}</span></button>`).join('')}</div>
 <h2>Quick actions</h2><div class="shortcuts">${['build','cut','bulk','movie','brand','calendar'].map(k=>quick(k)).join('')}</div><p class="foot">Image tool downloads · ${Number(localStorage.exportCount)||0}</p><p class="foot" id="space"></p></div>`
}
function demo(){modal('Studio walkthrough','<video controls playsinline autoplay style="width:100%" src="/timasla-launch.mp4"></video>');dlg.addEventListener('close',()=>dlg.querySelector('video')?.pause(),{once:true})}
function newWork(){modal('New project','<div class="line">'+['scene','mock','build','listing'].map(k=>btn(pages[k][0],"begin(\'"+k+"\')",pages[k][1])).join('')+'</div>')}
async function begin(k){dlg.close();if(k==='build'){arts=[];place={...initial};sel=focusV=0;await go(k)}else{await go(k);if(page===k)(await toolsWindow()).fresh(k)}}
async function toolsWindow(){
 for(let i=0;i<150;i++){if(frame.contentWindow?.fresh&&frame.contentWindow.readyStudio)return frame.contentWindow;await new Promise(r=>setTimeout(r,80))}
 throw Error('Image workspace not ready. Please reload.')
}
async function openFile(f){if(!f)return;try{await go('mock');await (await toolsWindow()).accept([f],'mock')}catch(e){toast(e.message)}}
function toggleTheme(){localStorage.skin=localStorage.skin==='night'?'light':'night';applySkin();frame.contentWindow?.applySkin?.()}

applySkin()
function prefs(){return headline('Settings','Personal Studio · This browser only')+`<div class="panel block stack"><label>Display name <input id="display" maxlength="40" value="${esc(localStorage.studioName||'')}"></label><div class="line">${btn('Save name',"localStorage.studioName=document.querySelector('#display').value.trim();go('overview')",'check','primary')}${btn('Toggle dark mode','toggleTheme()','moon')}${quick('brand')}${quick('audit')}</div><h2>Storage</h2><p id="space"></p><p>Free personal plan · No recurring charges.</p><p>Projects and personal files are saved on this device. Export copies before clearing browser data. Test credits are free and have no cash value.</p><div class="line">${quick('projects')}${btn('Add 100 test credits','topup()','plus')}</div></div>`}
function calendar(){const today=new Date;today.setHours(0,0,0,0);let days=[]
 for(let y=today.getFullYear();y<=today.getFullYear()+1;y++)for(let [n,m,d] of [['New Year',1,1],['Valentine’s Day',2,14],['St. Patrick’s Day',3,17],['Mother’s Day (US)',5,8],['Father’s Day (US)',6,15],['Independence Day (US)',7,4],['Halloween',10,31],['Thanksgiving (US)',11,22],['Christmas',12,25]]){
 let date=new Date(y,m-1,d);if([5,6,11].includes(m))date.setDate(d+((m===11?11:7)-date.getDay())%7)
 if(date>=today)days.push({n,date})}
 return headline('Seasonal calendar','US occasions · Suggested preparation starts six weeks ahead.')+days.slice(0,9).map(({n,date})=>'<div class="panel block between"><div><h2>'+n+'</h2><p>'+date.toDateString()+' · '+Math.round((date-today)/86400000)+' days away</p><p>Prepare by '+new Date(date.getFullYear(),date.getMonth(),date.getDate()-42).toDateString()+'</p></div>'+quick('listing','Create listing')+'</div>').join('')}
function saveData(data,name){let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(data);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function batchData(){return {kind:'build',mats:structuredClone(mats),place:{...place},ink,items:arts.map(({proof,original,name,sku})=>({proof:original||proof,name,sku}))}}
async function resumeBatch(d){let old=arts;arts=[];try{for(let a of d.items)await design(a.proof,a.name.replace(/\.svg$/i,".png"),a.sku);Object.assign(mats,d.mats);place={...d.place};ink=d.ink;focusV=sel=0;await go('build')}catch(e){arts=old;toast(e.message)}}
function repeatBatch(i){const a=state.batches[i].items,m={};for(let k of ['blank','angle','color'])m[k]=[...new Set(a.map(v=>v[k]))];let items=[...new Map(a.filter(v=>v.source).map(v=>[v.sku,{name:v.sku+'.png',sku:v.sku,proof:v.source}])).values()];if(!items.length)return toast('No saved originals in this batch.');resumeBatch({items,mats:m,place:a[0].placement,ink:a[0].ink})}
function projects(){return headline('Projects','Local drafts and saved copies',btn('New project','newWork()','plus','primary'))+'<div class="line saveRow"><label>Import project <input type="file" accept=".timasla" onchange="importWork(this.files[0]);this.value=String()"></label><small>Export a project to move it to another device or a synced folder. Files include your artwork and listing details.</small></div><div id="recent"></div>'}
async function loadRecent(){
 const host=$('#recent');if(!host)return
 try{const rows=await shelf('all');rows.sort((a,b)=>b.at-a.at)
 if($('#numprojects'))$('#numprojects').textContent=rows.length
 host.innerHTML=rows.slice(0,page==='overview'?4:rows.length).map(r=>`<div class="projectLine"><button onclick="resume('${r.id}')">${ic(pages[r.kind][1])}<span>${esc(r.name)}<small>${pages[r.kind][0]} · ${date(r.at)}</small></span></button>${btn('Export',"backupWork('"+r.id+"')",'download')}${btn('Copy',"cloneWork('"+r.id+"')",'copy')}${btn('Delete',"dropWork('"+r.id+"')",'trash-2')}</div>`).join('')||'<p class="foot">Saved work will appear here. Start a mockup or a layered design.</p>';icons()
 }catch(e){host.textContent='Storage unavailable in this browser.'}}
async function resume(id){try{let r=await shelf('get',id);if(r.kind==='build')return resumeBatch(r);await go(r.kind);await (await toolsWindow()).restoreWork(r)}catch(e){toast(e.message)}}
async function cloneWork(id){let r=await shelf('get',id);await stash(r,true);loadRecent()}
async function dropWork(id){if(confirm('Remove this saved project from this browser?')){await shelf('del',id);loadRecent()}}
function decorate(){
 if($('#recent'))loadRecent()
 if($('#openfile')){let h=$('.welcome');h.ondragover=e=>e.preventDefault();h.ondrop=e=>{e.preventDefault();openFile(e.dataTransfer.files[0])};$('#openfile').onchange=e=>openFile(e.target.files[0])
 let req=indexedDB.open('TimaslaStudio',1);req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'});req.onsuccess=()=>{let d=req.result,c=d.transaction('images').objectStore('images').getAll();c.onsuccess=()=>{if($('#numfiles'))$('#numfiles').textContent=c.result.filter(v=>!v.removed).length};d.close()}}
 if($('#space'))navigator.storage?.estimate().then(s=>{if($('#space'))$('#space').textContent='Local site storage · '+(s.usage/1048576).toFixed(1)+' MB used of approximately '+(s.quota/1073741824).toFixed(1)+' GB available quota.'})
 if(page==='build')$('.layout').insertAdjacentHTML('beforebegin','<div class="line saveRow">'+btn('Save project','stash(batchData(),true)','save')+btn('Save preset',"localStorage.batchPreset=JSON.stringify({mats,place,ink});toast(\'Preset saved\')",'bookmark')+btn('Apply preset','applyPreset()','sliders-horizontal')+'</div>')
 if(page==='audit')$('.head').insertAdjacentHTML('afterend','<div class="line saveRow"><input placeholder="Filter activity" oninput="filterLog(this.value)">'+btn('Export JSON','saveData(new Blob([JSON.stringify(state.log,null,2)]),\'activity.json\')','download')+'</div>')
 if(page==='packs')for(const el of area.querySelectorAll('.item img')){const a=document.createElement('a');a.download='approved-'+(el.nextElementSibling.innerText.split(' · ')[0].replace(/[^a-z0-9_-]/gi,'-'))+'.webp';a.href=el.src;a.textContent='Download';el.parentNode.append(a)
 if(navigator.share){let share=document.createElement('button');share.textContent='Share';share.onclick=async()=>{try{const f=new File([await(await fetch(el.src)).blob()],a.download,{type:'image/webp'});if(!navigator.canShare?.({files:[f]}))return toast('Download this file to share it.');await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')toast(e.message)}};el.parentNode.append(share)}}
 icons()
}
function filterLog(q){for(let row of area.querySelectorAll('.item'))row.hidden=!row.textContent.toLowerCase().includes(q.toLowerCase())}
function applyPreset(){let p=JSON.parse(localStorage.batchPreset||'null');if(!p)return toast('Save a preset first.');Object.assign(mats,p.mats);place=p.place;ink=p.ink;render()}

// Portable device-to-device copies. Import reconstructs only supported fields.
async function backupWork(id){
 try{
 const row=await shelf('get',id)
 const asData=b=>new Promise((ok,no)=>{let r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)})
 if(row.kind==='scene'){
  if(row.scene.bg)row.scene.bg=await asData(row.scene.bg)
  for(const l of row.scene.list)l.img=await asData(l.img)
 }else if(row.kind==='build'){
  for(const item of row.items)item.proof=await asData(item.proof)
 }else{const d=row.design;d.blob=await asData(d.blob||await (await fetch(d.src)).blob());delete d.src}
 const blob=new Blob([JSON.stringify({version:1,row})],{type:'application/json'})
 if(blob.size>100000000)throw Error('Project exceeds the 100 MB transfer limit.')
 saveData(blob,'Timasla-'+row.kind+'.timasla')
 }catch(e){toast(e.message)}}
async function importWork(file){
 if(!file)return
 try{
 const check=b=>{if(!b)throw Error('Unsupported project or invalid values.')}
 check(file.size<100000001)
 const {version,row:r}=JSON.parse(await file.text());check(version===1&&['scene','listing','mock','build'].includes(r.kind))
 const s=t=>typeof t==='string'?t.slice(0,4000):''
 const num=(t,min,max)=>{check(Number.isFinite(t)&&t>=min&&t<=max);return t}
 const one=(t,allowed)=>{check(allowed.includes(t));return t}
 async function decode(data){
  check(typeof data==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(data))
  const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))
  const b=new Blob([bytes],{type:data.slice(5,data.indexOf(';'))})
  const im=await createImageBitmap(b);const size=im.width*im.height;im.close();check(size<=32000000);return b
 }
 const obj={kind:r.kind,id:crypto.randomUUID(),at:Date.now(),name:s(r.name).slice(0,80)||'Imported project'}
 if(r.kind==='scene'){
  const a=r.scene;check(Array.isArray(a.list)&&a.list.length<=150)
  const next={ratio:one(a.ratio,['1600,1600','1600,2000','2000,1500','1080,1920']),selected:Math.trunc(num(a.selected,-1,a.list.length-1)),bg:a.bg?await decode(a.bg):null,list:[]}
  for(let l of a.list)next.list.push({name:s(l.name),img:await decode(l.img),x:num(l.x,0,1),y:num(l.y,0,1),w:num(l.w,0,200),r:num(l.r,-180,180),o:num(l.o,0,100),flip:!!l.flip,group:s(l.group),locked:!!l.locked,shadow:num(l.shadow||0,0,70),light:num(l.light||100,20,180)})
  obj.scene=next
 }else if(r.kind==='build'){
  const list=(k,keys)=>{let v=r.mats[k];check(Array.isArray(v)&&v.length&&v.length<=keys.length);return [...new Set(v.map(t=>one(t,keys)))]}
  obj.mats={blank:list('blank',['tee','hoodie']),color:list('color',Object.keys(palette)),angle:list('angle',['tight','front','clean'])}
  const p=r.place;obj.place={x:num(p.x,-100,100),y:num(p.y,-100,100),size:num(p.size,1,250),rot:num(p.rot,-360,360)};obj.ink=one(r.ink,['original','auto','white','black'])
  check(Array.isArray(r.items)&&r.items.length<=100);obj.items=[]
  for(const a of r.items)obj.items.push({sku:s(a.sku).slice(0,48),name:s(a.name),proof:await decode(a.proof)})
 }else{
  const fields=['subject','occasion','terms','delivery','listingTitle','description','tags']
  Object.assign(obj,{project:Object.fromEntries(fields.map(k=>[k,s(r.project[k])])),design:{blob:await decode(r.design.blob),name:s(r.design.name),id:crypto.randomUUID()},texture:num(r.texture,35,100),scale:num(r.scale,.1,1.6),x:num(r.x,-.36,.36),y:num(r.y,-.36,.36),product:Math.trunc(num(r.product,0,18)),look:one(r.look,['Original','Sunset','Cool','Sage','Blush','Honey'])})
 }
 await shelf('put',obj);loadRecent();toast('Imported as a new project.')
 }catch(e){toast('Cannot import this project. Use a Timasla file under 100 MB.')}}

