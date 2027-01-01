import { getSessionUser, secureOrigin, sessionJson } from '@/lib/invest/session';
import { getDb } from '@/db';
import { accounts, posts, reports, credentials, sessions } from '@/db/schema';
import { and,eq,inArray,or,sql } from 'drizzle-orm';
import { newPortfolio, trade } from '@/lib/invest/core';
import { strategies, applyStrategy } from '@/lib/invest/strategies';
import demo from '@/data/demo.json';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
async function account(id:string){return (await getDb().select().from(accounts).where(eq(accounts.id,id)).limit(1))[0];}
function result(row:typeof accounts.$inferSelect | undefined){return row?{nickname:row.nickname,portfolio:JSON.parse(row.portfolio),createdAt:row.createdAt,version:row.version}:null;}
export async function GET(req:Request){
 try{
  const user=await getSessionUser(req); const db=getDb(); const count=(await db.select({n:sql<number>`count(*)`}).from(credentials))[0]?.n??0;
  const row=user?await account(user.userId):undefined;
  return json({signedIn:!!user,account:result(row),count});
 }catch{return json({error:'Хранилище временно недоступно.'},503);}
}
export async function POST(req:Request){
 try{
  if(!secureOrigin(req))return json({error:'Недопустимый источник запроса'},403);
  const user=await getSessionUser(req); if(!user)return json({error:'Войдите по email'},401);
  const body:any=await req.json(); const db=getDb();
  let row=await account(user.userId);
  if(!row)return json({error:'Сначала активируйте демо-счёт'},403);
  if(body.action==='delete'){
   await db.batch([db.delete(reports).where(or(eq(reports.userId,user.userId),inArray(reports.postId,db.select({id:posts.id}).from(posts).where(eq(posts.userId,user.userId))))),db.delete(posts).where(eq(posts.userId,user.userId)),db.delete(sessions).where(eq(sessions.accountId,user.userId)),db.delete(credentials).where(eq(credentials.accountId,user.userId)),db.delete(accounts).where(eq(accounts.id,user.userId))]);
   return sessionJson({account:null});
  }
  if(body.version!==row.version)return json({error:'Данные изменились. Обновите счёт и повторите.'},409);
  let portfolio=JSON.parse(row.portfolio);
  if(body.action==='trade'){
   const asset=demo.assets.find(a=>a.symbol===body.symbol);if(!asset)return json({error:'Инструмент не найден'},400);
   try{portfolio=trade(portfolio,asset,body.side,Number(body.quantity));}catch(e){let m=(e as Error).message;return json({error:m.includes('cash')?'Недостаточно виртуальных средств':m.includes('holdings')?'Недостаточно активов для продажи':'Проверьте количество (до 6 знаков после запятой, сумма от $0,01)'},400);}
  }else if(body.action==='strategy'){
   const strategy=strategies.find(s=>s.id===body.id);if(!strategy)return json({error:'Стратегия не найдена'},400);
   portfolio=applyStrategy(strategy,demo);
  }else if(body.action==='reset'){portfolio=newPortfolio();}
  else return json({error:'Неизвестное действие'},400);
  portfolio.history=portfolio.history.slice(0,150);
  const updated=await db.update(accounts).set({portfolio:JSON.stringify(portfolio),version:row.version+1}).where(and(eq(accounts.id,user.userId),eq(accounts.version,row.version))).returning();
  if(!updated.length)return json({error:'Данные изменились. Обновите счёт и повторите.'},409);
  return json({account:result(updated[0])});
 }catch{return json({error:'Не удалось выполнить действие. Попробуйте снова.'},500);}
}
