import snapshot from '@/data/briefing.json';
import editorialSnapshot from '@/data/news-ru.json';
export const dynamic='force-dynamic';
const root='https://raw.githubusercontent.com/Marlolab2121/openinvest-guide/main/data/';
async function load(path:string):Promise<any>{
 try{
  const res=await fetch(root+path,{signal:AbortSignal.timeout(4500),headers:{Accept:'application/json'}});
  if(res.ok)return await res.json();
 }catch{}
 return null;
}
export async function GET(){
 let briefing:any=snapshot, live=false;
 let localized:Record<string,{title:string;summary:string;context:string}>={...editorialSnapshot.items};
 const [j,ru]=await Promise.all([load('briefing.json'),load('news-ru.json')]);
 if(j?.schema===1&&j.sources&&Number.isFinite(Date.parse(j.generatedAt))&&Date.parse(j.generatedAt)>=Date.parse(snapshot.generatedAt)){briefing=j;live=true;}
 if(ru?.schema===1&&ru.items&&typeof ru.items==='object'&&Date.parse(ru.generatedAt)>=Date.parse(editorialSnapshot.generatedAt)){
  for(const [url,value] of Object.entries(ru.items)){
   const v=value as any;
   if(url.startsWith('https://')&&v&&[v.title,v.summary,v.context].every(x=>typeof x==='string'&&x.trim()&&x.length<=2000))localized[url]={title:v.title,summary:v.summary,context:v.context};
  }
 }
 return Response.json({briefing,live,localized},{headers:{'Cache-Control':'public, max-age=300'}});
}
