import assert from 'node:assert/strict'
import {timingSafeEqual} from 'node:crypto'
import app from './worker.js'
crypto.subtle.timingSafeEqual=timingSafeEqual
const owner='owner@example.org',viewer='viewer@example.org',secret=crypto.randomUUID()
const env={STUDIO_OWNER:owner,STUDIO_USERS:JSON.stringify({[owner]:secret,[viewer]:crypto.randomUUID()}),BUCKET:{get:async()=>null},ASSETS:{fetch:async r=>new Response(new URL(r.url).pathname)}}
const call=(path,login=false,extra={})=>app.fetch(new Request('https://timasla.com'+path,{headers:{...extra,...login?{authorization:'Basic '+btoa(owner+':'+secret)}:{}}}),env)
assert.equal((await call('/')).status,404)
assert.equal((await call('/studio')).status,308)
assert.equal((await call('/studio/api/state',false,{'oai-authenticated-user-email':owner})).status,401)
assert.equal((await call('/studio/',true)).status,200)
assert.equal((await (await call('/studio/api/state',true)).json()).role,'owner')
console.log('Studio routing, authentication and owner checks passed')
