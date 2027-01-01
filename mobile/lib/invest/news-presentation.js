// Treat source region metadata as authoritative; avoid guessing geography from headlines.
export function regionKey(region) {
  const name=String(region??'').trim();
  if(name==='Japan'||name.startsWith('Asia'))return 'Asia';
  if(name.startsWith('Europe'))return 'Europe';
  if(name.startsWith('Russia'))return 'Russia';
  if(name.startsWith('United States'))return 'United States';
  return name||'Unknown';
}
export function displayedRegion(region) {
  const name=String(region??'').trim();
  if(/^Asia\s*[—–-]\s*Japan$/i.test(name)||name==='Japan')return 'Япония';
  return ({Asia:'Азия',Europe:'Европа',Russia:'Россия','United States':'США'})[regionKey(name)]??(name||'Мир');
}
export function featuredNews(news,limit=4) {
  if(limit<=0)return [];
  const usedRegions=new Set(),usedUrls=new Set(),selected=[];
  for(const item of news){
    if(!item||typeof item.url!=='string')continue;
    const region=regionKey(item.region);
    if(usedRegions.has(region)||usedUrls.has(item.url))continue;
    usedRegions.add(region);usedUrls.add(item.url);selected.push(item);
    if(selected.length>=limit)break;
  }
  return selected;
}
export function newsArtwork(item) {
  // Country takes precedence over topic art: never misidentify Japan as Europe or generic Asia.
  const region=String(item?.region??'');
  if(/^Asia\s*[—–-]\s*Japan$/i.test(region)||region==='Japan'||item?.source==='Bank of Japan')return {asset:'japan.webp',description:'Япония: Токио, флаг и гора Фудзи'};
  const key=regionKey(region);
  if(key==='Russia')return {asset:'russia.webp',description:'Россия: деловой район Москвы'};
  if(key==='United States')return {asset:'usa.webp',description:'США: финансовый район и американский флаг'};
  if(key==='Europe')return {asset:'europe.webp',description:'Европа: финансовый район и флаг Евросоюза'};
  // Unknown countries get a neutral icon, not an unrelated country or commodity photograph.
  return {asset:null,description:'Нейтральное оформление новости'};
}
