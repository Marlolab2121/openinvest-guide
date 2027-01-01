import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const manifest=JSON.parse(await fs.readFile('public/manifest.webmanifest','utf8'));
assert.equal(manifest.id,'/');assert.equal(manifest.start_url,'/');assert.equal(manifest.scope,'/');
const expected=manifest.icons.map(icon=>icon.src);
assert.equal(expected.length,3);
assert.equal(manifest.icons.filter(icon=>icon.purpose==='maskable').length,1);
for(const icon of manifest.icons){
  const [base,query]=icon.src.split('?');
  assert.equal(query,'v=9');
  const buf=await fs.readFile('public'+base);
  assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const [w,h]=icon.sizes.split('x').map(Number);
  assert.equal(buf.readUInt32BE(16),w);assert.equal(buf.readUInt32BE(20),h);
  assert.equal(buf[25],2,'Opaque truecolor PNG');
}
const cachesList=['openinvest-v8','openinvest-v9','unrelated-cache'];
const listeners={},deleted=[],cached=[];
const context={self:{addEventListener:(name,cb)=>listeners[name]=cb,skipWaiting(){},clients:{claim(){}}},caches:{open:async(name)=>{assert.equal(name,'openinvest-v9');return {addAll:async(urls)=>cached.push(...urls)}},keys:async()=>cachesList,delete:async(name)=>{deleted.push(name);return true}},URL,location:{origin:'https://openinvest.test'}};
vm.runInNewContext(await fs.readFile('public/sw.js','utf8'),context);
for (const name of ['install','activate']){let p;listeners[name]({waitUntil:value=>p=value});await p;}
assert.deepEqual(cached.filter(x=>x.startsWith('/icon')),expected);
assert.deepEqual(deleted,['openinvest-v8']);
for (const file of ['app/page.tsx','app/layout.tsx']){
  const content=await fs.readFile(file,'utf8');
  assert.match(content,/icon-192\.png\?v=9/);
  assert.doesNotMatch(content,/icon-192\.png\?v=8/);
}
console.log('PASS — 3 launcher icon files, matching dimensions/version, PWA ID unchanged, cache migration scoped to OpenInvest');
