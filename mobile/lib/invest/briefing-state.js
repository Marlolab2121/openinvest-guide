export const record = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const strings = v => Array.isArray(v) && v.every(x => typeof x === 'string');
export function readSaved(storage,key,valid,fallback) {
  try { const raw=storage.getItem(key); if(raw===null)return fallback;const value=JSON.parse(raw);return valid(value)?value:fallback; } catch { return fallback; }
}
export function validBriefing(v) {
  return record(v)&&v.schema===1&&record(v.sources)&&Number.isFinite(Date.parse(v.generatedAt))
    && Object.values(v.sources).every(s=>record(s)&&Array.isArray(s.values??[])&&Array.isArray(s.news??[]));
}
export function preferBriefing(previous,candidate) {
  if(!validBriefing(candidate))return previous;
  return !validBriefing(previous)||Date.parse(candidate.generatedAt)>=Date.parse(previous.generatedAt)?candidate:previous;
}
export function editionStatus(briefing,fromServer,now=Date.now()) {
  const age=now-Date.parse(briefing?.generatedAt);
  if(!Number.isFinite(age)||age>48*60*60*1000||age< -60*60*1000)return {kind:'stale',text:'Выпуск требует обновления'};
  return fromServer?{kind:'server',text:'Последний доступный выпуск'}:{kind:'cache',text:'Сохранённый выпуск'};
}
export function materialCount(n) {
  const ten=n%10,hundred=n%100;
  return n+' '+(ten===1&&hundred!==11?'материал':ten>=2&&ten<=4&&!(hundred>=12&&hundred<=14)?'материала':'материалов');
}
