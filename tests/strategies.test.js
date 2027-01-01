import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {newPortfolio,trade,valuation} from "../src/core.js";
import {strategies,applyStrategy} from "../src/strategies.js";
const demo=JSON.parse(readFileSync(new URL("../data/demo.json",import.meta.url)));
test("all seven strategy templates allocate virtual money and respect cash targets",()=>{
  for(const s of strategies){const p=applyStrategy(s,demo);const v=valuation(p,demo.assets);assert.ok(Math.abs(v.equity-100000)<0.1);assert.ok(Math.abs(p.cash-1000*s.cash)<1);assert.equal(v.positions.length,Object.keys(s.weights).length);}
});
test("fractional crypto positions and sales reconcile",()=>{
  const btc=demo.assets.find(a=>a.symbol==="BTC");const p=trade(newPortfolio(),btc,"buy",0.123456);assert.equal(p.positions.BTC.quantity,0.123456);const q=trade(p,btc,"sell",0.023456);assert.equal(q.positions.BTC.quantity,0.1);assert.throws(()=>trade(q,btc,"sell",0.100001));assert.deepEqual(trade(q,btc,"sell",0.1).positions,{});
});
test("invalid models and imported snapshots are rejected",()=>{
  assert.throws(()=>applyStrategy(strategies[0],{...demo,mode:"imported"}));
  assert.throws(()=>applyStrategy({...strategies[0],cash:0},demo));
  assert.throws(()=>applyStrategy({...strategies[0],weights:{"UNKNOWN":90}},demo));
});
