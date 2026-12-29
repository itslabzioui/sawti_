const $=s=>document.querySelector(s),app=$('article'),dlg=$('dialog'),q=$('#query'),input=$('#picker'),url='/library.html',icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const tools={mock:['Mockup Generator','shirt','Preview your artwork','#e6edff','#3357e9'],convert:['Image Converter','refresh-cw','PNG, JPG & WebP','#f0e8ff','#843ce1'],resize:['Image Resizer','scaling','Change image dimensions','#dbf8f1','#009978'],bulk:['Bulk Processor','layers','Edit multiple files at once','#ffebdb','#e87124']},nav={scene:['Scene editor','wand-sparkles'],home:['Dashboard','layout-dashboard'],library:['PNG Library','images'],files:['My Files','folder-closed'],favorites:['Favorites','heart'],...tools,help:['Help & guides','circle-help']}
const art=['Alpine Sunset','Cherry Bow','Good Things','Wildflower Boots','Disco Ball','Tiger Bloom'].map((name,i)=>({name,src:'assets/art'+i+'.png',id:'a'+i}))
const old='Winking Bubblegum Santa Christmas Emblem|Vintage Santa Bubblegum Christmas Badge|Vintage Santa Merry Christmas Sticker|Vintage Santa Merry Christmas Badge|Glossy Santa Holiday Badge|Winking Bubblegum Santa Christmas Badge|Santa ornament|Snow globe|Holiday postage|Santa sweetheart|Booked Tonight|First Bite|Bonus Commentary|Falling Stars|Sharp Comeback|Return To Sender|Fresh Coffee|Dessert Stays|Premium Eye Roll|Office Hours|Last Slice|Airplane Mode|Fancy Chocolate|Romance Loading|Sweet With Boundaries|Crush Cancelled|Dinner First|Love Language Fries|Cupid On Hold|Roses With Receipts|Emerald Holly Bell|Orange and Cinnamon Garland|Champagne Pine Teardrop|Mauve Magnolia Bells|Holly and Ticking Stripe|Silver Blue Spruce|Amber Bauble Sprig|Coral Winterberry Cascade|Poinsettia Cream Bells|Blush Star Anise|Silver Hellebore|Olive Ticking and Berries|Oxblood Evergreen Wreath|Blue Juniper Cowbell|Eucalyptus Brass Crescent|Cedar and Snowberry|Lilac Norfolk Pine|Scarlet Mistletoe Bells|Tartan Pinecone Cluster|Cranberry Sleigh Bells'.split('|').map((name,i)=>({id:'o'+i,name,src:'/mini/'+i+'.jpg',legacy:true,cat:i<10?'Santa':i<30?'Love & Side-Eye':'Frosted Bells'}))
let page='home',files=[],fav=JSON.parse(localStorage.timaslaFav||'[]'),batch=[],target,db,timer,category='All designs',design=art[0],product=0,scale=1,x=0,y=0,version=0
const all=()=>[...files.filter(f=>!f.removed),...art,...old],get=id=>all().find(f=>f.id===id),btn=(label,act,ic='',c='outline')=>'<button class="'+c+'" onclick="'+act+'">'+(ic?icon(ic):'')+label+'</button>',link=(label,hash)=>'<a target="_blank" rel="noopener" href="'+(hash==='top'?'/':url+'#'+hash)+'">'+label+'</a>'
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',4200)}
function menu(on){document.body.classList.toggle('open',on)}
function go(p){if(parent!==window)parent.postMessage({page:p},location.origin);menu(false);dlg.close();q.value='';category='All designs';page=p;render();scrollTo(0,0)}
function grid(arr){return arr.length?'<div class="grid">'+arr.map(f=>`<div class="tile"><button aria-label="Open ${safe(f.name)}" class="thumb" onclick="detail('${f.id}')"><img loading="lazy" alt="" src="${f.src}"></button><button class="heart ${fav.includes(f.id)?'fav':''}" aria-label="Favorite ${safe(f.name)}" aria-pressed="${fav.includes(f.id)}" onclick="heart('${f.id}',this)">${icon('heart')}</button><div class="caption"><button title="${safe(f.name)}" onclick="detail('${f.id}')">${safe(f.name)}</button>${btn('',"saveFile('"+f.id+"')",f.legacy?'external-link':'download','download').replace('<button','<button aria-label="'+(f.legacy?'Find original':'Download')+'"')}</div></div>`).join('')+'</div>':'<p>No designs here yet.</p>'}
function heart(id,b){fav=fav.includes(id)?fav.filter(i=>i!==id):fav.concat(id);localStorage.timaslaFav=JSON.stringify(fav);b.classList.toggle('fav',fav.includes(id));b.setAttribute('aria-pressed',fav.includes(id));if(page==='favorites')render()}
function download(src,name){localStorage.exportCount=(+localStorage.exportCount||0)+1;let a=document.createElement('a');a.href=src;a.download=name;a.click()}
function saveFile(id){let f=get(id);if(f.legacy)return detail(id);download(f.src,f.blob?f.name:f.name+'.png')}
function modal(html){dlg.innerHTML='<button class="close" aria-label="Close" onclick="dlg.close()">'+icon('x')+'</button>'+html;icons();dlg.showModal()}
async function sendArt(id){let f=get(id),b=f.blob||await(await fetch(f.src)).blob();dlg.close();parent.postMessage({art:new File([b],f.name,{type:'image/png'})},location.origin)}
function detail(id){localStorage['used.'+id]=(+localStorage['used.'+id]||0)+1;let f=get(id)||files.find(v=>v.id===id);if(f.removed)return trashDialog(f);modal(`<h2 style="overflow-wrap:anywhere">${safe(f.name)}</h2><img class="preview" src="${f.src}" alt="">`+(f.legacy?'<p>Open the original library, search for “'+f.name+'” and enter your email to download the PNG. Upload it here to start editing.</p>'+link('Open Timasla library','png-designs'):'<div class="row">'+((!f.blob||f.blob.type==='image/png')?btn('Batch builder',"sendArt('"+id+"')",'layers'):'') +btn('Scene editor',"openSceneFile('"+id+"')",'wand-sparkles')+Object.keys(tools).map(k=>btn(k==='mock'?'Create mockup':k==='bulk'?'Add to batch':nav[k][0],`useFile('${id}','${k}')`,nav[k][1],k==='mock'?'primary':'outline')).join('')+btn('Download',"saveFile('"+id+"')",'download')+(f.blob?btn('Move to folder',"moveFile('"+id+"')",'folder')+btn('Trash',"removeFile('"+id+"')",'trash-2'):'')+'</div>'))}
function useFile(id,k){let f=get(id);if(['mock','listing','movie'].includes(k)){design=f;reset()}else if(k==='bulk'){if(!batch.includes(f))batch.push(f)}else batch=[f];go(k)}
function cards(keys){return '<div class="tools">'+keys.map(k=>{let [n,i,d,b,c]=tools[k];return `<button class="tool" onclick="go('${k}')"><b style="background:${b};color:${c}">${icon(i)}</b>${n}<small>${d}</small></button>`}).join('')+'</div>'}
function drop(p){return btn('Drop images here or click to upload<span>PNG, JPG or WebP · 25 MB per file</span>',"pick('"+p+"')",'cloud-upload','drop')}
function render(){
document.body.classList.toggle('composing',page==='scene'&&!q.value)

let term=q.value.trim().toLowerCase(),match=f=>f.name.toLowerCase().includes(term)
$('aside').innerHTML='<img src="assets/logo.png" alt="Timasla">'+Object.keys(nav).map(k=>(k==='mock'?'<small>Creator tools</small>':k==='help'?'<div style="flex:1"></div><hr>':'')+btn(nav[k][0],"go('"+k+"')",nav[k][1],page===k&&!term?'active':'')).join('')+link(icon('globe')+'Timasla.com','top')
let title='<h1>'+nav[page][0]+'</h1>'
if(term)app.innerHTML='<h1>Search results</h1>'+cards(Object.keys(tools).filter(k=>tools[k].join(' ').toLowerCase().includes(term)))+'<div class="section"><h2>Designs</h2></div>'+grid(all().filter(match))
else if(page==='home')app.innerHTML=title+`<section class="hero"><div style="width:100%"><h2>Create product<br>mockups</h2><p>Turn your designs into listing-ready product photos in seconds.</p>${btn('Create mockup',"go('mock')",'sparkles','primary')}</div></section><div class="section"><h2>Quick tools</h2></div>`+cards(['convert','resize','bulk','mock'])+'<div class="section"><h2>Featured PNGs</h2>'+btn('View library',"go('library')",'','')+'</div>'+grid(art.slice(0,5))+(files.length?'<div class="section"><h2>Recent files</h2></div>'+grid(files.slice(0,5)):'')
else if(['listing','movie','brand','upscale','cut'].includes(page))app.innerHTML=special(title)
else if(page==='library')app.innerHTML=title+'<div class="row">'+['All designs','Studio','Love & Side-Eye','Frosted Bells','Santa'].map(c=>btn(c,"category='"+c+"';render()",'',category===c?'primary':'outline')).join('')+'</div>'+grid([...art,...old].filter(f=>category==='All designs'||(f.cat||'Studio')===category))
else if(page==='files')app.innerHTML=title+folderBar()+drop('files')+'<p>Saved in this browser. '+link('Open original workspace','workspace-designs')+'</p><div class="row">'+(files.length?btn('Process all',"batch=shownFiles().filter(f=>!f.removed);go('bulk')",'layers')+btn('Sort by name',"files.sort((a,b)=>a.name.localeCompare(b.name));render()",'list'):'')+'</div>'+grid(shownFiles())
else if(page==='favorites')app.innerHTML=title+collectionBar()+grid(all().filter(f=>fav.includes(f.id)&&(!favGroup||groupOf(f)===favGroup)))
else if(page==='help')app.innerHTML=title+'<div class="panel"><h2>Using Studio</h2><p>Choose a Studio PNG or upload your own artwork. In the mockup editor, drag the design to position it. Use Bulk Processor to combine resizing and format conversion in one ZIP.</p><details><summary>Where are my files?</summary>Files stay in this browser on this site. Download a backup before clearing site data. Your original Timasla workspace is separate.</details><details><summary>How do I prepare a print?</summary>For a 10-inch print at 300 pixels per inch, use artwork at least 3,000 pixels wide. Enlarging a file cannot restore missing detail. Use PNG for transparency.</details><div class="row">'+link('Original workspace','workspace-designs')+link('How it works','how-it-works')+link('Blog','blog')+link('Q&A','qa')+'</div></div>'
else if(page==='scene')Scene.mount(app);else if(page==='mock')mock(title)
else processPage(title)
if(!term)enhance();icons()}
q.oninput=render;document.onkeydown=e=>{if(e.key==='/'&&!dlg.open&&!e.target.matches('input,select')){e.preventDefault();q.focus()}if(e.key==='Escape'&&!dlg.open){menu(false);if(q.value){q.value='';render()}}}
let req=indexedDB.open('TimaslaStudio',1);req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'});req.onsuccess=()=>{db=req.result;db.transaction('images').objectStore('images').getAll().onsuccess=e=>{window.readyStudio=true;files.push(...e.target.result.reverse().map(f=>({...f,src:URL.createObjectURL(f.blob)})));if(page==='files'||page==='favorites')render()}}
function persist(f,del=false){try{let tx=db.transaction('images','readwrite'),s=tx.objectStore('images');if(del)s.delete(f.id);else s.put({...f,src:null});tx.onabort=()=>toast('Browser storage unavailable. Download a copy.')}catch{toast('Storage unavailable. Changes last for this session.')}}
function removeFile(id){let f=get(id);f.removed=true;persist(f);batch=batch.filter(a=>a!==f);if(design===f)design=art[0];dlg.close();render()}
function pick(p){target=p;input.multiple=!['mock','resize','convert'].includes(p);input.value='';input.click()}
function imageOf(src){return new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Cannot read this image'));i.src=src})}
async function accept(list,p){let added=[];for(let blob of list){if(!/^image\/(png|jpeg|webp)$/.test(blob.type)||blob.size>25*1024*1024)continue;let f={name:blob.name,blob,id:Date.now()+'-'+Math.random().toString(36).slice(2),src:URL.createObjectURL(blob)};try{let im=await imageOf(f.src);f.w=im.width;f.h=im.height;files.unshift(f);added.push(f);persist(f)}catch{URL.revokeObjectURL(f.src)}}
if(added.length!==list.length)toast('Skipped invalid or unsupported images. Use PNG, JPG or WebP up to 25 MB.');if(!added.length)return
if(['mock','listing','movie'].includes(p)){design=added[0];reset()}else if(p==='bulk')batch.push(...added);else if(p!=='files')batch=added;if(p==='files')folder='';go(p)}
input.onchange=()=>accept([...input.files],target);document.ondragover=e=>e.preventDefault();document.ondrop=e=>{e.preventDefault();if(e.dataTransfer.files.length)accept([...e.dataTransfer.files],tools[page]||['cut','upscale','listing','movie'].includes(page)?page:'files')}
const products=[['T-shirt',.5,.416,.39],['Tote bag',.5,.608,.46],['Mug',.424,.51,.405],['Frame',.5,.46,.51]]
const collections = [
  {label:'Classic', start:0, end:4},
  {label:'Apparel & mug', start:4, end:9},
  {label:'Covers', start:9, end:19}
]
products.push(
  ['Blush crew',.495,.414,.424,'product0'],
  ['Sage crew',.486,.59,.567,'product1'],
  ['Charcoal crew',.5,.414,.457,'product2'],
  ['Sky tee',.5,.452,.476,'product3'],
  ['Red rim mug',.405,.529,.471,'product4']
)
;['Cupid','Rose garden','Café','Strawberry','Pond','Western','Shore','Racing','Peony','Film'].forEach((name,i)=>{
  products.push([name,.5,.5,.79,'cover'+Math.floor(i/2)+'-'+i%2])
})
function mockSrc(i){
  return products[i][4] ? 'assets/scenes/'+products[i][4]+'.webp' : 'assets/product'+i+'.webp'
}
function currentSet(){return collections.find(g=>product>=g.start&&product<g.end)}
function mockPicker(){
  const group=currentSet()
  const select=(title,i,active)=>btn(title,'product='+i+';reset();render()','',active?'primary chosen':'outline')
  return '<h3>Templates</h3><div class="row" style="flex-wrap:wrap">'+collections.map(g=>select(g.label,g.start,g===group)).join('')+
    '</div><div class="products" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));margin:12px 0;max-height:265px;overflow:auto">'+
    products.slice(group.start,group.end).map(([name],j)=>{
      const i=group.start+j
      return btn('<img src="'+mockSrc(i)+'" alt="">'+name,'product='+i+';reset();render()','',product===i?'chosen':'')
    }).join('')+'</div>'
}
function reset(){scale=1;x=y=0}
function mock(title){
app.innerHTML=title+'<div class="editor"><div><canvas id="photo" width="1200" height="1200"></canvas><p>Drag the artwork to move it.</p></div><div class="panel">'+mockPicker()+'<label>Artwork</label><div class="item"><img src="'+design.src+'" alt="">'+safe(design.name)+btn('Replace',"pick('mock')",'upload')+'</div><div class="row">'+btn('Choose design','choose()','images')+btn('Reset','reset();render()','rotate-ccw')+'</div><label for="size">Design size</label><input id="size" type="range" min=".1" max="1.6" step=".01" value="'+scale+'" oninput="scale=+this.value;paint()"><div class="row">'+btn('Edit scene','openSceneMock()','wand-sparkles')+btn('Download mockup','exportMock()','download','primary')+btn('All '+(currentSet().end-currentSet().start)+' as ZIP','exportMock(true)','package')+'</div><small>PNG · ZIP keeps the same relative placement across products.</small></div></div>'
const c=$('#photo');let start;c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,x,y]};c.onpointermove=e=>{if(!start)return;let clamp=v=>Math.max(-.35,Math.min(.35,v));x=clamp(start[2]+(e.clientX-start[0])/c.clientWidth);y=clamp(start[3]+(e.clientY-start[1])/c.clientWidth);paint()};c.onlostpointercapture=()=>start=null;paint()}
function choose(k='mock'){modal('<h2>Choose artwork</h2>'+[...art,...files.filter(f=>!f.removed)].map(f=>'<div class="item"><img src="'+f.src+'" alt="">'+safe(f.name)+btn('Use', "useFile('"+f.id+"','"+k+"')")+'</div>').join(''))}
const cache=new Map
function asset(src){if(!cache.has(src))cache.set(src,imageOf(src));return cache.get(src)}
async function draw(c,i,f,s,dx,dy){let [bg,fg]=await Promise.all([asset(mockSrc(i)),asset(f.src)]),ctx=c.getContext('2d'),[,cx,cy,w]=products[i],r=w*s*1200/Math.max(fg.width,fg.height),a=r*fg.width,b=r*fg.height;ctx.setTransform(c.width/1200,0,0,c.height/1200,0,0);ctx.drawImage(bg,0,0,1200,1200);if(look!=='Original'){ctx.save();ctx.globalCompositeOperation='soft-light';ctx.fillStyle=looks[look];ctx.fillRect(0,0,1200,1200);ctx.restore()}ctx.save();ctx.globalCompositeOperation=i<4?'multiply':'source-over';ctx.globalAlpha=texture/100;ctx.drawImage(fg,(cx+dx)*1200-a/2,(cy+dy)*1200-b/2,a,b);ctx.restore()}
async function paint(){scheduleMock();let v=++version,c=$('#photo');try{await Promise.all([asset(design.src),asset(mockSrc(product))]);if(v===version&&c)await draw(c,product,design,scale,x,y)}catch(e){if(v===version)toast('Unable to load preview. Try again.')}}
function encode(c,type='png',quality=.94){return new Promise((resolve,reject)=>c.toBlob(b=>b&&b.type==='image/'+type?resolve(b):reject(Error('Image too large or unsupported format. Try PNG or a smaller size.')),'image/'+type,quality))}
function saveBlob(blob,name){let src=URL.createObjectURL(blob);download(src,name);setTimeout(()=>URL.revokeObjectURL(src),60000)}
function zip(out){saveBlob(new Blob([fflate.zipSync(out,{level:0})],{type:'application/zip'}),'Timasla-Studio.zip')}
async function exportMock(multi=false){let f=design,s=scale,out={},dx=x,dy=y,size=+$("#resolution").value;try{for(let i of multi?products.map((_,i)=>i).slice(currentSet().start,currentSet().end):[product]){let c=document.createElement('canvas');c.width=c.height=size;await draw(c,i,f,s,dx,dy);let b=await encode(c),name=products[i][0]+'.png';if(!multi)return saveBlob(b,name);out[name]=new Uint8Array(await b.arrayBuffer())}zip(out)}catch(e){toast(e.message)}}
function processPage(title){
let bulk=page==='bulk',resize=page!=='convert',arr=bulk?batch:batch.slice(0,1),a=arr[0]
app.innerHTML=title+drop(page)+'<div class="row">'+btn('Choose from Studio',"choose('"+page+"')",'images')+(bulk?btn('Add all six samples',"batch=[...new Set([...batch,...art])];render()",'plus'):'')+'</div>'
if(!a)return
app.innerHTML+='<div class="editor"><div class="panel"><h3>'+arr.length+' selected</h3>'+arr.map((f,i)=>'<div class="item"><img src="'+f.src+'" alt="">'+safe(f.name)+' · '+(f.w||512)+' × '+(f.h||512)+btn('Remove','batch.splice('+i+',1);render()','x')+'</div>').join('')+'</div><div class="panel"><h3>Export settings</h3><label for="format">File format</label><select id="format">'+(resize?'<option value="">Keep original format</option>':'')+'<option value="png">PNG</option><option value="jpeg">JPG</option><option value="webp">WebP</option></select>'+(resize?'<label for="preset">Size preset</label><select id="preset" onchange="presetSize(this.value)"><option value="">Custom / original</option><option value="2000,2000">Square · 2000 × 2000</option><option value="3000,2400">Landscape · 3000 × 2400</option><option value="1080,1350">Instagram · 1080 × 1350</option><option value="1000,1500">Pinterest · 1000 × 1500</option><option value="2700,2025">Etsy · 2700 × 2025</option><option value="4500,5400">Apparel · 4500 × 5400</option></select><div class="row"><div><label for="w">Width (px)</label><input id="w" type=number min=1 max=8192 placeholder="Auto" value="'+(bulk?'':a.w||512)+'"></div><div><label for="h">Height (px)</label><input id="h" type=number min=1 max=8192 placeholder="Auto" value="'+(bulk?'':a.h||512)+'"></div></div><select aria-label="Fit" id="fit"><option value="fit">Fit with padding</option><option value="crop">Crop to fill</option><option value="stretch">Stretch</option></select><p>Leave one side blank to keep proportions.</p>':'')+'<p>JPG uses a white background.</p><div class="row"><button id="export" class="primary" onclick="runBatch()">'+icon('download')+(bulk?'Download ZIP':'Download image')+'</button></div></div></div>'}
function presetSize(v){let [a,b]=v.split(',');$('#w').value=a;$('#h').value=b||''}
async function runBatch(preview=false){let bulk=page==='bulk',arr=bulk?[...batch]:batch.slice(0,1),out={},type=$('#format').value,w=+($('#w')?.value||0),h=+($('#h')?.value||0),fit=$('#fit')?.value,b=$('#export'),label=b.innerHTML
try{b.disabled=true;for(let el of document.querySelectorAll('input[type=number]'))if(!el.checkValidity())throw Error('Enter whole pixels from 1 to 8192.')
let total=0;for(let [i,f] of arr.entries()){
b.textContent='Processing '+(i+1)+' of '+arr.length;let im=await imageOf(f.src),c=document.createElement('canvas'),t=type||f.blob?.type.split('/')[1]||'png',W=w||(h?Math.max(1,Math.round(h*im.width/im.height)):im.width),H=h||(w?Math.max(1,Math.round(w*im.height/im.width)):im.height)
if(W*H>32000000||W>8192||H>8192)throw Error('Use a smaller size, up to 32 megapixels and 8192 px per side.')
c.width=W;c.height=H;let ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';if(t==='jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,W,H)}
let r=(fit==='crop'?Math.max:Math.min)(W/im.width,H/im.height),A=fit==='stretch'?W:r*im.width,B=fit==='stretch'?H:r*im.height
ctx.drawImage(im,(W-A)/2,(H-B)/2,A,B);let blob=await finish(c,t);if(preview)return compareImages(f.src,blob,c);c.width=0;let name=($('#prefix')?.value.trim().replace(/[^a-z0-9 _-]/gi,'')||f.name).replace(/\.[^.]+$/,'').replace(/[\\/]/g,'-')+'-studio.'+(t==='jpeg'?'jpg':t)
if(!bulk)return saveBlob(blob,name);total+=blob.size;if(total>200000000)throw Error('Split this batch into smaller groups under 200 MB.');out[(i+1)+'-'+name]=new Uint8Array(await blob.arrayBuffer())}zip(out)}catch(e){toast(e.message)}finally{b.disabled=false;b.innerHTML=label}}



window.addEventListener('message',async e=>{if(e.source!==parent||e.origin!==location.origin)return
if(e.data.save){for(let blob of e.data.save){if(files.some(f=>f.name===blob.name&&f.blob.size===blob.size))continue;let src=URL.createObjectURL(blob),im=await imageOf(src),f={name:blob.name,blob,src,id:crypto.randomUUID(),w:im.width,h:im.height};files.unshift(f);persist(f)}if(page==='files')render()}
if(Object.hasOwn(nav,e.data.page)&&page!==e.data.page)go(e.data.page)})

async function openSceneFile(id){const f=get(id);await Scene.add(f.src,f.name);go('scene')}
async function openSceneMock(){const c=document.createElement('canvas');c.width=c.height=1200;await draw(c,product,design,scale,x,y);await Scene.add(c.toDataURL(),'Product mockup');go('scene')}
