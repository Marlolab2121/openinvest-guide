import {newPortfolio, trade, INITIAL_CASH} from "./core.js";

// Original and source-derived learning allocations; no current manager portfolio replication.
export const strategies = [
  {id:"defensive",name:"Defensive",risk:"Lower relative risk",detail:"Emphasizes bond proxies and a cash buffer; still carries interest-rate, credit and price risk.",weights:{"US10Y-DEMO":60,"SP500-DEMO":20,"GOLD-DEMO":10},cash:10},
  {id:"balanced",name:"Balanced",risk:"Moderate relative risk",detail:"Combines equity and bond proxies with gold and a cash buffer.",weights:{"SP500-DEMO":40,"US10Y-DEMO":40,"GOLD-DEMO":10},cash:10},
  {id:"aggressive",name:"Aggressive",risk:"High risk",detail:"Prioritizes equity and crypto exposure; concentration and sharp drawdowns are possible.",weights:{"SP500-DEMO":25,"NVDA":20,"AAPL":10,"MSFT":10,"BTC":20,"ETH":10},cash:5},
  {id:"value",name:"Long-term quality / value style",risk:"High equity concentration risk",detail:"Original learning model illustrating business quality, concentration and cash reserves. Not a Berkshire Hathaway or Warren Buffett portfolio.",weights:{"AAPL":25,"MSFT":20,"SP500-DEMO":35},cash:20},
  {id:"diversified",name:"Multi-asset allocation style",risk:"Moderate relative risk",detail:"Original diversified educational model, not BlackRock holdings or a specific investment fund.",weights:{"SP500-DEMO":45,"US10Y-DEMO":35,"GOLD-DEMO":10},cash:10},
  {id:"berkshire13f",name:"Berkshire 13F · selected holdings",risk:"High concentration risk · historical",detail:"Weights derived from Berkshire Hathaway's 2026-09-30 13F filing, aggregated by share class and divided by total reported 13F value. Five issuers only, including both Alphabet classes. The 28.45% unmodeled remainder is held as virtual cash, not Berkshire cash. Prices are synthetic; this is not Buffett's complete or current portfolio.",source:"https://www.sec.gov/Archives/edgar/data/1067983/0001193125-26-463399-index.html",weights:{"AAPL":24.95,"AXP":15.16,"GOOG":3.05,"GOOGL":8.91,"KO":11.32,"BAC":8.16},cash:28.45},
  {id:"ishares6040",name:"iShares AOR · 60/40 model",risk:"Market risk in equities and bonds",detail:"Illustrates the publicly documented stock/bond target allocation of the iShares Core 60/40 Balanced Allocation ETF. Uses two synthetic proxies; does not reproduce the fund's underlying holdings or returns.",source:"https://www.ishares.com/us/products/239756/",weights:{"SP500-DEMO":60,"US10Y-DEMO":40},cash:0},
];
export const managerReferences=[
  {name:"Berkshire Hathaway / Warren Buffett",period:"2026 Q3 filing · 30 Sept 2026",url:"https://www.sec.gov/Archives/edgar/data/1067983/0001193125-26-463399-index.html",description:"Historical Form 13F filing used in the selected-holdings model. This is not a complete or current portfolio."},
  {name:"BlackRock",period:"2026 Q3 filing example",url:"https://www.sec.gov/Archives/edgar/data/2012383/000201238326003985/0002012383-26-003985-index.htm",description:"Historical institutional holdings disclosure. BlackRock manages many different funds; this is not one recommended strategy."},
  {name:"iShares Core 60/40 Balanced Allocation ETF",period:"Published target allocation",url:"https://www.ishares.com/us/products/239756/",description:"The 60/40 target model uses synthetic equity and bond proxies. It is not the actual fund or a BlackRock-wide portfolio."},
];
export function applyStrategy(strategy, snapshot, now=new Date().toISOString()) {
  if(snapshot.mode!=="demo") throw Error("Model strategies require the synthetic demo snapshot");
  const targets=Object.entries(strategy.weights);
  if(!Number.isFinite(strategy.cash)||strategy.cash<0||targets.some(([,w])=>!Number.isFinite(w)||w<=0)||Math.abs(targets.reduce((n,[,w])=>n+w,strategy.cash)-100)>1e-8) throw Error("Invalid target weights");
  let p=newPortfolio();
  for(const [symbol,weight] of targets){
    const asset=snapshot.assets.find(a=>a.symbol===symbol);
    if(!asset||!Number.isFinite(asset.price)||asset.price<=0)throw Error("Missing model instrument: "+symbol);
    const budget=INITIAL_CASH*weight/100;
    const qty=Math.floor(budget/asset.price*1e6)/1e6;
    if(qty<=0||Math.round(qty*asset.price*100)<=0)throw Error("Asset cannot be allocated with the available demo budget: "+symbol);
    p=trade(p,asset,"buy",qty,now);
  }
  return p;
}
