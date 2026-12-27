const palette={ivory:'#F3EBDD',sage:'#97A68F',pepper:'#484849',rose:'#D7A09E',navy:'#27374F'}
const shapes={tee:'M7 87 L69 31 Q83 22 124 7 Q155 22 184 7 Q221 16 241 31 L302 86 L259 136 L246 128 L249 300 L56 299 L60 144 L64 125 L50 136Z',hoodie:'M105 72 Q88 65 93 51 Q106 4 154 2 Q204 4 214 53 Q217 64 201 72 Q239 82 255 111 Q298 183 289 246 Q287 264 276 282 L263 302 L235 295 L232 305 Q153 298 71 305 L68 294 L39 301 L31 282 Q16 258 14 217 Q13 156 57 104 Q73 82 105 72Z'}
function surface(n){return new OffscreenCanvas(n,n)}
function pixels(im,n){let c=surface(n),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,n,n);return g}
function rgb(hex){return hex.slice(1).match(/../g).map(h=>parseInt(h,16))}
function lum(c){return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function inspect(im){let data=pixels(im,180).getImageData(0,0,180,180).data,semi=0,solid=0,avg=0,empty=0
for(let i=0;i<data.length;i+=4){if(data[i+3]<8)empty++;else if(data[i+3]<242)semi++;else{solid++;avg+=lum(data.subarray(i,i+3))}}
return {halo:semi>Math.max(120,solid*.085),opaque:empty<30,light:avg/Math.max(1,solid),empty:!solid&&!semi}}
function plan(v){let p=v.placement,hood=v.blank==='hoodie',width=(hood?.365:.43)*p.size/100,aspect=p.aspect,w=width*Math.min(1,aspect),h=width*Math.min(1,1/aspect),cx=.5+p.x/100,cy=(hood?.477:.41)+p.y/100,r=p.rot*Math.PI/180
let aw=Math.abs(Math.cos(r))*w+Math.abs(Math.sin(r))*h,ah=Math.abs(Math.cos(r))*h+Math.abs(Math.sin(r))*w
let zone=hood?[.254,.321,.492,.31]:[.238,.188,.524,.48],crop=v.angle==='tight'?.68:v.angle==='clean'?.84:1,top=v.angle==='tight'?.085:v.angle==='clean'?.06:0
return {w,h,cx,cy,r,zone,crop,top,unsafe:cx-aw/2<zone[0]||cy-ah/2<zone[1]||cx+aw/2>zone[0]+zone[2]||cy+ah/2>zone[1]+zone[3]}}
const cached=new Map
function fabric(bg,v,n){let key=[n,v.blank,v.color].join('/');if(cached.has(key))return cached.get(key)
let g=pixels(bg,n),d=g.getImageData(0,0,n,n),a=d.data,base=rgb(v.hex),hood=v.blank==='hoodie',m=surface(n).getContext('2d');m.scale(n/310,n/310);m.filter="blur("+Math.max(1,n/410)+"px)";m.fill(new Path2D(shapes[v.blank]));let mask=m.getImageData(0,0,n,n).data,map=new Float32Array(n*n)
for(let j=0;j<n*n;j++){let i=j*4,L=lum(a.subarray(i,i+3)),t=mask[i+3]/255;map[j]=L/(hood?226:221)
for(let k=0;k<3;k++)a[i+k]=a[i+k]*(1-t)+t*(base[k]*map[j]+(L-220)*.13)}
g.putImageData(d,0,0);let result={canvas:g.canvas,map};if(cached.size>=2)cached.delete(cached.keys().next().value);cached.set(key,result);return result}
function compose(bg,im,v,n,guides=false){
let {canvas,map}=fabric(bg,v,n),{w,h,r,cx,cy,zone,crop,top}=plan(v),c=surface(n),ctx=c.getContext('2d'),ink=surface(n),g=ink.getContext('2d',{willReadFrequently:true})
g.translate(cx*n,cy*n);g.rotate(r);g.drawImage(im,-w*n/2,-h*n/2,w*n,h*n)
let data=g.getImageData(0,0,n,n),a=data.data,out=g.createImageData(n,n),b=out.data,step=Math.max(1,n>>7)
for(let y=step;y<n-step;y++)for(let x=step;x<n-step;x++){let j=x+y*n,i=j*4,l=map[j],dx=Math.round(n*.045*(map[j+step]-map[j-step])),dy=Math.round(n*.055*(map[j+step*n]-map[j-step*n])),k=4*(j+dx+dy*n);if(!a[k+3])continue
for(let z=0;z<3;z++)b[i+z]=(v.ink==='white'?250:v.ink==='black'?22:a[k+z])*(.23+.77*l)
b[i+3]=a[k+3]*.985}
g.setTransform(1,0,0,1,0,0);g.putImageData(out,0,0)
ctx.scale(1/crop,1/crop);ctx.translate(-n*(1-crop)/2,-top*n);ctx.drawImage(canvas,0,0);ctx.drawImage(ink,0,0)
if(guides){ctx.lineWidth=1.6;ctx.strokeStyle=plan(v).unsafe?'#dc372b':'#274ced';ctx.setLineDash([7,5]);ctx.strokeRect(...zone.map(i=>i*n))}
return c}
if(typeof document==='undefined'){
importScripts('assets/zip.js')
const csv=t=>'"'+String(t??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"'
onmessage=async({data:d})=>{try{if(d.job==='zip'){let pack={},rows=[['filename','sku','blank','color','sRGB','angle','qa_status','width','height','ratio','effective_dpi','auto_checks','qa_notes','reviewer','reviewed_at','ink','placement']],total=0
for(let v of d.items){if(v.status!=='approved')throw Error('Approved assets only');let r=await fetch('/studio/api/result/'+v.id);if(!r.ok)throw Error('Download denied');let name=[v.sku,v.blank,v.color,v.angle,v.status].join('_')+'.webp'
if(pack[name])throw Error('Duplicate filenames. Export each batch separately.');let bytes=new Uint8Array(await r.arrayBuffer());total+=bytes.length;if(total>180000000)throw Error('Pack too large. Export a smaller batch.');pack[name]=bytes;rows.push([name,v.sku,v.blank,v.color,v.hex,v.angle,v.status,v.width,v.height,v.ratio,v.dpi,v.flags.join(' | '),v.notes,v.reviewer,v.reviewed,v.ink,JSON.stringify(v.placement)])}
pack['manifest.csv']=fflate.strToU8(rows.map(row=>row.map(csv).join(',')).join('\r\n'));postMessage({zip:fflate.zipSync(pack,{level:0})})}
else{let bg=await createImageBitmap(d.bg),im=await createImageBitmap(d.src),c=compose(bg,im,d.v,2048);let blob=await c.convertToBlob({type:'image/webp',quality:.94});if(blob.type!=='image/webp')throw Error('WebP encoding unavailable');postMessage({blob});bg.close();im.close()}}catch(e){postMessage({error:e.message})}}}
