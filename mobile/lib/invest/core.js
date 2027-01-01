// Market data is supplied by the caller. No real-money transactions are supported.
export const INITIAL_CASH = 100000;
const cents = v => Math.round(v * 100) / 100;
const units = v => Math.round(v * 1e6) / 1e6;
export function newPortfolio() { return {cash:INITIAL_CASH, positions:{}, history:[]}; }
export function validateSnapshot(s) {
  if (!s || typeof s !== "object" || !["demo","imported"].includes(s.mode) || !Array.isArray(s.assets) || !s.assets.length || !Array.isArray(s.news) || !Number.isFinite(Date.parse(s.asOf))) throw Error("Invalid snapshot");
  const seen=new Set();
  for (const a of s.assets) {
    if (!a || typeof a.symbol!=="string" || !/^[A-Z0-9._/-]{1,20}$/.test(a.symbol) || seen.has(a.symbol) || !["stock","bond","crypto","fx","commodity","index"].includes(a.category) || typeof a.name!=="string" || !Number.isFinite(a.price) || a.price<=0 || !Number.isFinite(a.change) || typeof a.source!=="string") throw Error("Invalid instrument");
    seen.add(a.symbol);
  }
  for(const n of s.news) {
    if(!n || typeof n.title!=="string" || typeof n.summary!=="string" || typeof n.source!=="string" || typeof n.category!=="string") throw Error("Invalid headline");
    if (n.url && !/^https:\/\//.test(n.url)) throw Error("Only HTTPS news links are accepted");
  }
  return s;
}
// Settlement is cent-based: conservative rounding prevents synthetic profit from splitting trades.
export function tradeSubtotal(price,quantity,side) {
  const value=price*quantity*100;
  if(!Number.isFinite(value)||value<0)return NaN;
  return (side==='buy'?Math.ceil(value-1e-8):Math.floor(value+1e-8))/100;
}
export function trade(portfolio, asset, side, quantity, now=new Date().toISOString()) {
  if (!asset || !Number.isFinite(asset.price) || asset.price<=0 ||
      !["buy","sell"].includes(side) || !Number.isFinite(quantity) || quantity<=0 || quantity>1000000 || Math.abs(quantity-units(quantity))>1e-10) throw Error("Invalid trade");
  const p = structuredClone(portfolio);
  const old = p.positions[asset.symbol] || {quantity:0, cost:0};
  const subtotal = tradeSubtotal(asset.price,quantity,side);
  if (!Number.isFinite(subtotal)||subtotal<=0) throw Error("Invalid trade value");
  if (side==="buy") {
    if (subtotal>p.cash) throw Error("Insufficient virtual cash");
    p.cash=cents(p.cash-subtotal);
    p.positions[asset.symbol]={quantity:units(old.quantity+quantity),cost:cents(old.cost+subtotal)};
  } else {
    if(quantity>old.quantity) throw Error("Insufficient holdings");
    p.cash=cents(p.cash+subtotal);
    if(quantity===old.quantity) delete p.positions[asset.symbol];
    else p.positions[asset.symbol]={quantity:units(old.quantity-quantity),cost:cents(old.cost*(old.quantity-quantity)/old.quantity)};
  }
  p.history.unshift({symbol:asset.symbol,side,quantity,subtotal,price:asset.price,at:now});
  return p;
}
export function valuation(p,assets) {
  const prices=new Map(assets.map(a=>[a.symbol,a.price]));
  const positions=Object.entries(p.positions).map(([symbol,pos])=>({symbol,...pos,value:prices.has(symbol)?cents(prices.get(symbol)*pos.quantity):null}));
  const missing=positions.filter(p=>p.value===null).map(p=>p.symbol);
  const holdings=cents(positions.reduce((total,row)=>total+(row.value??0),0));
  const equity=missing.length?null:cents(holdings+p.cash);
  return {positions,holdings,equity,missing,returnPct:equity===null?null:(equity/INITIAL_CASH-1)*100};
}
export function digest(snapshot) {
  validateSnapshot(snapshot);
  const ranked=[...snapshot.assets].sort((a,b)=>Math.abs(b.change)-Math.abs(a.change));
  return {mode:snapshot.mode,asOf:snapshot.asOf,movers:ranked.slice(0,5),news:snapshot.news};
}
