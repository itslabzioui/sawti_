Object.assign(nav,{listing:['Etsy listing studio','store'],movie:['Product video','film'],brand:['Brand kit','palette'],cut:['Background remover','eraser'],upscale:['Upscaler','maximize']})
const looks={Original:'',Sunset:'#ffad67',Cool:'#6ea7ff',Sage:'#75b89d',Blush:'#ef8db9',Honey:'#e8c258'}
let folder='',favGroup='',look='Original',texture=100,mockTimer,project={},draftTimer
function folderBar(){return '<div class="line saveRow"><select aria-label="Folder" onchange="folder=this.value;render()">'+[['','All files'],[':bin','Trash'],...[...new Set(files.map(f=>f.folder).filter(Boolean))].map(n=>[n,n])].map(([k,n])=>'<option '+(folder===k?'selected':'')+' value="'+safe(k)+'">'+safe(n)+'</option>').join('')+'</select><small>Open a file to move or restore it.</small></div>'}
function shownFiles(){return files.filter(f=>folder===':bin'?f.removed:!f.removed&&(!folder||folder===f.folder))}
function moveFile(id){let f=get(id),n=prompt('Folder name • leave empty to unfile',f.folder||'');if(n===null||n===':bin')return;f.folder=n.trim();persist(f);folder=f.folder;dlg.close();render()}
function trashDialog(f){modal('<h2>'+safe(f.name)+'</h2>'+btn('Restore',"restoreFile('"+f.id+"')",'undo')+btn('Delete permanently',"purge('"+f.id+"')",'trash-2'))}
function restoreFile(id){let f=files.find(f=>f.id===id);f.removed=false;persist(f);folder='';dlg.close();render()}
function purge(id){if(!confirm('Delete this file permanently?'))return;let f=files.find(f=>f.id===id);persist(f,true);files=files.filter(v=>v!==f);URL.revokeObjectURL(f.src);dlg.close();render()}
function groupOf(f){return localStorage['collection.'+f.id]||'Unsorted'}
function collectionBar(){return '<div class="line saveRow"><select aria-label="Collection" onchange="favGroup=this.value;render()"><option value="">All favorites</option>'+[...new Set(all().filter(f=>fav.includes(f.id)).map(groupOf))].map(n=>'<option '+(n===favGroup?'selected':'')+'>'+safe(n)+'</option>').join('')+'</select></div>'}
function assign(id){let f=get(id),n=prompt('Collection name',groupOf(f));if(n!==null){localStorage['collection.'+id]=n.trim();favGroup='';render()}}
function fresh(k){q.value="";if(k==='scene')Scene.restore();else if(k==='mock'||k==='listing'){reset();look='Original';texture=100;product=0;design=art[0];project={};render()}}
function snapshot(k){return {kind:k,product,scale,x,y,look,texture,project:{...project},design:{...design,src:design.blob?'':design.src}}}
function scheduleMock(){let r=snapshot('mock');if(design.blob||x||y||product||scale!==1||texture!==100||look!=='Original'||design!==art[0]){clearTimeout(mockTimer);mockTimer=setTimeout(()=>stash(r),450)}}
async function restoreWork(r){if(r.kind==='scene'){await Scene.restore(r.scene);return}
 ;({product,scale,x,y,look,texture,project,design}=r);if(design.blob)design.src=URL.createObjectURL(design.blob);render()}
function enhance(){
 if(page==='mock'||page==='listing'||page==='movie')app.insertAdjacentHTML('beforeend','<small>Choose your own PNG before selling or sharing this work.</small>')
if(page==='listing')for(let n of inputs){let el=$('#'+n);el.value=project[n]||'';el.oninput=takeListing}
 if(page==='mock'){
 let p=$('.editor .panel')
 p.insertAdjacentHTML('beforeend',`<label>Output size<select id="resolution"><option>1200</option><option>2048</option><option>3000</option></select></label><small>Larger output does not restore detail in the source.</small><label>Photo tone<select onchange="look=this.value;paint()">${Object.keys(looks).map(n=>'<option '+(n===look?'selected':'')+'>'+n+'</option>').join('')}</select></label><label>Ink opacity<input type="range" min="35" max="100" value="${texture}" oninput="texture=+this.value;paint()"></label><div class="row"><button class="outline" onclick="stash(snapshot('mock'),true)">Save project</button><button class="outline" onclick="go('listing')">Create listing ↗</button></div>`)
 }
 if(page==='library'){
 app.insertAdjacentHTML('afterbegin','<p>Studio samples are for practice. Check each source license before selling. Library previews link to the original downloads.</p>')
 const picks=[...art,...old].filter(f=>+localStorage['used.'+f.id]>0).sort((a,b)=>+localStorage['used.'+b.id]-localStorage['used.'+a.id]).slice(0,5)
 if(picks.length)app.insertAdjacentHTML('beforeend','<h2>Most viewed on this device</h2>'+grid(picks))
 }
 if(page==='favorites')document.querySelectorAll('.tile').forEach(t=>{let id=t.querySelector('.heart').getAttribute('onclick').split("'")[1];t.insertAdjacentHTML('beforeend',btn('Move · '+safe(groupOf(get(id))),"assign('"+id+"')",'folder'))})
 if(page==='help')app.insertAdjacentHTML('beforeend','<video controls playsinline preload="none" style="width:min(100%,680px);border-radius:18px;margin-top:20px" poster="/film-cover.webp" src="/timasla-launch.mp4"></video><div class="panel"><h2>Projects</h2><p>Save named copies of layered designs and mockups in Projects. Each tool keeps one rolling autosave on this device. Open My files to restore trashed artwork.</p><h2>Preparing a listing</h2><p>Choose artwork, enter your product details and review all suggested keywords. Check your download link before sharing the generated PDF. Product video records a separate 15-second preview.</p></div>')
 if(['convert','bulk','resize'].includes(page)&&$('#format')){
 $('#format').insertAdjacentHTML('beforeend','<option value="tiff">TIFF · uncompressed</option>')
 $('#format').insertAdjacentHTML('beforeend','<option value="avif">AVIF</option>')
 $('#export').parentNode.insertAdjacentHTML('beforebegin',`<label>JPG / WebP / AVIF quality <output>92%</output><input id="quality" type="range" min="10" max="100" value="92" oninput="this.previousElementSibling.value=this.value+'%'"></label><label>PNG / TIFF resolution<select id="dpi"><option>300</option><option>150</option><option>72</option></select></label><label>File prefix<input id="prefix" placeholder="Original names"></label><label>Watermark<input id="water" placeholder="Optional text" value="${safe(localStorage.mark||'')}"></label><button class="outline" onclick="previewEdit()">Preview first file</button>`)
 }}
function stamp(c){let t=$('#water')?.value.trim();if(!t)return;let g=c.getContext('2d');g.save();g.font='bold '+Math.round(c.width*.043)+'px '+(localStorage.brandFont||'DM');g.textAlign='right';g.shadowBlur=6;g.shadowColor='#0008';g.fillStyle=localStorage.brandColor||'#fff';g.globalAlpha=.8;g.fillText(t,c.width*.95,c.height*.94,c.width*.88);g.restore()}
let avModule
async function encodeAvif(c){
 if(c.width*c.height>12000000)throw Error('Choose a size under 12 megapixels for AVIF.')
 if(!avModule)avModule=import('./avif_enc.js').then(m=>m.default({}))
 const lib=await avModule,p=c.getContext('2d').getImageData(0,0,c.width,c.height)
 const bytes=lib.encode(new Uint8Array(p.data.buffer),c.width,c.height,{quality:+$('#quality').value,qualityAlpha:-1,denoiseLevel:0,tileColsLog2:0,tileRowsLog2:0,speed:9,subsample:1,chromaDeltaQ:false,sharpness:0,tune:0,enableSharpYUV:false,bitDepth:8,lossless:false})
 if(!bytes?.length)throw Error('AVIF encoding failed.')
 return new Blob([bytes],{type:'image/avif'})
}
function tiff(c,dpi){
 const w=c.width,h=c.height,a=c.getContext('2d').getImageData(0,0,w,h).data,b=new Uint8Array(224),v=new DataView(b.buffer)
 const u=(i,n)=>v.setUint16(i,n,true),l=(i,n)=>v.setUint32(i,n,true)
 u(0,18761);u(2,42);l(4,8);u(8,14)
 ;[[256,4,w],[257,4,h],[258,3,188,4],[259,3,1],[262,3,2],[273,4,224],[277,3,4],[278,4,h],[279,4,a.length],[282,5,196],[283,5,204],[284,3,1],[296,3,2],[338,3,2]].forEach(([id,t,n,k],j)=>{let i=10+12*j;u(i,id);u(i+2,t);l(i+4,k||1);l(i+8,n)})
 for(let i=188;i<196;i+=2)u(i,8);l(196,dpi);l(200,1);l(204,dpi);l(208,1);return new Blob([b,a],{type:'image/tiff'})}
async function density(blob,dpi){
 const a=new Uint8Array(await blob.arrayBuffer()),v=new DataView(a.buffer),chunk=new Uint8Array(21),q=new DataView(chunk.buffer)
 q.setUint32(0,9);chunk.set([112,72,89,115],4);for(let i of [8,12])q.setUint32(i,Math.round(dpi/.0254));chunk[16]=1
 let crc=-1;for(let n of chunk.slice(4,17)){crc^=n;for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}q.setUint32(17,~crc)
 let parts=[a.slice(0,33),chunk];for(let i=33;i<a.length;){let end=i+12+v.getUint32(i);if(v.getUint32(i+4)!==0x70485973)parts.push(a.subarray(i,end));i=end}
 return new Blob(parts,{type:'image/png'})}
async function finish(c,t){stamp(c);let dpi=+$('#dpi').value;if(t==='tiff')return tiff(c,dpi);if(t==='avif')return encodeAvif(c);let b=await encode(c,t,+$('#quality').value/100);return t==='png'?density(b,dpi):b}
async function previewEdit(){await runBatch(true)}
function compareImages(src,b,c){let u=URL.createObjectURL(b.type==='image/tiff'?new Blob([]):b);modal('<h2>Original & output</h2><div class="two"><img src="'+src+'"><img src="'+(b.type==='image/tiff'?c.toDataURL():u)+'"></div><p>'+c.width+' × '+c.height+' px · '+Math.ceil(b.size/1024)+' KB</p>');dlg.addEventListener('close',()=>URL.revokeObjectURL(u),{once:true})}
function special(title){
 if(page==='brand')return title+`<div class="panel config"><p>Stored on this device for text layers, exports and buyer guides.</p><label>Shop name<input id="shop" maxlength="45" value="${safe(localStorage.shop||'')}"></label><label>Default watermark<input id="mark" value="${safe(localStorage.mark||'')}"></label><label>Brand color<input type="color" id="brandColor" value="${localStorage.brandColor||'#1426ff'}"></label><label>Typeface<select id="brandFont">${['DM','Georgia','Impact','monospace','cursive'].map(n=>'<option '+(localStorage.brandFont===n?'selected':'')+'>'+n+'</option>').join('')}</select></label><label>Logo · PNG, JPG or WebP<input id="brandLogo" type="file" accept="image/png,image/jpeg,image/webp"></label><img id="brandView" width="90" ${localStorage.brandLogo?'src="'+localStorage.brandLogo+'"':'hidden'}><button class="primary" onclick="saveBrand()">Save brand kit</button></div>`
 if(page==='listing'||page==='movie')return sell(title)
 return title+drop(page)+'<div class="row">'+btn('Choose from Studio',"choose(page)",'images')+'</div>'+(!batch.length?'<p>Choose images to begin.</p>':`<div class="editor"><div><div class="two"><img src="${batch[0].src}"><canvas id="result"></canvas></div><p id="info">Original and result</p></div><div class="panel config">${page==='cut'?'<p>Remove a flat background connected to the edges. Best for plain product shots.</p><label>Tolerance<input type="range" min="0" max="180" id="tol" value="45"></label><label>Background<select id="matte"><option>Transparent</option><option>White</option></select></label>':'<p>High-quality interpolation. Enlarges pixels without recreating lost detail.</p><label>Scale<select id="factor"><option value="2">2×</option><option value="4">4×</option></select></label><label>Soft noise reduction<input type="checkbox" id="denoise"></label>'}<button class="outline" onclick="transformFiles(false)">Preview</button><button class="primary" onclick="transformFiles(true)">Download ${batch.length} result(s)</button></div></div>`)
}
async function saveBrand(){try{let f=$('#brandLogo').files[0];if(f){if(!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error('Select a supported logo.');let im=await imageOf(URL.createObjectURL(f)),c=document.createElement('canvas'),r=512/Math.max(im.width,im.height);c.width=Math.max(1,im.width*r);c.height=Math.max(1,im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);localStorage.brandLogo=c.toDataURL()}for(let n of ['shop','mark','brandColor','brandFont'])localStorage[n]=$('#'+n).value;render();toast('Brand kit saved')}catch(e){toast(e.message)}}
function removeEdges(g,w,h){
 let d=g.getImageData(0,0,w,h),a=d.data,t=+$('#tol').value,Q=new Int32Array(w*h),seen=new Uint8Array(w*h),start=0,end=0
 for(let p of [0,w-1,w*h-1,w*h-w]){
 let i=p*4;if(a[i+3]<20)continue
 function add(j){if(seen[j])return;let k=j*4;if(Math.hypot(a[k]-a[i],a[k+1]-a[i+1],a[k+2]-a[i+2])<=t){seen[j]=1;Q[end++]=j;a[k+3]=0}}
 add(p);while(start<end){let j=Q[start++];if(j%w)add(j-1);if(j%w<w-1)add(j+1);if(j>=w)add(j-w);if(j+w<w*h)add(j+w)}
 }
 g.putImageData(d,0,0);if($('#matte').value==='White'){g.globalCompositeOperation='destination-over';g.fillStyle='white';g.fillRect(0,0,w,h)}}
async function transformFiles(save){try{let out={},c=$('#result'),total=0
 for(let [i,f] of (save?batch:batch.slice(0,1)).entries()){
 let im=await imageOf(f.src),r=+($('#factor')?.value||1),w=im.width*r,h=im.height*r
 if(w*h>24000000||Math.max(w,h)>9000)throw Error('Use a smaller source or lower scale. Limit 24 MP and 9000 px per side.')
 c.width=w;c.height=h;let g=c.getContext('2d');g.imageSmoothingQuality='high';if($('#denoise')?.checked)g.filter='blur(0.7px)';g.drawImage(im,0,0,w,h);if(page==='cut')removeEdges(g,w,h)
 $('#info').textContent=w+' × '+h+' px · '+f.name
 if(save){let b=await density(await encode(c),300);total+=b.size;if(total>180000000)throw Error('Split this batch into smaller groups.');let name=(i+1)+'-'+page+'.png';if(batch.length===1)return saveBlob(b,name);out[name]=new Uint8Array(await b.arrayBuffer())}}
 if(save)zip(out)}catch(e){toast(e.message)}}

function sell(title){
 let movie=page==='movie'
 return title+`<div class="editor"><div><img class="chosenArt" alt="Selected artwork" src="${design.src}"><p>${safe(design.name)}</p><div class="row"><button class="outline" onclick="pick(page)">Upload artwork</button><button class="outline" onclick="choose(page)">Choose design</button></div><p>Use artwork you have rights to sell. Review each product placement before publishing.</p><div id="renders"></div></div>
 <div class="panel config">${movie?`<h2>15-second product reel</h2><p>Five mockups · square · silent. Keep this tab active during recording. Format depends on browser support.</p><button class="primary" onclick="recordReel(this)">Create video</button><video controls playsinline id="reel" hidden></video>`:`
 <label>Design subject<input id="subject" placeholder="Floral tiger" maxlength="65"></label><label>Audience or occasion<input id="occasion" placeholder="Birthday gift" maxlength="48"></label><label>Use terms<textarea id="terms" placeholder="Enter your license terms"></textarea></label><label>Buyer download URL · HTTPS<input id="delivery" type="url" placeholder="https://…"></label>
 <button class="outline" onclick="makeCopy()">Draft listing text</button><label>Title<input maxlength="140" id="listingTitle"></label><label>Description<textarea id="description" rows="6"></textarea></label><label>Tags · comma separated<textarea id="tags" rows="4"></textarea></label>
 <small>Keyword suggestions are based on your inputs. No search volume or ranking data.</small><div class="row"><button class="outline" onclick="saveListing()">Save project</button><button class="primary" onclick="makePack(this)">Create listing ZIP</button><button class="outline" onclick="go('movie')">Product video ↗</button></div><label><input type="checkbox" id="includeReel"> Include a 15-second product video</label><small>ZIP includes the seller copy, cover and five previews. An English PDF guide is included if you enter a buyer link. Upload the original PNG separately.</small>`}</div></div>`
}
const inputs=['subject','occasion','terms','delivery','listingTitle','description','tags']
function takeListing(){for(let n of inputs)project[n]=$('#'+n).value;let s=snapshot('listing');clearTimeout(draftTimer);draftTimer=setTimeout(()=>stash(s),500)}
function saveListing(){takeListing();stash(snapshot('listing'),true)}
async function makeCopy(){
 let subject=$('#subject').value.trim(),occ=$('#occasion').value.trim()
 if(!subject)return toast('Enter the subject first.')
 let im=await imageOf(design.src)
 let a=subject.toLowerCase().split(/\s+/),b=occ.toLowerCase()
 $('#listingTitle').value=(subject+' PNG'+(occ?' for '+occ:'')+', Digital Artwork for T-Shirts, Totes and Mugs').slice(0,140)
 $('#description').value=subject+' — digital PNG artwork. No physical item will be shipped.\n\nIncludes one PNG, '+im.width+' × '+im.height+' pixels. At 300 pixels per inch this corresponds to '+(im.width/300).toFixed(2)+' × '+(im.height/300).toFixed(2)+' inches. Check the intended print size before ordering.\n\n'+($('#delivery').value.trim()?'You receive a PDF containing a link to download the PNG.':'Download the PNG from your order.')+' Mockup photos are previews only. Open the artwork in a PNG-compatible editor.\n\n'+$('#terms').value
 $('#tags').value=[...new Set([subject.toLowerCase()+' png',b,b+' design',...a.map(w=>w+' png'),...a.map(w=>w+' shirt'),subject.toLowerCase()+' art','shirt graphic','printable design','tote bag design','mug graphic','digital download','png artwork','sublimation png','digital clipart','craft graphics','shirt transfer','printable png','digital art file','png download','printable artwork'].filter(t=>t.trim()===t&&t.length>=3&&t.length<=20&&!t.includes(',')))].slice(0,13).join(', ');takeListing()
}
async function previews(size){
 let arr=[],f=design
 for(let i of [0,1,2,3,4]){let c=document.createElement('canvas');c.width=c.height=size;await draw(c,i,f,1,0,0);arr.push(c)}
 return arr}
function buyerPDF(link){
 let escape=s=>s.replace(/[^ -~]/g,'').replace(/[()\\]/g,'\\$&'),brand=escape(localStorage.shop||'Your digital order')
 const content='0.96 0.97 1 rg 0 0 612 792 re f 0.05 0.11 0.2 rg BT /F 19 Tf 55 690 Td ('+brand+') Tj /F 31 Tf 0 -98 Td (Thank you for your order.) Tj /F 14 Tf 0 -56 Td (Use the button below to open your PNG download.) Tj ET 0.09 0.22 0.9 rg 55 410 500 64 re f 1 g BT /F 19 Tf 164 436 Td (DOWNLOAD YOUR FILES) Tj ET 0.1 g BT /F 13 Tf 55 338 Td (Save the original file before editing or printing.) Tj 0 -32 Td (For help, contact the shop through your order.) Tj ET'
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F 4 0 R >> >> /Contents 5 0 R /Annots [6 0 R] >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>','<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream','<< /Type /Annot /Subtype /Link /Rect [55 410 555 474] /Border [0 0 0] /A << /S /URI /URI ('+escape(link)+') >> >>']
 let pdf='%PDF-1.4\n',xref='xref\n0 7\n0000000000 65535 f \n';objs.forEach((o,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});return fflate.strToU8(pdf+xref+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF')}
async function makePack(b){b.disabled=true;try{
 takeListing()
 let tags=project.tags.split(',').map(t=>t.trim().toLowerCase());if(!project.listingTitle.trim()||!project.description.trim()||tags.length!==13||new Set(tags).size!==13||tags.some(t=>!t||t.length>20))throw Error('Add a title, description and 13 unique tags of 1–20 characters.')
 if(design.blob&&design.blob.type!=='image/png')throw Error('Use PNG artwork for this digital PNG listing.')
 let out={'Seller-copy.txt':fflate.strToU8([project.listingTitle,project.description,project.tags].join('\n\n'))}
 if(project.delivery.trim()){let u=new URL(project.delivery);if(u.protocol!=='https:'||u.username||u.password)throw Error('Use a public HTTPS link.');out['Buyer-guide.pdf']=buyerPDF(u.href)}
 let arr=await previews(1600),cover=document.createElement('canvas');cover.width=cover.height=1600;let g=cover.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1600,1600);$('#renders').replaceChildren()
 for(let [i,c] of arr.entries()){if(i<4)g.drawImage(c,10+i%2*795,10+Math.floor(i/2)*795,785,785);out['Mockup-'+(i+1)+'.jpg']=new Uint8Array(await(await encode(c,'jpeg')).arrayBuffer());$('#renders').append(c)}
 g.fillStyle='#10172b';g.fillRect(445,735,710,130);g.fillStyle='white';g.font='bold 55px DM';g.textAlign='center';g.fillText('DIGITAL PNG',800,818)
 out['Cover.jpg']=new Uint8Array(await(await encode(cover,'jpeg')).arrayBuffer())
 if($('#includeReel')?.checked){const video=await recordReel(b,true);if(!video)throw Error('Could not record video. Uncheck the video option to export images only.');out[video.name]=new Uint8Array(await video.blob.arrayBuffer())}
 zip(out)
 }catch(e){toast(e.message)}finally{b.disabled=false}}
async function recordReel(b,pack=false){const label=b.textContent;b.disabled=true;try{
 let mime=['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!mime)throw Error('Recording unsupported in this browser.')
 let arr=await previews(1200),c=document.createElement('canvas');c.width=c.height=1080;let g=c.getContext('2d');$('#renders').replaceChildren(c)
 const stream=c.captureStream(30),rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5500000}),parts=[]
 rec.ondataavailable=e=>parts.push(e.data)
 let done=new Promise((ok,no)=>{rec.onstop=ok;rec.onerror=()=>no(Error('Recording stopped.'))})
 g.drawImage(arr[0],0,0,1080,1080);rec.start();let t=performance.now()
 await new Promise(ok=>{function step(){let dt=(performance.now()-t)/1000;if(dt>=15)return ok()
 let i=Math.floor(dt/3),d=(dt%3)/3,n=1080+64*d;g.drawImage(arr[i],540-n/2,540-n/2,n,n);if(d>.91){g.globalAlpha=(d-.91)/.09;g.drawImage(arr[(i+1)%5],0,0,1080,1080);g.globalAlpha=1}
 b.textContent='Recording · '+Math.ceil(15-dt)+' s';requestAnimationFrame(step)}step()})
 rec.stop();await done;stream.getTracks().forEach(t=>t.stop());let blob=new Blob(parts,{type:mime});if(!blob.size)throw Error('No video captured.')
 if($('#reel')){$('#reel').hidden=false;$('#reel').src=URL.createObjectURL(blob)}let name='Product.'+(mime.includes('mp4')?'mp4':'webm');if(pack)return {blob,name};saveBlob(blob,name)
 }catch(e){toast(e.message)}finally{b.disabled=false;b.textContent=label}}
if(Object.hasOwn(nav,location.hash.slice(1)))go(location.hash.slice(1));else render()
