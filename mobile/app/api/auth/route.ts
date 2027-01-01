import {getDb} from '@/db';
import {accounts,credentials,sessions,loginLimits} from '@/db/schema';
import {eq,lt,sql} from 'drizzle-orm';
import {normalizeEmail,isValidEmail,isValidPassword,makePassword,verifyPassword,digest} from '@/lib/invest/password';
import {getSessionUser,newSession,secureOrigin,sessionHash,sessionJson} from '@/lib/invest/session';
import {newPortfolio} from '@/lib/invest/core';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const LIMIT_MS=15*60*1000;
async function rateLimit(key:string,limit:number){
 const now=Date.now(),db=getDb();
 const row=(await db.insert(loginLimits).values({key,attempts:1,expiresAt:now+LIMIT_MS}).onConflictDoUpdate({target:loginLimits.key,set:{attempts:sql`case when ${loginLimits.expiresAt} <= ${now} then 1 else ${loginLimits.attempts}+1 end`,expiresAt:sql`case when ${loginLimits.expiresAt} <= ${now} then ${now+LIMIT_MS} else ${loginLimits.expiresAt} end`}}).returning({attempts:loginLimits.attempts}))[0];
 return (row?.attempts??limit+1)<=limit;
}
export async function POST(req:Request){
 try{
  if(!secureOrigin(req))return json({error:'Недопустимый источник запроса'},403);
  const body:any=await req.json();const db=getDb();
  if(body.action==='logout'){
   const hash=sessionHash(req);if(hash)await db.delete(sessions).where(eq(sessions.tokenHash,hash));
   return sessionJson({ok:true});
  }
  if(!['register','login'].includes(body.action))return json({error:'Неизвестное действие'},400);
  const email=normalizeEmail(body.email), password=body.password;
  if(!isValidEmail(email)||!isValidPassword(password))return json({error:'Укажите корректный email и пароль от 12 символов (не более 256 байт).'},400);
  const ip=req.headers.get('cf-connecting-ip')??'unknown';
  const allowed=await rateLimit(digest('addr:'+ip),45);
  const emailAllowed=await rateLimit(digest('email:'+email),8);
  if(!allowed||!emailAllowed)return json({error:'Слишком много попыток. Повторите через 15 минут.'},429);
  // Expired rate limits and sessions are removed opportunistically.
  await db.batch([db.delete(loginLimits).where(lt(loginLimits.expiresAt,Date.now())),db.delete(sessions).where(lt(sessions.expiresAt,Date.now()))]);
  const existing=(await db.select().from(credentials).where(eq(credentials.email,email)).limit(1))[0];
  if(body.action==='register'){
   if(body.consent!==true)return json({error:'Необходимо согласие на обработку данных.'},400);
   if(existing)return json({error:'Не удалось создать счёт. Если ранее регистрировались, выберите «Войти».'},400);
   const p=await makePassword(password), id=crypto.randomUUID(), nickname='Инвестор '+id.slice(0,6).toUpperCase(), now=Date.now();
   const session=newSession(id);
   try{await db.batch([db.insert(accounts).values({id,email,nickname,portfolio:JSON.stringify(newPortfolio()),createdAt:now,version:0}),db.insert(credentials).values({email,accountId:id,salt:p.salt,passwordHash:p.passwordHash,createdAt:now}),db.insert(sessions).values(session.row)]);}catch{return json({error:'Не удалось создать счёт. Если ранее регистрировались, выберите «Войти».'},400);}
   return sessionJson({ok:true},201,session.token);
  }
  // Constant expensive password work even for a missing email.
  const verified=await verifyPassword(password,existing?.salt??'00000000000000000000000000000000',existing?.passwordHash??'0'.repeat(64));
  if(!existing||!verified)return json({error:'Неверный email или пароль.'},401);
  const account=(await db.select({id:accounts.id}).from(accounts).where(eq(accounts.id,existing.accountId)).limit(1))[0];
  if(!account)return json({error:'Счёт не найден.'},401);
  const previous=sessionHash(req);const session=newSession(account.id);
  if(previous)await db.batch([db.delete(sessions).where(eq(sessions.tokenHash,previous)),db.insert(sessions).values(session.row)]);else await db.insert(sessions).values(session.row);
  return sessionJson({ok:true},200,session.token);
 }catch(e){console.error('auth operation failed',e instanceof Error?e.name:'unknown');return json({error:'Сервис входа временно недоступен. Попробуйте позже.'},503);}
}
