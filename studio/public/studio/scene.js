const Scene=(()=>{
const root=document.createElement('section')
root.className='sceneStudio'
const el=s=>root.querySelector(s)
const labels='Royal crown|Black sunglasses|Satin bow|Red cap|Tiara|Heart sunglasses|Bucket hat|Flower crown|Cowboy hat|Round sunglasses|Mustache|Headphones|Santa hat|Top hat|Butterfly wings|Gold chain'.split('|')
const props=[...labels.map(n=>['Realistic',n]),...stickerSet]
const credit='Graphic stickers 17–100 use Twemoji by Twitter and contributors (converted to PNG). CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ • https://github.com/jdecked/twemoji'
const themes=['Sky','Apricot','Lagoon','Orchid','Butter','Pearl','Rose','Moss','Midnight','Ocean','Berry','Clay','Cloud','Lemon','Dusk']
const colors=['b2dcff f5f6ff','ffb68b fff0cd','46ccc7 d2fff1','ba98ff ffe8fb','ffce50 fff8c7','ded6cc fffdf3','ff92a7 ffe8ea','8baf85 e5efc8','161e42 6354a7','1164da 50d2f9','ae2562 ff937b','ce825b f5cfaa','c5cedc f7faff','c6ef4e fffbc6','8c89cc ffb494']
const photos='Palm sunset|Sea foam|Cliffs|Blossoms|Blue sky|Forest|Mountain mist|Dunes|Lavender|Waterfall|Marble|Light oak|Linen|Satin|Concrete|Cafe|Sun room|White brick|Sidewalk|City lights|Podium|Sun shadow|Mint studio|Arches|Pool'.split('|')
const backs=photos.map(n=>['Photos',n])
for(const group of ['Gradients','Gingham','Dots','Waves','Studio'])for(const t of themes)backs.push([group,t+' '+group.toLowerCase()])
const cache=new Map()
function load(src){if(!cache.has(src))cache.set(src,imageOf(src));return cache.get(src)}
function surface(n){let c=document.createElement('canvas');c.width=c.height=n;return c}
async function sprite(i,b=false){
 if(!b&&i>=16)return load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(props[i][2]))
 const sheet=await load(b?'backdrops.webp':'accessories.webp'),cols=b?5:4,w=sheet.width/cols,p=b?3:1
 const c=surface(Math.floor(w-2*p));c.getContext('2d').drawImage(sheet,i%cols*w+p,Math.floor(i/cols)*w+p,w-2*p,w-2*p,0,0,c.width,c.height)
 if(!b){
 const ctx=c.getContext('2d'),pixels=ctx.getImageData(0,0,c.width,c.height)
 for(let k=3;k<pixels.data.length;k+=4){
 const a=pixels.data[k];pixels.data[k]=a<16?0:a>230?255:a
 }
 ctx.putImageData(pixels,0,0)
 }
 return c
}
async function background(i,n){
 if(i<25)return sprite(i,true)
 const c=surface(n),g=c.getContext('2d'),k=(i-25)%15,kind=backs[i][0],[a,b]=colors[k].split(' ').map(x=>'#'+x)
 g.scale(n/1000,n/1000)
 let grad=g.createLinearGradient(0,0,650,1000);grad.addColorStop(0,b);grad.addColorStop(1,a)
 g.fillStyle=grad;g.fillRect(0,0,1000,1000)
 if(kind==='Gradients'){let glow=g.createRadialGradient(210,720,1,210,720,750);glow.addColorStop(0,'#'+colors[(k+3)%15].split(' ')[0]);glow.addColorStop(1,a+'00');g.fillStyle=glow;g.fillRect(0,0,1000,1000)}
 if(kind==='Gingham'){g.fillStyle=a+'80';for(let j=0;j<1000;j+=125){g.fillRect(0,j,1000,62.5);g.fillRect(j,0,62.5,1000)}}
 if(kind==='Dots'){g.fillStyle='#ffffffaa';for(let j=0;j<14;j++)for(let l=0;l<14;l++){g.beginPath();g.arc(j*80+40*(l%2),l*80,12,0,7);g.fill()}}
 if(kind==='Waves'){g.strokeStyle=b+'c0';g.lineWidth=36;for(let j=-1;j<14;j++){g.beginPath();for(let l=0;l<=1000;l+=4)g.lineTo(l,j*85+Math.cos(l/88+j*.46)*43);g.stroke()}}
 if(kind==='Studio'){g.fillStyle=b+'88';g.fillRect(0,700,1000,300);g.fillStyle='#10152222';g.beginPath();g.ellipse(500,800,320,42,0,0,7);g.fill();g.fillStyle=a;g.fillRect(210,695,580,92);for(let h of [787,695]){g.fillStyle=h===695?b:a;g.beginPath();g.ellipse(500,h,290,47,0,0,7);g.fill()}}
 return c
}
root.innerHTML=`<div class="scBar"><label class="scUpload">＋ Add photos<input hidden type="file" multiple accept="image/png,image/webp,image/jpeg"></label><button id="undoL" aria-label="Undo">↶</button><button id="redoL" aria-label="Redo">↷</button><button id="exportL">Save PNG ↓</button></div>
<div class="scBody"><div class="scLib"><div class="switcher"><button id="props">Accessories · 100</button><button id="backs">Backgrounds · 100</button></div>
<div class="finder"><input id="scSearch" type="search" placeholder="Search accessories" aria-label="Search library"><select id="group" aria-label="Category"></select></div>
<div id="tiles"></div><div class="scBottom"><button id="clearBg">Transparent</button><button id="packL">100 PNGs ↓</button></div>
<small>Stickers 17–100 adapted from <a target="_blank" rel="noopener" href="https://github.com/jdecked/twemoji">Twemoji</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></small></div>
<div class="scWork"><div class="pad"><button id="firstPhoto">＋ Add a photo or choose an accessory</button><canvas tabindex="0" aria-label="Composition. Drag artwork or use arrow keys to position it."></canvas></div><div class="scFoot"><select id="ratio" aria-label="Canvas size"><option value="1600,1600">Square · 1600 × 1600</option><option value="1600,2000">Portrait · 1600 × 2000</option><option value="2000,1500">Landscape · 2000 × 1500</option><option value="1080,1920">Story · 1080 × 1920</option></select><button id="batchL">To batch ↗</button></div><small>Drag a layer to position it. Use transparent artwork to reveal the background. Autosaved on this device. Save a named copy to keep a version.</small></div>
<div class="scPanel"><h3>Layers</h3><div id="layers"></div><div id="settings"><div class="scActions"><button id="front" title="Move forward" aria-label="Move forward">↑</button><button id="back" title="Move backward" aria-label="Move backward">↓</button><button id="copyL">Copy</button><button id="removeL">Delete</button></div>
`+[['Scale','w',3,200],['Rotation','r',-180,180],['Opacity','o',0,100],['Shadow','shadow',0,70],['Light','light',20,180]].map(([label,k,min,max])=>`<label>${label}<output></output><input type="range" min="${min}" max="${max}" data-k="${k}"></label>`).join('')+`<button id="centerL">Center</button> <button id="flip">Flip</button><button id="oneL">Source PNG ↓</button></div><p id="statusL" role="status"></p></div></div>`
const canvas=el('canvas'),ctx=canvas.getContext('2d'),status=el('#statusL')
let state={list:[],selected:-1,bg:null,ratio:'1600,1600'},undo=[],redo=[],isBg=false,drag=null,shown=false,request=0
const layer=()=>state.list[state.selected],snap=()=>({...state,list:state.list.map(l=>({...l}))})
function remember(){undo.push(snap());if(undo.length>25)undo.shift();redo=[]}
function travel(a,b){if(!a.length)return;b.push(snap());state=a.pop();refresh()}
function draw(){clearTimeout(tick);if(state.list.length||state.bg)tick=setTimeout(()=>saveScene(),650);
 const W=canvas.width,H=canvas.height
 ctx.clearRect(0,0,W,H)
 if(state.bg){const d=Math.max(W,H);ctx.drawImage(state.bg,(W-d)/2,(H-d)/2,d,d)}
 for(let l of state.list){
 const w=W*l.w/100,h=w*l.img.height/l.img.width
 ctx.save();ctx.translate(l.x*W,l.y*H);ctx.rotate(l.r*Math.PI/180);ctx.scale(l.flip?-1:1,1);ctx.globalAlpha=l.o/100;if(l.light!==100)ctx.filter='brightness('+(l.light||100)+'%)';if(l.shadow){ctx.shadowColor='#11162b88';ctx.shadowBlur=l.shadow;ctx.shadowOffsetY=l.shadow*.5}ctx.drawImage(l.img,-w/2,-h/2,w,h);ctx.restore()
 }
}
el('#firstPhoto').onclick=()=>el('input[type=file]').click()
function controls(){
 el('#firstPhoto').hidden=!!(state.list.length||state.bg)

 const l=layer();el('#settings').hidden=!l
 el('#fixL').textContent=l?.locked?'Unlock':'Lock'
 if(l)for(const input of root.querySelectorAll('[data-k]')){const k=input.dataset.k;input.disabled=!!l.locked;input.value=l[k];input.previousElementSibling.value=l[k]+(k==='r'?'°':'%')}
 el('#undoL').disabled=!undo.length;el('#redoL').disabled=!redo.length
 el('#front').disabled=state.selected===state.list.length-1;el('#back').disabled=state.selected<1
}
function refresh(){
 const [w,h]=state.ratio.split(',').map(Number)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 el('#ratio').value=state.ratio
 const container=el('#layers');container.replaceChildren()
 state.list.forEach((l,i)=>{const b=document.createElement('button');b.textContent=(l.locked?'🔒 ':'')+(l.group?l.group+' · ':'')+l.name;b.classList.toggle('on',i===state.selected);b.onclick=()=>{state.selected=i;refresh()};container.prepend(b)})
 if(!state.list.length)container.textContent='Add photos or accessories to get started.'
 controls();draw()
}
function place(img,name,w){remember();state.list.push({img,name,x:.5,y:.5,w:w||Math.round(Math.min(90,90*canvas.height/canvas.width*img.width/img.height)),o:100,shadow:0,light:100,r:0,flip:false});state.selected=state.list.length-1;refresh()}
async function add(src,name){place(await imageOf(src),name)}
function change(fn){if(layer()?.locked)return toast('Unlock the layer first.');remember();fn(layer());refresh()}
function order(d){change(()=>{let i=state.selected;state.list.splice(i+d,0,state.list.splice(i,1)[0]);state.selected+=d})}
el('#front').onclick=()=>order(1);el('#back').onclick=()=>order(-1)
el('#centerL').onclick=()=>change(l=>l.x=l.y=.5)
el('#flip').onclick=()=>change(l=>l.flip=!l.flip)
el('#removeL').onclick=()=>change(()=>{state.list.splice(state.selected,1);state.selected=Math.min(state.selected,state.list.length-1)})
el('#copyL').onclick=()=>change(l=>{state.list.push({...l,x:Math.min(.93,l.x+.05),y:Math.min(.93,l.y+.05)});state.selected=state.list.length-1})
el('#undoL').onclick=()=>travel(undo,redo);el('#redoL').onclick=()=>travel(redo,undo)
el('#ratio').onchange=e=>change(()=>state.ratio=e.target.value)
el('#clearBg').onclick=()=>change(()=>state.bg=null)
for(const input of root.querySelectorAll('[data-k]')){
 input.onpointerdown=remember
 input.onkeydown=()=>remember()
 input.oninput=()=>{layer()[input.dataset.k]=+input.value;controls();draw()}
}
function point(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]}
const pixel=surface(1).getContext('2d',{willReadFrequently:true})
canvas.onpointerdown=e=>{
 const [x,y]=point(e)
 for(let i=state.list.length-1;i>=0;i--){
 let l=state.list[i],a=l.r*Math.PI/180,dx=(x-l.x)*canvas.width,dy=(y-l.y)*canvas.height,w=l.w*canvas.width/100,u=.5+(dx*Math.cos(a)+dy*Math.sin(a))/w*(l.flip?-1:1),v=.5+(dy*Math.cos(a)-dx*Math.sin(a))/w*l.img.width/l.img.height
 if(u<0||v<0||u>=1||v>=1)continue
 pixel.clearRect(0,0,1,1);pixel.drawImage(l.img,u*l.img.width,v*l.img.height,1,1,0,0,1,1)
 if(pixel.getImageData(0,0,1,1).data[3]<12)continue
 state.selected=i;if(l.locked){refresh();break}remember();drag=[l.x-x,l.y-y];canvas.setPointerCapture(e.pointerId);refresh();break
 }}
const clamp=v=>Math.min(1,Math.max(0,v))
canvas.onpointermove=e=>{if(!drag)return;const [x,y]=point(e);moveTo(clamp(x+drag[0]),clamp(y+drag[1]));draw()}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{if(!layer()||!e.key.startsWith('Arrow'))return;e.preventDefault();let d=e.shiftKey?.025:.003;change(l=>{l.x=clamp(l.x+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')));l.y=clamp(l.y+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')))})}
el('input[type=file]').onchange=async e=>{
 for(const file of [...e.target.files]){const url=URL.createObjectURL(file)
 try{if(file.size>25*1024*1024||!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error();await add(url,file.name)}
 catch{status.textContent='Use a PNG, JPG or WebP under 25 MB.'}finally{URL.revokeObjectURL(url)}}
 e.target.value=''
}
async function tiles(){
 const id=++request,b=isBg,source=b?backs:props,term=el('#scSearch').value.toLowerCase(),group=el('#group').value,list=el('#tiles')
 list.replaceChildren();list.scrollTop=0
 for(let i=0;i<100;i++){
 const [g,n]=source[i];if((group&&group!==g)||!n.toLowerCase().includes(term))continue
 const button=document.createElement('button');button.title=n;button.setAttribute('aria-label',n)
 const thumb=surface(132);button.append(thumb);list.append(button)
 button.onclick=async()=>{try{if(b){let bg=await background(i,1800);change(()=>state.bg=bg)}else place(await sprite(i),n,38)}catch{status.textContent='Could not load this asset.'}}
 const img=b?await background(i,132):await sprite(i)
 if(id!==request)return
 thumb.getContext('2d').drawImage(img,0,0,132,132)
 }
 if(!list.children.length)list.textContent='No matches.'
}
function switchTab(b){
 isBg=b;el('#props').classList.toggle('on',!b);el('#backs').classList.toggle('on',b)
 el('#scSearch').value='';el('#scSearch').placeholder=b?'Search backgrounds':'Search accessories'
 el('#group').replaceChildren(new Option('All',''),...[...new Set((b?backs:props).map(x=>x[0]))].map(n=>new Option(n,n)))
 tiles()
}
el('#props').onclick=()=>switchTab(false);el('#backs').onclick=()=>switchTab(true)
el('#scSearch').oninput=el('#group').onchange=tiles
el('#exportL').onclick=async()=>saveBlob(await encode(canvas),'Timasla-scene.png')
el('#batchL').onclick=async()=>parent.postMessage({art:new File([await encode(canvas)],'Timasla-scene.png',{type:'image/png'})},location.origin)
async function png(img){const c=surface(1024);const r=1024/Math.max(img.width,img.height);c.getContext('2d').drawImage(img,(1024-img.width*r)/2,(1024-img.height*r)/2,img.width*r,img.height*r);return encode(c)}
el('#oneL').onclick=async()=>{let l=layer();saveBlob(await png(l.img),l.name+'-source.png')}
el('#packL').onclick=async e=>{
 const b=e.currentTarget;b.disabled=true
 try{let out={'Credits.txt':fflate.strToU8(credit)}
 for(let i=0;i<100;i++){b.textContent=(i+1)+'/100';out[(i+1)+'-'+props[i][1]+'.png']=new Uint8Array(await(await png(await sprite(i))).arrayBuffer())}
 zip(out)}catch{status.textContent='Download failed. Please retry.'}finally{b.disabled=false;b.textContent='100 PNGs ↓'}
}
function mount(app){app.replaceChildren(root);if(!shown){shown=true;switchTab(false);refresh()}}
let tick,revision=0
const packed=new WeakMap()
function picture(im){
 if(!im)return null
 if(!packed.has(im)){const c=surface(im.width);c.height=im.height;c.getContext('2d').drawImage(im,0,0);packed.set(im,encode(c))}
 return packed.get(im)
}
async function saveScene(manual=false){
 const marker=++revision,copy=snap()
 try{copy.bg=await picture(copy.bg);copy.list=await Promise.all(copy.list.map(async l=>({...l,img:await picture(l.img)})))
 if(manual||marker===revision)await stash({kind:'scene',scene:copy},manual)
 }catch(e){toast('Could not save this composition. Download a PNG copy.')}}
async function restore(data){
 clearTimeout(tick);revision++
 const decode=async b=>{if(!b)return null;const u=URL.createObjectURL(b);try{return await imageOf(u)}finally{URL.revokeObjectURL(u)}}
 const next=data||{list:[],selected:-1,bg:null,ratio:'1600,1600'}
 next.bg=await decode(next.bg)
 for(let l of next.list)l.img=await decode(l.img)
 state=next;undo=[];redo=[];refresh()
}
el('.scBar').insertAdjacentHTML('beforeend','<button id="typeL">+ Text</button><button id="logoL">Brand logo</button><button id="projectL">Save project</button>')
el('#projectL').onclick=()=>saveScene(true)
el('#logoL').onclick=()=>{if(!localStorage.brandLogo)return toast('Upload a logo in Brand kit first.');add(localStorage.brandLogo,'Brand logo')}
el('#typeL').onclick=()=>{
 modal(`<h2>Add text</h2><div class="panel"><label>Text<input id="letters" maxlength="55" value="Your text"></label><label>Font<select id="face"><option>DM</option><option>Georgia</option><option>Impact</option><option>monospace</option><option>cursive</option></select></label><label>Color<input type="color" id="fillText"></label><label>Outline<input type="color" id="edgeColor" value="#ffffff"></label><label>Stroke<input type="range" min="0" max="16" value="0" id="edge"></label><label>Curve<select id="bend"><option value="0">Straight</option><option value="1">Arch</option><option value="2">Circle</option></select></label><button id="putType" class="primary">Add layer</button></div>`)
 $('#fillText').value=localStorage.brandColor||'#1426ff';$('#face').value=localStorage.brandFont||'DM'
 $('#putType').onclick=()=>{
 let t=$('#letters').value.trim();if(!t)return
 let c=surface(1800),mode=+$('#bend').value;c.height=mode===2?1800:mode?1060:400
 let g=c.getContext('2d');g.font='bold 240px '+$('#face').value;g.fillStyle=$('#fillText').value;g.strokeStyle=$('#edgeColor').value;g.lineWidth=+$('#edge').value||1;g.textBaseline='middle';g.textAlign='center'
 function write(s){if(+$('#edge').value)g.strokeText(s,0,0,1690);g.fillText(s,0,0,1690)}
 if(!mode){g.translate(900,200);write(t)}else{
 let letters=Array.from(t),inc=Math.PI*(mode===2?2:.89)/letters.length
 g.translate(900,900);let size=Math.min(235,670*inc);g.font='bold '+size+'px '+$('#face').value
 letters.forEach((ch,i)=>{g.save();g.rotate((i-(letters.length-1)/2)*inc);g.translate(0,-705);write(ch);g.restore()})}
 dlg.close();place(c,t,66)}
}
el('#settings').insertAdjacentHTML('beforeend','<button id="fixL">Lock</button> <button id="groupL">Link layers</button>')
el('#fixL').onclick=()=>{remember();layer().locked=!layer().locked;refresh()}
el('#groupL').onclick=()=>{const n=prompt('Group name for linked movement. Leave blank to unlink.',layer().group||'');if(n!==null)change(l=>l.group=n.trim())}
function moveTo(x,y){
 let a=layer();if(!a||a.locked)return
 if(Math.abs(x-.5)<.012)x=.5;if(Math.abs(y-.5)<.012)y=.5
 for(let b of state.list)if(a!==b&&a.group&&a.group===b.group&&!b.locked){b.x=clamp(b.x+x-a.x);b.y=clamp(b.y+y-a.y)}
 a.x=x;a.y=y
}
return {mount,add,restore,saveScene}

})()
