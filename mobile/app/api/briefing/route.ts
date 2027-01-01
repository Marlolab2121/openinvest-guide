import snapshot from '@/data/briefing.json';
export const dynamic='force-dynamic';
export async function GET(){
 let briefing: any=snapshot, live=false;
 try{
  const res=await fetch('https://raw.githubusercontent.com/Marlolab2121/openinvest-guide/main/data/briefing.json',{signal:AbortSignal.timeout(4500),headers:{Accept:'application/json'}});
  if(res.ok){const j:any=await res.json(); if(j.schema===1&&j.sources&&Number.isFinite(Date.parse(j.generatedAt))&&Date.parse(j.generatedAt)>=Date.parse(snapshot.generatedAt)){briefing=j;live=true;}}
 }catch{}
 return Response.json({briefing,live},{headers:{'Cache-Control':'public, max-age=300'}});
}
