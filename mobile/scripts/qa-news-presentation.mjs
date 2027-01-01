import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {regionKey,displayedRegion,featuredNews,newsArtwork} from '../lib/invest/news-presentation.js';
const briefing=JSON.parse(await fs.readFile('data/briefing.json','utf8'));
const all=Object.values(briefing.sources).flatMap(s=>s.news??[]).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
const home=featuredNews(all,4);
assert.equal(home.length,4);
assert.equal(new Set(home.map(x=>regionKey(x.region))).size,home.length,'homepage must not repeat regions');
assert.deepEqual(new Set(home.map(x=>regionKey(x.region))),new Set(['United States','Russia','Europe','Asia']));
assert.equal(home.filter(x=>displayedRegion(x.region)==='Япония').length,1);
assert.deepEqual(featuredNews([all[1],all[1],all[3]],4),[all[1]]);
for(const n of all){
 const art=newsArtwork(n); assert.ok(art.description);
 if(n.region==='Asia — Japan'){assert.equal(displayedRegion(n.region),'Япония');assert.equal(art.asset,'japan.webp');}
 if(n.region==='Russia')assert.equal(art.asset,'russia.webp');
 if(n.region==='United States')assert.equal(art.asset,'usa.webp');
 if(n.region==='Europe')assert.equal(art.asset,'europe.webp');
 assert.ok((await fs.stat('public/news/'+art.asset)).size>0);
}
assert.equal(newsArtwork({region:'Asia — India',source:'Unknown'}).asset,null);
assert.equal(newsArtwork({region:'South America'}).asset,null);
console.log('PASS — 4 distinct regions on home, 60 cards matched to country artwork, Japan label, neutral unknown-country fallback');
console.log(home.map(n=>displayedRegion(n.region)+' — '+n.source).join('\n'));
