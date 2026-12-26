// Stable, seeded endless waves. Absolute wave numbers do not index a finite table.
export function waveRng(n,salt=0){
 let s=(Math.imul(n|0,0x9e3779b1)^Math.imul(Math.floor(n/4294967296)|0,0x85ebca6b)^salt^0x6ac1e5a7)>>>0;
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
}
export const tier=n=>1-Math.exp(-Math.max(0,n-15)/100);
export const themeOf=n=>Math.floor((n-1)/5)%4;
export function wavePlan(n){
 if(!Number.isSafeInteger(n)||n<1)throw new RangeError('wave');
 const r=waveRng(n,0x51a2c1),t=tier(n),count=Math.min(5,1+Math.floor((n-1)/3)),entries=[];
 for(let i=0;i<count;i++){
  const late=n>15, left=late?r()<.5:i%2===0, row=late?Math.floor(r()*3):0;
  const length=late?Math.min(27,Math.max(14,21+Math.floor(t*6)+Math.floor(r()*5)-i)):Math.min(27,9+n-i*2);
  entries.push({i:left?0:17,j:row,dir:left?1:-1,length,delay:late?i*(1.15+r()*.42):i*1.5});
 }
 // Keep the familiar queen/mother/robot rotation, but rein in strength and enemy
 // frequency beyond the designed late-game response range.
 return {n,entries,theme:themeOf(n),boss:n%5===0?(n/5-1)%3:-1,bossBonus:Math.min(32,Math.floor(n/15)*5),speed:Math.min(10,3.1+.25*n),spawnEvery:Math.max(2.4,6-n*.2),reinforcements:Math.min(5,2+Math.floor(t*3)),density:.135+t*.035}
}
export function waveChoices(n){
 const r=waveRng(n,0x7a61d2),a=['spinach','triple','shield','magnet'];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a.slice(0,3);
}
