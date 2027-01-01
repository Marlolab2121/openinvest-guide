import {newPortfolio,validateSnapshot,trade,valuation,digest} from "./core.js";
const $=id=>document.getElementById(id);
const fmt=n=>n===null?"Unavailable":new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(n);
const pct=n=>n===null?"Unavailable":(n>=0?"+":"")+n.toFixed(2)+"%";
const demo=validateSnapshot(await fetch("./data/demo.json").then(r=>r.json()));
let snapshot=demo, portfolio=newPortfolio(), category="all";
try { const stored=JSON.parse(localStorage.getItem("oig-v1")); if(stored){if(stored.snapshot) snapshot=validateSnapshot(stored.snapshot); if(stored.portfolio) portfolio=stored.portfolio;} } catch {portfolio=newPortfolio(); snapshot=demo;}
const save=()=>{try{localStorage.setItem("oig-v1",JSON.stringify({snapshot,portfolio}));}catch{}};
const labels={all:"All",stock:"Stocks",bond:"Bonds",crypto:"Crypto",fx:"FX",commodity:"Commodities",index:"Indices"};
function element(tag,value,cls){const node=document.createElement(tag);if(value!==undefined) node.textContent=value;if(cls)node.className=cls;return node;}
function replace(id,...nodes){$(id).replaceChildren(...nodes);}
function cell(row,value,cls){const c=element("td",value,cls);row.append(c);return c;}
function current(){return snapshot.assets.find(a=>a.symbol===$("instrument").value);}
function estimate(){const a=current();$("estimate").textContent=fmt((a?.price??0)*Math.max(0,Number($("quantity").value)||0));}
function renderMarket(){
  const q=$("search").value.trim().toLowerCase();
  replace("filters",...Object.entries(labels).map(([key,label])=>{const b=element("button",label,key===category?"active":"");b.type="button";b.setAttribute("aria-pressed",String(key===category));b.onclick=()=>{category=key;renderMarket();};return b;}));
  const rows=snapshot.assets.filter(a=>(category==="all"||a.category===category)&&(!q||(a.symbol+" "+a.name).toLowerCase().includes(q))).map(a=>{const r=element("tr");const c=cell(r,a.symbol);c.append(element("small",a.name+" · "+a.source));cell(r,fmt(a.price));cell(r,pct(a.change),a.change>=0?"pos":"neg");const b=element("button","Select");b.type="button";b.onclick=()=>{$("instrument").value=a.symbol;estimate();};cell(r).append(b);return r;});
  if(!rows.length){const r=element("tr");const c=cell(r,"No matching instruments","empty");c.colSpan=4;rows.push(r);}
  replace("market",...rows);
}
function renderPortfolio(){
  const v=valuation(portfolio,snapshot.assets);
  $("equity").textContent=fmt(v.equity);$("cash").textContent=fmt(portfolio.cash);$("positions-count").textContent=v.positions.length;
  $("returns").textContent=pct(v.returnPct)+" from initial capital";$("returns").className=v.returnPct===null?"":v.returnPct>=0?"pos":"neg";
  const rows=v.positions.map(p=>{const r=element("tr");cell(r,p.symbol);cell(r,p.quantity);cell(r,fmt(p.value));return r;});
  if(!rows.length){const r=element("tr");const c=cell(r,"No holdings yet","empty");c.colSpan=3;rows.push(r);}
  replace("holdings",...rows);
  replace("history",...(portfolio.history.length?portfolio.history.slice(0,8).map(t=>{const n=element("div",t.side.toUpperCase()+" "+t.quantity+" × "+t.symbol+" · "+fmt(t.subtotal),"history-item");n.append(element("small",new Date(t.at).toLocaleString()));return n;}):[element("p","No virtual orders yet.","empty")]));
}
function render(){
  const d=digest(snapshot);
  $("status").textContent=snapshot.mode==="demo"?"DEMO DATA":"IMPORTED DATA";
  $("asof").textContent="Snapshot: "+new Date(snapshot.asOf).toLocaleString();
  $("notice").textContent=snapshot.mode==="demo"?"All prices and headlines in demo mode are synthetic examples, not current market data. Trades are virtual.":"User-imported USD snapshot. Quotes and headlines are not independently verified or automatically refreshed. Trades are virtual.";
  $("digest-meta").textContent=(d.mode==="demo"?"Fictional learning scenarios":"Imported headlines")+" · "+d.news.length+" items";
  const selected=$("instrument").value;
  replace("instrument",...snapshot.assets.map(a=>{const o=element("option",a.symbol+" — "+a.name);o.value=a.symbol;return o;}));
  if(snapshot.assets.some(a=>a.symbol===selected))$("instrument").value=selected;
  replace("news",...d.news.map(n=>{const item=element("article",undefined,"news-item");item.append(element("small",n.category+" · "+n.source),element("strong",n.title),element("p",n.summary));if(n.url){const a=element("a","Source");a.href=n.url;a.target="_blank";a.rel="noopener noreferrer";item.append(a);}return item;}));
  renderMarket();renderPortfolio();estimate();
}
$("search").oninput=renderMarket;$("instrument").onchange=estimate;$("quantity").oninput=estimate;
$("trade-form").onsubmit=e=>{e.preventDefault();try{portfolio=trade(portfolio,current(),new FormData(e.target).get("side"),Number($("quantity").value));save();renderPortfolio();$("trade-message").className="pos";$("trade-message").textContent="Virtual order recorded.";}catch(err){$("trade-message").className="neg";$("trade-message").textContent=err.message;}};
$("reset").onclick=()=>{if(confirm("Reset all virtual trades and holdings?")){portfolio=newPortfolio();save();renderPortfolio();$("trade-message").textContent="Portfolio reset.";}};
$("import").onclick=()=>$("file").click();
$("file").onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>2e6)throw Error("Snapshot must be smaller than 2 MB");const next=validateSnapshot(JSON.parse(await file.text()));if(!confirm("Replace snapshot and reset the virtual portfolio?"))return;snapshot=next;portfolio=newPortfolio();category="all";save();render();}catch(err){alert("Import failed: "+err.message);}finally{e.target.value="";}};
$("download").onclick=()=>{const d=digest(snapshot);const text=["# OpenInvest Guide — market digest","", "Mode: "+d.mode+" | Snapshot: "+d.asOf,"", "## Top movers",...d.movers.map(a=>"- "+a.symbol+": "+pct(a.change)+" ("+a.source+")"),"", "## Headlines",...d.news.map(n=>"- "+n.title+" — "+n.summary+" · "+n.source+(n.url?" "+n.url:"")),"","Educational only. Not investment advice."].join("\n");const url=URL.createObjectURL(new Blob([text],{type:"text/markdown"}));const a=element("a");a.href=url;a.download="openinvest-digest.md";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
render();

// Separate official observations from synthetic, executable demo prices.
import {strategies,applyStrategy,managerReferences} from "./strategies.js";
const communityHost = new Set(["www.ecb.europa.eu","ecb.europa.eu","www.cbr.ru","cbr.ru","www.federalreserve.gov","federalreserve.gov","home.treasury.gov","www.boj.or.jp","boj.or.jp","www.sec.gov","sec.gov","www.ishares.com","ishares.com"]);
function sourceLink(url,label="Read original source"){
  try{const parsed=new URL(url);if(parsed.protocol!=="https:"||!communityHost.has(parsed.hostname))return element("span","Source link unavailable","small");}
  catch{return element("span","Source link unavailable","small");}
  const link=element("a",label);link.href=url;link.target="_blank";link.rel="noopener noreferrer";return link;
}
let region="All";
let official=null;
const numberText=n=>Number.isFinite(n)?Number(n).toLocaleString("en-US",{maximumFractionDigits:6}):"—";
function renderOfficial(){
  const sources=official?.sources&&typeof official.sources==="object"?Object.values(official.sources):[];
  const stamp=official?.generatedAt&&Number.isFinite(Date.parse(official.generatedAt))?new Date(official.generatedAt):null;
  const age=stamp?(Date.now()-stamp.getTime())/(86400*1000):null;
  $("briefing-status").textContent=stamp?"Generated "+stamp.toLocaleString()+(age>2?" · Update may be stale.":"")+" · Reference data, not live trade quotes.": "The first daily update has not published official observations yet. Synthetic demo quotes are shown separately below.";
  replace("source-status",...sources.map(s=>{
    const item=element("div",undefined,"source-item");item.append(element("strong",String(s.name)),element("span",String(s.status)+(s.date?" · "+s.date:""),s.status==="available"?"pos":"warn"),element("small",s.note??"","small"),sourceLink(s.url,"Official source"));return item;
  }));
  const rows=sources.flatMap(s=>(Array.isArray(s.values)?s.values:[]).map(a=>{
    const row=element("tr");cell(row,String(a.symbol));cell(row,numberText(a.value)+" "+String(a.unit));cell(row,a.change==null?"—":(a.change>=0?"+":"")+numberText(a.change)+" "+String(a.changeUnit));const c=cell(row,String(s.name));c.append(element("small",String(a.date)),sourceLink(s.url,"Source"));return row;
  }));
  if(!rows.length){const tr=element("tr");const c=cell(tr,"No official observations available yet.","empty");c.colSpan=4;rows.push(tr);}
  replace("official-rates",...rows);
  const items=sources.flatMap(s=>Array.isArray(s.news)?s.news:[]);
  const regions=["All","Russia","United States","Europe","Asia — Japan"];
  replace("region-filter",...regions.map(g=>{const b=element("button",g,region===g?"active":"");b.type="button";b.setAttribute("aria-pressed",String(region===g));b.onclick=()=>{region=g;renderOfficial();};return b;}));
  const visible=items.filter(n=>region==="All"||n.region===region).sort((a,b)=>(b.priority??0)-(a.priority??0)||Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,24);
  replace("official-news",...visible.map(n=>{const c=element("article",undefined,"headline-card");c.append(element("small",n.region+" · "+n.topic),element("strong",n.title),element("small",n.source+" · "+new Date(n.publishedAt).toLocaleDateString()),element("p",n.context??""),sourceLink(n.url));if(n.sourceExcerpt){const snippet=element("p","Source excerpt: "+n.sourceExcerpt,"small");c.insertBefore(snippet,c.lastChild);}return c;}),...(visible.length?[]:[element("p","No source headlines in this selection yet.","empty")]));
}
fetch("./data/briefing.json").then(r=>{if(!r.ok)throw Error("Unavailable");return r.json();}).then(data=>{official=data;renderOfficial();}).catch(()=>renderOfficial());

let selectedStrategy=strategies[0];
function renderStrategy(){
  replace("strategy-list",...strategies.map(s=>{const b=element("button",undefined,"strategy-card"+(selectedStrategy.id===s.id?" active":""));b.type="button";b.setAttribute("aria-pressed",String(s.id===selectedStrategy.id));b.append(element("strong",s.name),element("small",s.risk));b.onclick=()=>{selectedStrategy=s;renderStrategy();};return b;}));
  const s=selectedStrategy;
  const nodes=[element("strong",s.name),element("p",s.detail,"small")];if(s.source)nodes.push(sourceLink(s.source,"Read model source"));
  for(const [symbol,weight] of [...Object.entries(s.weights),["Cash",s.cash]]){
    const row=element("div",undefined,"allocation"), track=element("div",undefined,"allocation-track"), fill=element("div",undefined,"allocation-fill");fill.style.width=weight+"%";track.append(fill);row.append(element("span",symbol),track,element("strong",weight+"%"));nodes.push(row);
  }
  const b=element("button","Start fresh virtual portfolio","primary");b.type="button";
  b.onclick=()=>{if(snapshot.mode!=="demo"){alert("Model strategies only work with the synthetic demo snapshot. Reload demo data first.");return;}if(!confirm("Replace your virtual portfolio and order history with the selected model? No real funds are used."))return;try{portfolio=applyStrategy(s,snapshot);save();renderPortfolio();$("trade-message").className="pos";$("trade-message").textContent="Virtual strategy applied: "+s.name;document.getElementById("trade-form").scrollIntoView({behavior:"smooth"});}catch(err){alert(err.message);}};
  nodes.push(b);replace("strategy-detail",...nodes);
}
replace("manager-references",...managerReferences.map(ref=>{const c=element("article",undefined,"reference-card");c.append(element("strong",ref.name),element("small",ref.period),element("p",ref.description),sourceLink(ref.url,"Official disclosure"));return c;}));
renderStrategy();
