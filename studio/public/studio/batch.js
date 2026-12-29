const $=s=>document.querySelector(s),area=$('article'),dlg=$('dialog'),ic=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(t,a,i='',c='',disabled=false)=>`<button class="${c}" onclick="${a}" ${disabled?'disabled':''}>${i?ic(i):''}${t}</button>`,chip=(t,c='')=>'<span class="chip '+c+'">'+esc(t)+'</span>',cap=t=>t[0].toUpperCase()+t.slice(1),date=t=>new Date(t).toLocaleString(),names={tee:'Garment-dyed tee',hoodie:'Hoodie',front:'Front',tight:'Tight crop',clean:'Clean crop'},pics={tee:'assets/product0.webp',hoodie:'assets/hoodie.webp'},bg={},mats={blank:['tee'],color:['ivory','sage'],angle:['front']},initial={size:83,x:0,y:0,rot:0},pages={build:['Batch builder','layers'],qa:['QA queue','clipboard-check'],packs:['Approved assets','package'],history:['Batch history','history'],audit:['Audit log','list-checks'],admin:['Settings','settings-2']}
let state,editor,admin,reviewer,owner,page=location.hash.slice(1)||'overview',arts=[],sel=0,focusV=0,place={...initial},ink='original',safe=false,lock=true,idx=0,timer,drag=null,swatch='ivory',busy=false
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',5000)}
function modal(title,s){dlg.innerHTML='<div class="between"><h2>'+title+'</h2>'+btn('','dlg.close()','x','plain').replace('<button','<button aria-label="Close"')+'</div>'+s;icons();dlg.showModal()}
async function api(path,data){state=await localApi(path,data);owner=admin=false;editor=reviewer=true;return state}
const variants=()=>state.batches.flatMap(b=>b.items),pending=()=>variants().filter(v=>v.status==='qa_pending'),approved=()=>variants().filter(v=>v.status==='approved')
const extra={scene:['Scene editor','wand-sparkles'],mock:['Quick mockup','shirt'],convert:['Convert','refresh-cw'],resize:['Resize','scaling'],bulk:['Bulk editor','layers'],files:['My files','folder'],library:['PNG library','images'],favorites:['Favorites','heart'],help:['Help','circle-help']}
Object.assign(pages,extra,{overview:['Dashboard','layout-dashboard']})
const frame=document.createElement('iframe');frame.title='Image tools';frame.hidden=true;area.after(frame)
function showTools(){let tool=Object.hasOwn(extra,page);area.hidden=tool;frame.hidden=!tool
if(tool){if(!frame.src)frame.src='tools.html?v=20261229b&panel=1#'+page;else frame.contentWindow.postMessage({page},location.origin)}}
window.addEventListener('message',async e=>{if(e.source!==frame.contentWindow||e.origin!==location.origin)return
if(e.data.art instanceof File){await go('build');await upload([e.data.art])}
else if(!frame.hidden&&Object.hasOwn(extra,e.data.page)&&e.data.page!==page){page=e.data.page;render()}})
window.addEventListener('hashchange',()=>go(location.hash.slice(1)||'overview'))
async function go(p){if(busy)return;document.body.classList.remove('open');try{await api('state');page=p;idx=0;render();scrollTo(0,0)}catch(e){toast(e.message)}}
function render(){
let tabs=Object.values(groups).flat()
if(!Object.hasOwn(extra,page))area.removeAttribute('hidden')
if(!tabs.includes(page))page=tabs[0];history.replaceState(null,'','#'+page);showTools()
$('aside').innerHTML=sidebar()
for(const b of $('aside').querySelectorAll('button'))b.setAttribute('aria-label',b.textContent.trim())
$('header').innerHTML='<button aria-label="Menu" id="menu" class="plain" onclick="document.body.classList.toggle(\'open\')">'+ic('menu')+'</button><span class="row muted crumb">'+ic('panels-top-left')+' Studio '+ic('chevron-right')+'</span><strong>'+pages[page][0]+'</strong><span class="row credit">'+ic(editor?'coins':'shield-check')+(editor?state.credits+' test credits':cap(state.role))+'</span><span class="avatar">'+esc(owner?'AL':state.email.slice(0,2).toUpperCase())+'</span><strong class="role">'+cap(state.role)+'</strong>'
$('header').insertAdjacentHTML('beforeend',btn('','toggleTheme()','moon','theme').replace('<button','<button aria-label="Toggle dark mode"'))
if(Object.hasOwn(extra,page)){area.replaceChildren();icons();return}area.innerHTML=({overview:home,projects,prefs,calendar,build,qa,packs,history:historyPage,audit,admin:settings})[page]();icons();decorate();if(page==='build')update()
}
function guide(){modal('Workflow guide','<div class="stack spaced"><p>Assign unique SKUs to PNGs or self-contained SVGs. The matrix creates one variant for every combination. Black or white ink changes the design to a single color.</p><p>Drafts are free. Review all warnings before final rendering. Each saved WebP costs one simulated credit. Reviewers compare the original with the marketing preview and record a decision.</p><p>Use A to approve, R to reject with a reason, and J / K to move through the queue. Only approved variants go into packs.</p><p>Sample colors and fabric maps are approximations. Confirm physical prints, print areas and colors with your supplier.</p><button onclick="dlg.close();topup()">Add 100 free test credits</button><button onclick="clearLocal()">Clear batches and review history</button></div>')}
async function bitmap(blob){return createImageBitmap(blob)}
async function design(file,name,sku){let svg=file.type.includes('svg')||/\.svg$/i.test(name),src=file
if(file.size>25e6)throw Error('Maximum file size is 25 MB.')
if(svg){let doc=new DOMParser().parseFromString(await file.text(),'image/svg+xml'),root=doc.documentElement
if(root.localName!=='svg'||doc.querySelector('script,foreignObject,iframe,parsererror,image,animate,set')||/@import|url\(\s*[^#]|href\s*=\s*["'](?!#)/i.test(root.outerHTML))throw Error('Use a self-contained static SVG with outlined text.')
let vb=root.getAttribute('viewBox')?.split(/[ ,]+/).map(Number),w=vb?.[2]||parseFloat(root.getAttribute('width'))||1000,h=vb?.[3]||parseFloat(root.getAttribute('height'))||1000
if(!vb)root.setAttribute('viewBox','0 0 '+w+' '+h);root.setAttribute('width',Math.max(1,Math.round(w*3000/Math.max(w,h))));root.setAttribute('height',Math.max(1,Math.round(h*3000/Math.max(w,h))))
let im=new Image;im.src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'}));await im.decode();let c=new OffscreenCanvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0);URL.revokeObjectURL(im.src);src=await c.convertToBlob()}
else if(file.type!=='image/png')throw Error('Use PNG or SVG files.')
let im=await bitmap(src)
if(!file.name && name==='Alpine Sunset.png'){let g=pixels(im,512),p=g.getImageData(0,0,512,512);for(let j=3;j<p.data.length;j+=4)p.data[j]=(p.data[j]-189)*6;g.putImageData(p,0,0);im=await bitmap(g.canvas)}
let stats=inspect(im);if(stats.empty)throw Error('No visible artwork.')
let c=surface(1);c.width=Math.max(1,Math.round(im.width*Math.min(1,2048/Math.max(im.width,im.height))));c.height=Math.max(1,Math.round(im.height*Math.min(1,2048/Math.max(im.width,im.height))));c.getContext('2d').drawImage(im,0,0,c.width,c.height)
let proof=await c.convertToBlob();arts.push({name,sku,im,proof,original:src,stats,svg,url:URL.createObjectURL(proof)})}
async function upload(files){if(!files.length)return;if(frame.src)frame.contentWindow.postMessage({save:files.filter(f=>f.type==="image/png")},location.origin);else{frame.src="tools.html?v=20261229b&panel=1#files";frame.addEventListener("load",()=>frame.contentWindow.postMessage({save:files.filter(f=>f.type==="image/png")},location.origin),{once:true})}if(arts.length===1&&arts[0].sample){arts[0].im.close();URL.revokeObjectURL(arts[0].url);arts=[]}let err=[];for(let f of files){try{let sku=f.name.replace(/\.[^.]+$/,'').replace(/[^\w-]/g,'-').slice(0,42)||'DESIGN';await design(f,f.name,sku);sel=arts.length-1}catch(e){err.push(f.name+' · '+e.message)}}render();if(err.length)toast(err.join(' / '))}
function remove(i){URL.revokeObjectURL(arts[i].url);arts[i].im.close();arts.splice(i,1);sel=0;render()}
function matrix(){let result=[];for(let [index,d] of arts.entries())for(let blank of mats.blank)for(let color of mats.color)for(let angle of mats.angle){
let hex=palette[color],L=lum(rgb(hex)),light=d.stats.light,low=Math.abs(light-L)<62,mode=ink==='auto'?(low?(L<130?'white':'black'):'original'):ink
let v={index,sku:d.sku,blank,color,angle,hex,ink:mode,placement:{...place,aspect:d.im.width/d.im.height},flags:[]},p=plan(v)
v.dpi=Math.round(d.im.width/(p.w*24));if(!d.svg&&v.dpi<300)v.flags.push('Under 300 DPI');if(d.stats.halo)v.flags.push('Possible alpha halo');if(d.stats.opaque)v.flags.push('Opaque background');if(p.unsafe)v.flags.push('Outside print zone');if(Math.abs((mode==='white'?250:mode==='black'?22:light)-L)<62)v.flags.push('Low ink contrast');if(mode!=='original')v.flags.push('Ink changed to '+mode);result.push(v)}return result}
function toggle(k,t){let a=mats[k];if(a.includes(t)){if(a.length===1)return toast('Keep at least one selection.');a.splice(a.indexOf(t),1)}else a.push(t);render();let m=matrix(),i=m.findIndex(v=>v.index===sel&&v[k]===t);if(i>=0)focusV=i;update()}
const headline=(t,p,b='')=>'<div class="between head"><div><h1>'+t+'</h1><p>'+p+'</p></div>'+b+'</div>'
function build(){
mats.blank=mats.blank.filter(b=>state.blanks.includes(b));if(!mats.blank.length)mats.blank.push(state.blanks[0])
return headline('New mockup batch','Personal workspace · Files and reviews stay in this browser.',btn('Review batch','preflight()','scan-line','primary').replace('<button','<button id="review"'))+`
<div class="layout"><div class="panel">
<section class="block"><div class="between"><h2>${ic('image')} Artwork</h2>${chip(arts.length+(arts.length===1?' design':' designs'))}</div>
<button class="drop" onclick="$('#files').click()">${ic('cloud-upload')} Upload designs <small>PNG or SVG · 25 MB each</small></button>
${arts.map((d,i)=>`<div class="file ${i===sel?'on':''}" onclick="if(event.target.closest('input,button'))return;sel=${i};render()"><img alt="" src="${d.url}"><div><strong>${esc(d.name)}</strong><small>${d.svg?'SVG · vector':d.im.width+' × '+d.im.height+' px'}</small></div><input aria-label="SKU for ${esc(d.name)}" maxlength="48" placeholder="SKU" value="${esc(d.sku)}" oninput="arts[${i}].sku=this.value;update()"><button class="plain" aria-label="Remove ${esc(d.name)}" onclick="remove(${i})">${ic('x')}</button></div>`).join('')}
</section>
<section class="block"><h2>${ic('shirt')} Product options</h2><p>108 combinations · 2 blanks × 18 colors × 3 views. Up to ${state.limit} per batch.</p>
<h3 class="spaced">Blanks</h3><div class="two">${state.blanks.map(t=>`<button aria-pressed="${mats.blank.includes(t)}" class="blank ${mats.blank.includes(t)?'on':''}" onclick="toggle('blank','${t}')"><img src="${pics[t]}" alt="">${names[t]}${mats.blank.includes(t)?ic('circle-check'):''}</button>`).join('')}</div>
<div class="between spaced"><h3>Fabric colors</h3><small>${mats.color.length} selected</small></div>
<div class="row wrap" style="gap:14px">${Object.entries(palette).map(([t,v])=>`<button class="swatch ${mats.color.includes(t)?'on':''}" style="background:${v}" aria-label="${t} ${v}" aria-pressed="${mats.color.includes(t)}" title="${cap(t)} · ${v}" onclick="toggle('color','${t}')">${mats.color.includes(t)?ic('check'):''}</button>`).join('')}</div>
<h3 class="spaced">Camera views</h3><div class="row angles">${['front','tight','clean'].map(t=>btn(names[t],"toggle('angle','"+t+"')",'',mats.angle.includes(t)?'on':'')).join('')}</div>
<div class="between spaced"><h3>${ic('contrast')} Ink lock</h3><select aria-label="Ink lock" onchange="ink=this.value;update()">${Object.entries({original:'Original · warn',auto:'Auto contrast',white:'White ink',black:'Black ink'}).map(([t,v])=>'<option value="'+t+'" '+(ink===t?'selected':'')+'>'+v+'</option>').join('')}</select></div>
<small>Auto contrast switches low-contrast artwork to single-color ink.</small></section></div>
<div class="rail"><div class="panel preview"><div class="between"><h2>Live preview</h2><label class="check"><input type="checkbox" ${safe?'checked':''} onchange="safe=this.checked;update()"> Print zone</label></div>
<div class="stage"><canvas width="650" height="650" aria-label="Mockup preview"></canvas><span class="chip">Draft · Free</span></div>
<div class="between summary"><div><strong id="current"></strong><p id="details"></p></div><div class="row">${btn('','step(-1)','chevron-left','plain').replace('<button','<button aria-label="Previous variant"')}<small id="count"></small>${btn('','step(1)','chevron-right','plain').replace('<button','<button aria-label="Next variant"')}</div></div>
<div class="bar">${[['size','Scale',25,140],['rot','Rotation',-45,45],['x','Horizontal',-25,25],['y','Vertical',-25,25]].map(([k,n,min,max])=>`<label><span class="between">${n}<span id="${k}Val"></span></span><input type="range" min="${min}" max="${max}" value="${place[k]}" aria-label="${n}" id="${k}" oninput="place.${k}=+this.value;update()"></label>`).join('')}</div>
<div class="between summary"><div id="checks"></div>${btn('Reset','place={...initial};render()','rotate-ccw','plain')}</div></div>
<div class="note">${ic('info')}Marketing preview only. Sample fabric colors, folds and placement may differ from physical prints. Verify a supplier proof.</div></div></div>`}
function step(n){let m=matrix();if(!m.length)return;focusV=(focusV+n+m.length)%m.length;sel=m[focusV].index;render()}
let draftWait
function update(){
if(arts.length&&!arts[0].sample){clearTimeout(draftWait);const data=batchData();draftWait=setTimeout(()=>stash(data),450)}
let m=matrix(),v=m[focusV];if(!v||v.index!==sel){focusV=Math.max(0,m.findIndex(t=>t.index===sel));v=m[focusV]}
$('#review').disabled=!v;$('#review').innerHTML=ic('scan-line')+' Review batch ('+m.length+')';icons()
let c=$('canvas'),ctx=c.getContext('2d');if(!v){for(let k of ['current','details','checks','count'])$('#'+k).textContent='';ctx.clearRect(0,0,650,650);ctx.fillStyle='#28324a';ctx.font='22px sans-serif';ctx.fillText('Upload artwork to preview',185,325);return}
$('#current').textContent=names[v.blank]+' · '+cap(v.color);$('#details').textContent=v.hex+' sRGB · '+names[v.angle]+' · '+v.ink+' ink';$('#count').textContent=(focusV+1)+' / '+m.length
for(let k in place){$('#'+k+'Val').textContent=place[k]+(k==='rot'?'°':'%');$('#'+k).value=place[k]}
$('#checks').innerHTML=v.flags.length?chip(v.flags.join(' · '),'warn'):chip('Preflight clear','ok')
ctx.drawImage(compose(bg[v.blank].im,arts[sel].im,v,650,safe),0,0)
c.onpointerdown=e=>{drag=[e.clientX,e.clientY,place.x,place.y];c.setPointerCapture(e.pointerId)};c.onlostpointercapture=()=>drag=null;c.onpointermove=e=>{if(!drag)return;let delta=100*plan(v).crop/Math.min(c.clientWidth,c.clientHeight),clamp=t=>Math.max(-25,Math.min(25,Math.round(t)));place.x=clamp(drag[2]+(e.clientX-drag[0])*delta);place.y=clamp(drag[3]+(e.clientY-drag[1])*delta);update()}}

function preflight(){
let m=matrix();if(arts.some(d=>!(/^[\w-]{1,48}$/).test(d.sku))||new Set(arts.map(d=>d.sku.toLowerCase())).size!==arts.length)return toast('Use unique SKUs with letters, numbers, hyphens or underscores.')
let blocked=m.length>Math.min(state.limit,state.credits)
modal('Preflight review',`<p>${m.length} variants · ${m.length} test credits · 2048 × 2048 WebP</p><p>Estimated DPI assumes a 24-inch scene. Semi-transparent edges and low contrast are heuristic warnings. Check your print file before listing.</p><div style="max-height:40vh;overflow:auto" class="spaced">${m.map(v=>'<div class="item"><strong>'+esc(v.sku)+' · '+v.blank+' · '+v.color+' · '+v.angle+'</strong><p>'+(arts[v.index].svg?'SVG rasterized · ':'')+v.dpi+' DPI · '+esc(v.ink)+' ink</p>'+chip(v.flags.join(' / ')||'Checks passed',v.flags.length?'warn':'ok')+'</div>').join('')}</div>${blocked?'<p>Reduce the batch to '+Math.min(state.limit,state.credits)+' variants or fewer.</p>':''}<div class="row wrap">${btn('Back','dlg.close()')}${btn('Render '+m.length+' · '+m.length+' credits','run()','layers','primary',blocked)}</div>`)}
function job(data){return new Promise((ok,no)=>{let worker=new Worker('engine.js');worker.onmessage=({data:r})=>{worker.terminate();r.error?no(Error(r.error)):ok(r)};worker.onerror=e=>{worker.terminate();no(Error(e.message||'Worker failed'))};worker.postMessage(data)})}
async function run(){let m=matrix();busy=true;dlg.oncancel=e=>e.preventDefault();dlg.innerHTML='<h2>Rendering mockups</h2><p id="progress"></p><progress value="0" max="'+m.length+'"></progress>'
try{await api('batch',{items:m});let draft=state.batches[0]
for(let [i,v] of m.entries()){$('#progress').textContent=(i+1)+' / '+m.length+' · '+v.sku;let src=arts[v.index].proof,{blob}=await job({job:'render',src,bg:bg[v.blank].blob,v}),form=new FormData;form.append('source',src);form.append('result',blob);form.append('id',draft.items[i].id);await api('render',form);$('progress').value=i+1}
page=reviewer?'qa':'history';idx=0;toast('Added to local QA queue')
}catch(e){toast(e.message);page='history'}finally{busy=false;dlg.oncancel=null;dlg.close();render()}}
const nameV=v=>esc(v.sku)+' · '+names[v.blank]+' · '+cap(v.color)+' · '+names[v.angle]
function qa(){let arr=pending(),v=arr[idx],title=headline('QA queue',arr.length+' pending · Compare each render with the original artwork.',btn('Refresh',"go('qa')",'refresh-cw'))
if(!v)return title+'<div class="panel block">No pending reviews.</div>'
return title+`<div class="panel block"><div class="between wrap"><h2>${nameV(v)}</h2><div class="row">${btn('Previous','moveQA(-1)','','',!idx)} ${idx+1} / ${arr.length} ${btn('Next','moveQA(1)','','',idx===arr.length-1)}</div></div><div class="two review"><div><h3>Original artwork</h3><img alt="Original artwork" src="${localURL(v,'source')}"></div><div><h3>Rendered mockup</h3><img alt="Rendered mockup" src="${localURL(v,'result')}"></div></div>
<div class="row wrap">${chip(v.dpi+' DPI')}${chip(v.ink+' ink')}${chip(v.flags.join(' · ')||'Checks passed',v.flags.length?'warn':'ok')}</div>
<textarea id="notes" aria-label="QA notes" placeholder="Add notes or a required rejection reason" maxlength="1000">${esc(v.notes)}</textarea>
<div class="between wrap"><small><kbd>J</kbd> Next · <kbd>K</kbd> Previous</small><div class="row wrap">${btn('Save note',"decide('qa_pending')")}${btn('Reject · R',"decide('rejected')",'x','danger')}${btn('Approve · A',"decide('approved')",'check','primary')}</div></div></div>`}
function moveQA(n){idx=Math.max(0,Math.min(pending().length-1,idx+n));render()}
async function decide(status){if(busy)return;let notes=$('#notes').value.trim(),v=pending()[idx]
if(status==='rejected'&&!notes){$('#notes').focus();return toast('Enter a reason before rejecting.')}
if(status==='approved'&&[...document.querySelectorAll('.review img')].some(i=>!i.complete||!i.naturalWidth))return toast('Wait for both images before approval.')
busy=true;try{await api('decision',{id:v.id,notes,status});idx=Math.max(0,Math.min(pending().length-1,idx));render();toast(status==='qa_pending'?'Note saved':cap(status))}catch(e){toast(e.message)}finally{busy=false}}
function historyPage(){return headline('Batch history','Saved variants and review decisions.',btn('Refresh',"go('history')",'refresh-cw'))+records(false)}
function packs(){return headline('Approved assets','Only approved WebPs and their QA manifest are included.',btn('Refresh',"go('packs')",'refresh-cw'))+records(true)}
function records(pack){return '<div class="stack">'+(state.batches.map((b,i)=>{let arr=b.items.filter(v=>!pack||v.status==='approved');if(!arr.length)return '';return '<div class="panel"><div class="between block wrap"><div><h2>Batch '+b.id.slice(0,8)+'</h2><p>'+date(b.created)+' · '+arr.length+(arr.length===1?' variant':' variants')+'</p></div>'+(pack?btn('Download ZIP','exportPack('+i+',this)','download','primary'):btn('Reuse batch','repeatBatch('+i+')','copy'))+'</div>'+arr.map(v=>'<div class="item row">'+(v.status==='draft'?'':'<img class="thumb" alt="" src="'+localURL(v,'result')+'">')+'<div><strong>'+nameV(v)+'</strong><p>'+esc(v.notes||v.flags.join(' · '))+'</p></div><span class="right">'+chip(v.status.replace('_',' '),v.status)+'</span></div>').join('')+'</div>'}).join('')||'<div class="panel block">No '+(pack?'approved assets':'batches')+' yet.</div>')+'</div>'}
async function exportPack(i,b){b.disabled=true;try{let batch=state.batches[i],items=batch.items.filter(v=>v.status==='approved'),r=await job({job:'zip',items}),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.zip],{type:'application/zip'}));a.download='approved-'+batch.id.slice(0,8)+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}catch(e){toast(e.message)}finally{b.disabled=false}}
function audit(){return headline('Audit log','Saved locally on this device. Times shown in your local timezone.')+'<div class="panel">'+(state.log.map(e=>'<div class="item"><strong>'+esc(e.action)+'</strong><p>'+esc(e.detail)+'</p><small>'+esc(e.actor)+' · '+e.role+' · '+date(e.at)+'</small></div>').join('')||'<div class="block">No activity yet.</div>')+'</div>'}
function settings(){return headline('Workspace settings','Control team permissions and production rules.')+`
<div class="stack"><div class="panel block"><h2>Team access</h2><p>Assign access by account email. Members also need a server login. Share the link separately. No automatic emails.</p>
<div class="row spaced wrap"><input id="email" type="email" placeholder="Member email" aria-label="Member email"><select aria-label="Role" id="role">${(owner?['admin','designer','reviewer','viewer','remove']:['designer','reviewer','viewer']).map(r=>'<option value="'+r+'">'+cap(r)+'</option>').join('')}</select>${btn(owner?'Apply role':'Add member',"change('member',{email:$('#email').value,role:$('#role').value})",'user-plus','primary')}</div>
${Object.entries(state.members).map(([e,r])=>'<div class="item between">'+esc(e)+chip(r)+'</div>').join('')}</div>
<div class="panel block"><h2>Approved blanks & export rules</h2><p>Approved WebP only · 2048 × 2048 · CSV included</p><div class="row wrap spaced">${Object.keys(pics).map(b=>'<label class="check"><input type="checkbox" name="blank" value="'+b+'" '+(state.blanks.includes(b)?'checked':'')+'>'+names[b]+'</label>').join('')}<label>Batch limit <input type=number min=1 max=48 id="limit" value="${state.limit}"></label>${btn('Save rules','saveRules()')}</div></div>
${owner?'<div class="panel block"><h2>Test billing</h2><p>'+state.spent+' used · '+state.credits+' remaining · No real charges</p><div class="row spaced">'+btn('Add 100 test credits',"change(\'credits\',{})")+'</div><h2>Approved asset API keys</h2><p>Use X-Studio-Key after Studio login. Read only.</p><div class="spaced">'+btn('Create key',"change(\'key\',{})",'key')+'</div>'+state.keys.map(k=>'<div class="item between">'+k.slice(0,8)+btn('Revoke',"change(\'key\',{id:\'"+k+"\'})")+'</div>').join('')+'</div><div class="panel block">'+btn('Delete project data','erase()','trash-2','danger')+'</div>':''}</div>`}
function saveRules(){change('rules',{limit:+$('#limit').value,blanks:[...document.querySelectorAll('[name=blank]:checked')].map(b=>b.value)})}
function erase(){if(prompt('This deletes all batches, proofs and project history. Type DELETE to confirm.')==='DELETE')change('delete',{confirm:'DELETE'})}
async function change(p,d){try{await api(p,d);render();if(state.secret)modal('Copy this key now','<p class="break">'+esc(state.secret)+'</p>');else toast('Saved')}catch(e){toast(e.message)}}
document.onkeydown=e=>{if(e.key==='Escape')document.body.classList.remove('open');if(e.repeat||busy||dlg.open||page!=='qa'||!pending().length||e.target.matches('textarea,input,select')||e.altKey||e.ctrlKey||e.metaKey)return;let k=e.key.toLowerCase();if(k==='a'||k==='r')decide(k==='a'?'approved':'rejected');if(k==='j'||k==='k')moveQA(k==='j'?1:-1)}
document.addEventListener('click',e=>{if(!e.target.closest('aside,#menu'))document.body.classList.remove('open')})
$('#files').onchange=e=>{upload([...e.target.files]);e.target.value=''}
document.ondragover=e=>e.preventDefault();document.ondrop=e=>{e.preventDefault();if(editor&&page==='build'&&!dlg.open)upload([...e.dataTransfer.files])}
async function start(){try{await api('state');if(editor){await Promise.all(Object.entries(pics).map(async([k,url])=>{let blob=await(await fetch(url)).blob();bg[k]={blob,im:await bitmap(blob)}}));await design(await(await fetch('assets/art0.png')).blob(),'Alpine Sunset.png','ALP-001');arts[0].sample=true}render()}catch(e){area.innerHTML='<div class="panel block">'+esc(e.message)+' '+btn('Retry','location.reload()')+'</div>'}}



