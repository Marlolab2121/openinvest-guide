import {getChatGPTUser} from '@/app/chatgpt-auth';
import {getDb} from '@/db';
import {accounts,posts,reports} from '@/db/schema';
import {and,desc,eq,sql} from 'drizzle-orm';
export const dynamic='force-dynamic';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){try{
 const db=getDb();
 const list=await db.select({id:posts.id,nickname:posts.nickname,body:posts.body,topic:posts.topic,createdAt:posts.createdAt}).from(posts).where(eq(posts.hidden,0)).orderBy(desc(posts.createdAt)).limit(80);
 return json({posts:list});
}catch{return json({error:'Сообщество временно недоступно'},503);}}
export async function POST(req:Request){try{
 const origin=req.headers.get('origin');if((origin&&new URL(origin).host!==new URL(req.url).host)||req.headers.get('sec-fetch-site')==='cross-site')return json({error:'Недопустимый запрос'},403);
 const user=await getChatGPTUser();if(!user)return json({error:'Войдите и активируйте демо-счёт'},401);
 const db=getDb();const registered=(await db.select().from(accounts).where(eq(accounts.id,user.userId)).limit(1))[0];if(!registered)return json({error:'Сначала активируйте демо-счёт'},403);
 const body:any=await req.json();
 if(body.action==='report'){
  const post=(await db.select().from(posts).where(eq(posts.id,String(body.id))).limit(1))[0];if(!post)return json({error:'Сообщение отсутствует'},404);
  if(post.userId===user.userId)return json({error:'Нельзя жаловаться на своё сообщение'},400);
  await db.insert(reports).values({postId:post.id,userId:user.userId}).onConflictDoNothing();
  const n=(await db.select({n:sql<number>`count(*)`}).from(reports).where(eq(reports.postId,post.id)))[0]?.n??0;
  if(n>=3)await db.update(posts).set({hidden:1}).where(eq(posts.id,post.id));return json({ok:true});
 }
 if(body.action!=='post')return json({error:'Неизвестное действие'},400);
 const msg=String(body.body??'').trim();const topic=String(body.topic??'');
 if(!['Общее','Россия','США','Европа','Азия','Крипто','Стратегии'].includes(topic)||msg.length<3||msg.length>500||/https?:\/\/|www\.|\S+@\S+\.\S+/i.test(msg))return json({error:'Сообщение: 3–500 символов, без ссылок и адресов почты'},400);
 const last=(await db.select({createdAt:posts.createdAt}).from(posts).where(eq(posts.userId,user.userId)).orderBy(desc(posts.createdAt)).limit(1))[0];
 if(last&&Date.now()-last.createdAt<30000)return json({error:'Публиковать можно раз в 30 секунд'},429);
 await db.insert(posts).values({id:crypto.randomUUID(),userId:user.userId,nickname:registered.nickname,body:msg,topic,createdAt:Date.now(),hidden:0});
 return json({ok:true});
}catch{return json({error:'Не удалось выполнить действие'},500);}}
