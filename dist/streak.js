// Use UTC only to compare civil date labels. The caller supplies the player's local date.
export function dayNumber(label) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(label)) return NaN;
  const ms = Date.parse(label+'T00:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().startsWith(label)
    ? ms/86400000 : NaN;
}

export function streakInfo(played,today) {
  const end = dayNumber(today);
  const days = Object.keys(played).filter(key=>played[key]).map(dayNumber)
    .filter(n=>Number.isInteger(n)&&n<=end).sort((a,b)=>a-b);
  let previous, run=0, best=0;
  for(const day of days){
    run = day===previous+1 ? run+1 : 1;
    best=Math.max(best,run);
    previous=day;
  }
  const week=Array.from({length:7},(_,i)=>{
    const key=new Date((end-6+i)*86400000).toISOString().slice(0,10);
    return {key,played:!!played[key]};
  });
  return {current:previous>=end-1?run:0,best,today:!!played[today],week};
}
