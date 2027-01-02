import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const manifest=JSON.parse(await fs.readFile('public/manifest.webmanifest','utf8'));
assert.equal(manifest.id,'/');assert.equal(manifest.start_url,'/');assert.equal(manifest.scope,'/');assert.equal(manifest.display,'standalone');
const expected=manifest.icons.map(icon=>icon.src), version=expected[0].split('?v=')[1];
assert.ok(version);
assert.equal(expected.length,3);assert.equal(manifest.icons.filter(icon=>icon.purpose==='maskable').length,1);
for(const icon of manifest.icons){
  const [base,query]=icon.src.split('?');
  assert.equal(query,'v='+version);
  const buf=await fs.readFile('public'+base);
  assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const [w,h]=icon.sizes.split('x').map(Number);
  assert.equal(buf.readUInt32BE(16),w);assert.equal(buf.readUInt32BE(20),h);
  assert.equal(buf[25],2,'Opaque truecolor PNG');
}
for (const path of ['apple-touch-icon.png','apple-touch-icon-precomposed.png']){
  assert.deepEqual(await fs.readFile('public/'+path),await fs.readFile('public/icon-192.png'));
}
const origin='https://openinvest.test', cacheName='openinvest-v'+version;
const saved=new Map(), listeners={},deleted=[],calls=[];
let mode='online', cacheBroken=false, claim=0, skip=0;
const cache={
  async put(req,r){saved.set(typeof req==='string'?new URL(req,origin).href:req.url,r.clone());},
  async match(req){return saved.get(typeof req==='string'?new URL(req,origin).href:req.url)?.clone();}
};
const cacheList=['openinvest-v6','openinvest-v9',cacheName,'unrelated-cache'];
const context={
  self:{location:{origin},addEventListener:(name,cb)=>listeners[name]=cb,skipWaiting(){skip++},clients:{claim(){claim++}}},
  caches:{open:async(name)=>{assert.equal(name,cacheName);if(cacheBroken)throw Error('Storage disabled');return cache},keys:async()=>cacheList,delete:async(name)=>{deleted.push(name);return true}},
  URL, Response, AbortController, setTimeout:(f,n)=>setTimeout(f,Math.min(n,30)), clearTimeout,
  fetch:async(req,opts)=>{const path=typeof req==='string'?req:new URL(req.url).pathname; calls.push({path,opts});
    if (mode==='offline')throw Error('offline');
    if (mode==='slow')return new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('timeout')),{once:true}));
    if (mode==='serverFail')return new Response('Error',{status:503});
    if (path===expected[1])return new Response('missing icon',{status:404});
    return new Response(path==='/'?'ROOT LIVE':path,{status:200,headers:{'Content-Type':'text/html'}});
  }
};
vm.runInNewContext(await fs.readFile('public/sw.js','utf8'),context);
async function lifecycle(name){let p;listeners[name]({waitUntil:value=>p=value});await p}
function request(path,method='GET',mode='navigate'){let response;listeners.fetch({request:{url:new URL(path,origin).href,method,mode},respondWith:promise=>response=promise});return response}
await lifecycle('install');await lifecycle('activate');
assert.equal(claim,1);assert.equal(skip,1);
assert.deepEqual(deleted,['openinvest-v6','openinvest-v9']);assert.ok(saved.has(origin+'/offline.html'));
assert.equal(saved.has(origin+expected[1]),false,'A missing icon should not prevent activation');
assert.equal(await (await request('/')).text(),'ROOT LIVE');
assert.equal(saved.has(origin+'/'),false,'Navigation HTML must not enter cache');
assert.equal(await (await request('/?tab=portfolio')).text(),'ROOT LIVE');
for(const path of ['/api/account','/api/auth','/api/community','/login','/signin-with-chatgpt','/callback','/recovery.html'])assert.equal(request(path),undefined,path);
assert.equal(request('/api/account','POST','cors'),undefined);
mode='offline';assert.equal(await (await request('/')).text(),'/offline.html');
mode='serverFail';assert.equal(await (await request('/')).text(),'/offline.html');
mode='slow';assert.equal(await (await request('/')).text(),'/offline.html');
cacheBroken=true;mode='offline';assert.match(await (await request('/')).text(),/Не удалось подключиться/);
await lifecycle('install');await lifecycle('activate');assert.equal(skip,2);assert.equal(claim,2);
for (const path of ['app/page.tsx','app/layout.tsx']){
  const content=await fs.readFile(path,'utf8');
  assert.ok(content.includes('icon-192.png?v='+version));
}
assert.match(await fs.readFile('public/recovery.html','utf8'),/startsWith\('openinvest-'\)/);
assert.doesNotMatch(await fs.readFile('public/recovery.html','utf8'),/localStorage\.clear\(/);
console.log('PASS — immutable PWA identity, all icons, cache isolation, missing icon, blocked storage, navigation, offline, timeout, 503 fallback, recovery, protected API');
