import {skins,skillKeys,stock,SKILL_ADS,CHEST_ADS,adsFor} from './config.js';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},n=x=>Number.isSafeInteger(x)&&x>=0?x:0;
export const today=(d=new Date())=>d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
export function migrate(raw={}){
 const p={skin:'green',gold:0,rate:0,shield:0,life:0,duration:0,magnet:0,start:0,unlocked:1,watches:{},chest:{day:'',free:false,spins:0},...obj(raw)};
 p.gold=n(p.gold);p.unlocked=Math.max(1,n(p.unlocked));p.watches=obj(p.watches);
 for(const k of skillKeys)p[k]=Math.min(stock[k].length,n(p[k]));
 for(const k of skins.slice(1))p[k]=Math.min(1,n(p[k]));
 if(!skins.includes(p.skin)||p.skin!=='green'&&!p[p.skin])p.skin='green';
 p.chest={day:'',free:false,spins:0,...obj(p.chest)};p.chest.free=!!p.chest.free;p.chest.spins=Math.min(CHEST_ADS,n(p.chest.spins));
 return p;
}
export const owns=(p,k)=>k==='green'||skins.includes(k)&&!!p[k];
export const price=(p,k)=>stock[k]?.[n(p[k])];
export const need=(p,k)=>skins.includes(k)?adsFor(price(p,k)||0):SKILL_ADS;
const unlock=(p,k)=>{p[k]=n(p[k])+1;delete p.watches[k]};
export function buy(p,k){
 if(skins.includes(k)&&owns(p,k)){p.skin=k;return true}
 const c=price(p,k);if(!c||c<0||p.gold<c)return false;
 p.gold-=c;unlock(p,k);if(skins.includes(k))p.skin=k;return true;
}
export function progress(p,k){
 if(!price(p,k))return false;
 p.watches[k]=n(p.watches[k])+1;if(p.watches[k]>=need(p,k))unlock(p,k);
 return true;
}
export function chestDay(p,day=today()){if(p.chest.day!==day)p.chest={day,free:false,spins:0};return p.chest}
export function chestSpin(p,ad=false,rng=Math.random,day=today()){
 const c=chestDay(p,day);if(ad?c.spins>=CHEST_ADS:c.free)return null;
 if(ad)c.spins++;else c.free=true;
 const outfit=skins.filter(k=>!owns(p,k)),skills=skillKeys.filter(k=>price(p,k)),r=rng(),pick=a=>a[Math.min(a.length-1,Math.floor(rng()*a.length))];
 if(r<.07&&outfit.length){const k=pick(outfit);unlock(p,k);return {kind:'item',k}}
 if(r<.30&&outfit.length){const k=pick(outfit);progress(p,k);return {kind:'progress',k}}
 if(r<.47&&skills.length){const k=pick(skills);progress(p,k);return {kind:'skill',k}}
 const amount=Math.round(pick([10,15,20,25,35,50,80])*(1+Math.min(2,(p.unlocked-1)/35)));p.gold+=amount;return {kind:'gold',amount};
}
