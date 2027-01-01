import {and,eq,gt} from 'drizzle-orm';
import {getDb} from '@/db';
import {accounts,sessions} from '@/db/schema';
import {digest,randomHex} from './password';
export const COOKIE='__Host-oi_session';
export const SESSION_SECONDS=14*24*60*60;
const cookieValue=(req:Request)=>req.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)??'';
export const sessionHash=(req:Request)=>{const token=cookieValue(req);return /^[a-f0-9]{64}$/.test(token)?digest(token):null};
export function newSession(accountId:string){
 const token=randomHex(32);
 return {token,row:{tokenHash:digest(token),accountId,expiresAt:Date.now()+SESSION_SECONDS*1000}};
}
export async function getSessionUser(req:Request){
 const hash=sessionHash(req);if(!hash)return null;
 const db=getDb();
 const row=(await db.select({id:accounts.id,email:accounts.email}).from(sessions).innerJoin(accounts,eq(sessions.accountId,accounts.id)).where(and(eq(sessions.tokenHash,hash),gt(sessions.expiresAt,Date.now()))).limit(1))[0];
 return row?{userId:row.id,email:row.email}:null;
}
export function secureOrigin(req:Request){
 const origin=req.headers.get('origin');
 try{return !!origin&&new URL(origin).origin===new URL(req.url).origin&&req.headers.get('sec-fetch-site')!=='cross-site'&&req.headers.get('content-type')?.toLowerCase().startsWith('application/json');}catch{return false;}
}
const cookie=(token:string,maxAge:number)=>`${COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
export const sessionJson=(data:unknown,status=200,token?:string)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','Set-Cookie':token?cookie(token,SESSION_SECONDS):cookie('',0)}});
