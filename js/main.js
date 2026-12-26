import { C, skins, stock, skillKeys, CHEST_ADS } from './config.js';
import * as economy from './economy.js';
import { World } from './game.js';
import { audio } from './audio.js';
import { ads } from './ads.js';
import { platform } from './platform.js';
import { LANGUAGES, t, u, select, currentLanguage, gameTitle } from './i18n.js';
import atlas from './atlas.js';
const w = new World(),
  native = platform.isNativeApp(),
  keys = new Set(),
  pads = new Map(),
  images = {};
if (location.search === '?smoke' && !native) window.bugs = { w, audio, ads, get popup(){return popup}, get shopSkin(){return shopSkin} };
document.title = gameTitle;document.documentElement.lang=currentLanguage();
platform.applyBodyClass();
let c,
  canvas,
  buttons = [],
  popup = '',
  busy = false,
  acc = 0,
  slow = 0,
  unavailable = 0,
  shopSkin='green', wavePage=0, chestPrize=null;
const ink = '#0b2c55',
  cream = '#fff9e6',
  red = '#fc5058',
  teal = '#119eea',
  green='#47c643',
  gold = '#ffcf28',
  aqua = '#7ceeff';
const input = { turn: 0, thrust: 0, stick: null, fire: false };
function rect(x, y, a, b, r, col, line = 0, edge = ink) {
  c.beginPath();
  c.roundRect(x, y, a, b, r);
  c.fillStyle = col;
  c.fill();
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = edge;
    c.stroke();
  }
}
function text(v, x, y, size, color = cream, max = 1000, stroke = 0) {
  c.font = size + 'px Lilita, "Noto Color Emoji", sans-serif';
  c.direction=['ar','ur'].includes(currentLanguage())?'rtl':'ltr';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (stroke) {
    c.lineWidth = stroke;
    c.strokeStyle = ink;
    c.strokeText(v, x, y, max);
  }
  c.fillStyle = color;
  c.fillText(v, x, y, max);
}
function art(key, x, y, size, a = 0) {
  const [file, sx, sy, sw, sh] = atlas[key],
    s = size / Math.max(sw, sh);
  c.save();
  c.translate(x, y);
  if (a) c.rotate(a);
  c.drawImage(
    images[file],
    sx,
    sy,
    sw,
    sh,
    (-sw * s) / 2,
    (-sh * s) / 2,
    sw * s,
    sh * s,
  );
  c.restore();
}
// Consistent bright Road-style glossy skins. Live atlas artwork decorates controls;
// rounded rails, text and highlights are vector UI, not replacement character art.
function button(label,x,y,a,b,fn,col=red,size=28,disabled=false,iconKey=null){
 if(!disabled&&fn)buttons.push({x,y,a,b,fn});
 const palettes={
 [red]:['#ffaaa2','#ff5554','#d82948','#a31d39'],
 [teal]:['#75e0ff','#159eee','#0569bf','#034782'],
 [green]:['#c5fb72','#5bd22c','#139747','#096a35'],
 [gold]:['#fff6a6','#ffcf28','#ff9914','#bf661b'],
 ['#63788d']:['#cbd5df','#8fa6bc','#516d8a','#344963']
 },colors=palettes[col]||palettes[teal],r=Math.min(29,b*.34);
 c.save();if(disabled)c.globalAlpha=.46;
 rect(x-a/2,y-b/2+7,a,b,r,colors[3],5,ink);
 const g=c.createLinearGradient(0,y-b/2,0,y+b/2);g.addColorStop(0,colors[0]);g.addColorStop(.48,colors[1]);g.addColorStop(1,colors[2]);
 rect(x-a/2,y-b/2,a,b,r,g,5,ink);rect(x-a/2+6,y-b/2+5,a-12,8,4,'#ffffff80');rect(x-a/2+10,y+b/2-10,a-20,4,2,'#003b6820');
 if(iconKey){const iw=Math.min(b*.68,a*.24);art(iconKey,x-a*.33,y,iw);text(label,x+a*.09,y+1,size,col===gold?ink:cream,a*.69,col===gold?0:3)}
 else text(label,x,y+1,size,col===gold?ink:cream,a-20,col===gold?0:3);
 c.restore();
}
function iconButton(key,x,y,size,fn,small=''){
 if(fn)buttons.push({x,y,a:size,b:size,fn});
 art(key,x,y,size);if(small){rect(x+size*.14,y+size*.20,42,26,8,ink,2,gold);text(small,x+size*.14+21,y+size*.20+13,17,gold,36)}
}
function soundButton(x,y,size=70){iconButton(audio.mode===2?'uiMute':'uiSpeaker',x,y,size,()=>audio.cycle(),audio.mode===1?'FX':'')}
function adButton(label,x,y,a,b,fn,col=gold,size=25,disabled=false){button(label,x,y,a,b,fn,col,size,disabled,'uiAd')}
function ring(x, y, r, color, width = 3) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
import { read, save } from './save.js';
let auto = read('auto', '0') === '1';
function hero(x, y, size, skin, pose) {
  art((skin === 'green' ? '' : skin) + pose, x, y, size);
}
function drawStage() {
  const p = w.p,
    theme = w.plan?.theme ?? Math.floor((w.n - 1) / 5) % 4;
  c.drawImage(images[['garden', 'pier', 'night', 'rain'][theme]], 0, 0);
  if (theme === 2) {
    c.fillStyle = '#fff69925';
    c.beginPath();
    c.moveTo(588, 43);
    const x = 350 + 380 * Math.sin(w.time);
    c.lineTo(x - 125, 1060);
    c.lineTo(x + 125, 1060);
    c.fill();
  }
  if (theme === 3) {
    c.fillStyle = '#96dfff77';
    for (let i = 0; i < (w.low ? 40 : 130); i++)
      c.fillRect((i * 223) % 720, (w.time * 920 + i * 97) % 1060, 2, 20);
  }
  rect(0, 822, 720, 240, 0, '#37dfb716');
  c.save();
  c.setLineDash([12, 12]);
  rect(0, 822, 720, 240, 0, 'transparent', 2, '#a3ffdd80');
  c.restore();
  c.save();
  c.translate(
    Math.sin(w.time * 175) * w.shake * 23,
    Math.cos(w.time * 140) * w.shake * 20,
  );
  for (const o of w.plants.values()) {
    art(o.type + o.hp, o.x, o.y, 22 + o.hp * 4);
    if (o.poison) art('poison', o.x, o.y, 30);
  }
  for (const chain of w.chains) {
    if (chain.delay > 0) continue;
    const parts = chain.parts;
    c.beginPath();
    for (const b of parts) c.lineTo(b.x, b.y);
    c.lineWidth = 8;
    c.strokeStyle = '#ffc23c';
    c.stroke();
    for (let i = parts.length - 1; i >= 0; i--) {
      const o = parts[i];
      if (o.x < 0 || o.x > 720) continue;
      if (o.special) ring(o.x, o.y, 21 + 2 * Math.sin(w.time * 6), aqua);
      c.save();
      c.translate(o.x, o.y);
      if (chain.dir < 0) c.scale(-1, 1);
      art(
        chain.family.color + (i ? '' : 'Head'),
        0,
        0,
        i ? 39 : 50,
        0.09 * Math.sin(w.time * 16 + i),
      );
      c.restore();
    }
  }
  for (const o of w.enemies) {
    if (o.armor) ring(o.x, o.y, 74, '#a9d6f5', 8);
    c.globalAlpha = o.hurt > 0 ? 0.56 : 1;
    art(
      o.type,
      o.x,
      o.y,
      o.r * 2.4,
      (o.face || 0) + 0.1 * Math.sin(o.age * 10 || w.time * 3),
    );
    c.globalAlpha = 1;
  }
  for (const o of w.loot.items)
    if (o.live) art(o.type, o.x, o.y, o.type === 'coin' ? 34 : 50);
  for (const s of w.shots.items)
    if (s.live) {
      if (s.r > 30) art('fist', s.x, s.y, 106, -1.1);
      else {
        rect(
          s.x - 6,
          s.y - 11,
          12,
          22,
          6,
          s.enemy ? '#ff3c21' : '#bafa33',
          3,
          s.enemy ? '#ffd383' : '#408519',
        );
        rect(s.x - 3, s.y - 8, 5, 8, 3, 'white');
      }
    }
  if (w.power.shield) ring(p.x, p.y, 46, aqua, 5);
  if (w.power.spinach) ring(p.x, p.y, 48, '#c2ff47', 4);
  if (w.immune) c.globalAlpha = 0.68 + 0.31 * Math.cos(w.time * 30);
  hero(
    p.x,
    p.y,
    w.power.spinach ? 106 : 92,
    w.power.spinach && w.profile.skin === 'green' ? 'strong' : w.profile.skin,
    w.flash
      ? 'hurt'
      : w.fire
        ? 'shoot'
        : w.walk && Math.floor(w.time * 10) % 2
          ? 'walk1'
          : 'walk0',
  );
  c.globalAlpha = 1;
  for (const o of w.fx.items)
    if (o.live) {
      c.globalAlpha = Math.min(1, o.ttl * 5);
      if (o.r > 10) art('blast', o.x, o.y, 105 - 150 * o.ttl, o.ttl);
      else rect(o.x, o.y, 7, 7, 3, gold);
    }
  c.restore();
  if (w.flash) rect(0, 0, 720, 1060, 0, '#ff33333a');
  const hg=c.createLinearGradient(0,0,0,144);hg.addColorStop(0,'#123f70e8');hg.addColorStop(1,'#072b51d9');
  rect(0,0,720,144,0,hg,3,'#ffdf80');text('♥ '+w.lives,69,40,33,'#ff8c8c',120,3);
  text(t(1)+' '+w.n,235,40,34,cream,210,4);text(String(w.score).padStart(7,'0'),424,40,35,gold,200,3);
  if(w.boss?.hp){rect(248,99,290,24,10,ink,3,gold);rect(252,103,(282*w.boss.hp)/w.boss.max,16,7,w.boss.armor?aqua:red);text('★',235,111,25,gold)}
  const cg=c.createLinearGradient(0,1062,0,1280);cg.addColorStop(0,'#245d8fdf');cg.addColorStop(1,'#092c55f2');rect(0,1062,720,218,0,cg,3,'#ffdf80');
  const joy=c.createRadialGradient(105,1146,12,124,1170,91);joy.addColorStop(0,'#d4f6ffb0');joy.addColorStop(1,'#0c426fd9');c.beginPath();c.arc(124,1170,88,0,Math.PI*2);c.fillStyle=joy;c.fill();c.strokeStyle='#b9e9ff';c.lineWidth=4;c.stroke();
  const s=input.stick,dist=(s?.force||0)*51,jx=124+dist*Math.cos(s?.a||0),jy=1170+dist*Math.sin(s?.a||0);
  const jg=c.createLinearGradient(0,jy-43,0,jy+43);jg.addColorStop(0,'#c7ff71');jg.addColorStop(.5,'#63d833');jg.addColorStop(1,'#128e40');rect(jx-43,jy-40,86,86,43,ink,4);rect(jx-43,jy-43,86,86,43,jg,4,ink);
  const fg=c.createLinearGradient(0,1086,0,1254);fg.addColorStop(0,input.fire?'#fff5ae':'#ff9a8c');fg.addColorStop(.48,input.fire?'#ffbc29':'#ff5355');fg.addColorStop(1,input.fire?'#f08717':'#d82948');
  rect(512,1091,168,168,84,ink,5);rect(512,1086,168,168,84,fg,5,ink);ring(596,1170,74,'#fff0ae',3);
  text(t(13),596,1168,36,cream,126,4);if(auto)text('AUTO ✓',596,1211,20,'#fff9b5',110,3);
  let i = 0;
  for (const k in w.power)
    if (w.power[k]) {
      const x = 286 + (i % 2) * 132,
        y = 1137 + Math.floor(i++ / 2) * 68;
      art(k, x, y, 46);
      text(Math.ceil(w.power[k]), x + 46, y, 25);
    }
}
function panel(title) {
 rect(0,0,720,1280,0,'#082142ab');
 rect(30,184,660,925,42,'#072a4c',6,ink);
 const g=c.createLinearGradient(0,178,0,1090);g.addColorStop(0,'#fffdf0');g.addColorStop(1,'#ffedb8');
 rect(30,174,660,925,42,g,8,ink);rect(43,187,634,899,32,'#ffffff00',4,'#ffffff');
 text(title,360,243,46,ink,566,0);
}
const name=k=>({green:"Sailor",blue:"Ocean",red:"Coral",captain:"Captain",engineer:"Engineer",admiral:"Admiral"})[k]||k;
const skillLabel=k=>({rate:t(15),shield:t(16),life:t(17),duration:t(18),magnet:u("magnet"),start:u("start")})[k];
const powerName=k=>({spinach:t(9),triple:u("triple"),shield:t(16),magnet:u("magnet")})[k]||k;
function openShop(){shopSkin=w.profile.skin;popup='shop'}
function shop(){
 panel(u("outfits"));const p=w.profile,k=shopSkin,cost=economy.price(p,k),own=economy.owns(p,k),wear=p.skin===k;
 rect(72,301,580,316,23,'#fffef5',3,'#e2bc70');
 hero(225,458,267,k,Math.floor(performance.now()/470)%2?'walk0':'walk1');
 text(name(k),476,352,31,ink,270);
 if(wear)button('✓ '+u("ready"),476,432,260,66,null,green,27,true);
 else if(own)button(u("wear"),476,432,260,66,()=>w.buy(k),green,27);
 else{
  if(cost>0)button('● '+cost,476,418,260,64,()=>w.buy(k),gold,29,p.gold<cost);
  if(ads.available())adButton((p.watches[k]||0)+'/'+economy.need(p,k),476,506,260,65,()=>adUpgrade(k),teal,28);
  else text(u("unavailable"),476,508,23,ink,245);
 }
 skins.forEach((id,i)=>{const x=146+214*(i%3),y=735+151*Math.floor(i/3),sel=id===shopSkin,owned=economy.owns(p,id);
  rect(x-98,y-67,196,134,18,sel?'#ffe083':'#fffef4',4,sel?'#d79518':'#dec08a');
  hero(x,y-12,92,id,'walk0');text(name(id),x,y+48,23,ink,180);if(owned)text('✓',x+72,y-48,26,'#239e3e');else if(economy.price(p,id)<0)art('uiAd',x+70,y-45,32);else art('coin',x+70,y-45,28);
  buttons.push({x,y,a:196,b:134,fn:()=>shopSkin=id});
 });
}
function skills(){
 panel(u("skills"));const p=w.profile;
 skillKeys.forEach((k,i)=>{const y=343+i*111,cost=economy.price(p,k),lv=p[k]||0,max=stock[k].length;
  rect(70,y-49,580,100,18,'#fffef4',3,'#e1c184');
  art(({rate:'triple',shield:'shield',life:'spinach',duration:'spinach',magnet:'magnet',start:'spinach'})[k],112,y,64);
  text(skillLabel(k),276,y-16,25,ink,230);for(let j=0;j<max;j++)rect(193+j*34,y+15,26,13,6,j<lv?green:'#e8d3a4',1,'#b89a58');
  if(!cost)text('✓ MAX',521,y,30,'#299b43',200);
  else {button('● '+cost,468,y,138,67,()=>w.buy(k),gold,25,p.gold<cost);if(ads.available())adButton((p.watches[k]||0)+'/'+economy.need(p,k),606,y,116,66,()=>adUpgrade(k),teal,22)}
 });
}
function prizeText(p){if(!p)return "";if(p.kind==='gold')return '● '+p.amount;if(p.kind==='skill')return u("progress")+' · '+skillLabel(p.k);if(p.kind==='item'||economy.owns(w.profile,p.k))return name(p.k)+' ✓';return u("progress")+' · '+name(p.k)}
function chest(){
 panel(u("chest"));const day=economy.chestDay(w.profile),left=CHEST_ADS-day.spins;
 art(chestPrize?'uiChest':'uiGift',360,486+Math.sin(performance.now()/430)*6,315);
 if(chestPrize){rect(103,693,514,111,22,'#fffef5',3,'#e4c27c');text(u("prize"),360,723,24,ink,480);text(prizeText(chestPrize),360,769,32,ink,490)}
 if(!day.free)button(u("open")+' · '+u("free"),360,898,460,90,()=>{chestPrize=w.chest(false)},green,34);
 else if(left>0&&ads.available())adButton(u("open")+' · '+left+' '+u("draws"),360,898,470,90,async()=>{await rewardAction(()=>{chestPrize=w.chest(true)})},green,30);
 else text(left>0?u("unavailable"):u("today"),360,893,33,ink,490);
}
function waves(){
 panel(u("waveSelect"));const maxPage=Math.floor((w.profile.unlocked-1)/16);wavePage=Math.max(0,Math.min(maxPage,wavePage));const from=wavePage*16+1;
 for(let j=0;j<16;j++){const n=from+j,x=145+(j%4)*144,y=363+Math.floor(j/4)*132;
  button(String(n)+(n%5===0?' ★':''),x,y,124,98,()=>{popup='';w.start(n)},n===w.profile.unlocked?gold:n%5===0?red:teal,28,n>w.profile.unlocked)}
 button('◀',159,925,132,68,()=>wavePage--,teal,33,wavePage===0);text(from+' – '+(from+15),360,925,28,ink,250);button('▶',561,925,132,68,()=>wavePage++,teal,33,wavePage===maxPage);
}
function settings(){
 panel(t(19));button(t(14)+'   '+(auto?'✓':'×'),360,438,470,88,()=>{auto=!auto;save('auto',+auto)},auto?green:teal,35);
 const label=[u("allSound"),u("effects"),u("mute")][audio.mode];button(label,360,570,450,82,()=>audio.cycle(),teal,31,false,audio.mode===2?'uiMute':'uiSpeaker');
 button(t(10),360,690,440,82,()=>popup='lang',teal,31,false,'uiGlobe');
 if(native)button(u("privacy"),360,810,450,82,()=>ads.privacy(),teal,30);
 text('v'+C.surum,360,930,23,ink);
}
function language(){
 panel(t(10));LANGUAGES.forEach(({flag,name,code},i)=>button(flag+' '+name,211+298*(i%2),330+Math.floor(i/2)*82,278,65,()=>{select(code);document.documentElement.lang=code;popup=''},code===currentLanguage()?gold:teal,26));
}
function menuArt(){
 c.drawImage(images.garden,0,0);const start=performance.now()/1000,bob=Math.sin(start*2.4)*8;
 // Preserve the existing animated character identity; the cover remains the loading artwork.
 text('POPEYE',360,201+bob*.4,110,cream,584,14);text('BUGS',360,319+bob*.4,130,gold,570,16);
 hero(346,560+bob,435,w.profile.skin,Math.floor(start*1.8)%2?'walk1':'walk0');
 art('rubyHead',582,602,156,Math.sin(start*1.3)*.10);art('sea',96,690,94,-.1);art('sun',608,735,105,.08);
 const g=c.createLinearGradient(0,762,0,1280);g.addColorStop(0,'#0b2c5500');g.addColorStop(.28,'#092f57aa');g.addColorStop(1,'#071f40ea');rect(0,762,720,518,0,g);
}
function menuButtons(){
 text('★ '+t(8)+' '+w.best+'  ·  '+t(1)+' '+w.profile.unlocked,360,817,31,cream,646,5);
 button(t(0),360,910,432,102,()=>w.start(w.profile.unlocked),green,57);
 // Play resumes the highest unlocked wave; a new run remains separately available.
 button(u("newRun"),237,1016,220,72,()=>w.start(1),teal,29);button(u("waveSelect"),482,1016,220,72,()=>{wavePage=Math.floor((w.profile.unlocked-1)/16);popup='waves'},gold,28);
 const actions=[['outfits','',openShop],['skills','uiSkill',()=>popup='skills'],['chest','uiGift',()=>{chestPrize=null;popup='chest'}],['', 'uiGlobe',()=>popup='lang']];
 actions.forEach(([key,img,fn],i)=>{const x=101+i*173,y=1130;button('',x,y,153,104,fn,i===2?gold:teal,26);if(img)art(img,x,y-13,52);else hero(x,y-13,55,w.profile.skin,'walk0');text(key?u(key):t(10),x,y+31,23,i===2?ink:cream,140,i===2?0:2)});
 button(t(19),101,1228,153,52,()=>popup='settings',teal,21);text('v'+C.surum,640,1248,22,cream,100,3);
 if(!economy.chestDay(w.profile).free){c.beginPath();c.arc(101+2*173+65,1084,13,0,Math.PI*2);c.fillStyle=red;c.fill();c.lineWidth=3;c.strokeStyle=cream;c.stroke()}
}
function clearPanel(){
 panel(t(7));text(t(1)+' '+w.n,360,325,40,ink,500);text(w.score,360,397,62,ink,520);art('coin',267,470,42);text('+'+w.earned,380,470,39,'#b66a0a',220);
 text(u("nextPower"),360,545,29,ink,500);const choices=w.choices||[];
 for(let i=0;i<choices.length;i++){const k=choices[i],x=174+186*i,y=646,chosen=w.choice===k||w.extraChoice===k;
  rect(x-83,y-77,166,154,18,chosen?'#ffe385':'#fffdf0',4,chosen?'#d49213':'#d7b779');art(k,x,y-23,73);text(powerName(k),x,y+44,22,ink,151);if(chosen)text('✓',x+65,y-58,25,'#239d3b');
  if(k!==w.extraChoice)buttons.push({x,y,a:166,b:154,fn:()=>w.choice=k});
 }
 const extra=choices.find(k=>k!==w.choice);if(w.extraChoice)text('✓ '+powerName(w.extraChoice),360,751,29,'#239d3b',480);
 else if(extra&&ads.available())adButton(u("extraPower")+' · '+powerName(extra),360,751,476,68,()=>earnExtraPower(extra),teal,25);
 if(ads.available()&&w.earned>0)adButton('● ×2 · '+u("double"),360,839,476,76,()=>advance(true),gold,29);
 button(t(3),360,933,476,80,()=>advance(false),green,36);button(t(4),360,1032,270,64,()=>w.mode='menu',red,28);
}
function pausePanel(){
 panel(t(2));text(t(1)+' '+w.n,360,346,37,ink);text(w.score,360,422,54,ink);
 button(t(3),360,552,470,94,pause,green,38);
 if(!w.pauseBoosted&&ads.available()&&(w.power.spinach||0)<=20)adButton(t(9)+' +5s',360,678,470,84,()=>pausePower(),gold,31);
 button(t(19),360,792,470,80,()=>popup='settings',teal,30);
 button(t(10),237,908,220,72,()=>popup='lang',teal,27,false,'uiGlobe');
 button(t(4),483,908,220,72,()=>w.mode='menu',red,28);
}
function losePanel(){
 panel(t(5));text(t(1)+' '+w.n,360,388,37,ink);text(w.score,360,475,64,ink);
 if(!w.used&&ads.available())adButton(t(6),360,667,480,92,revive,gold,39);
 button(t(11),360,794,480,90,()=>w.start(w.n),green,39);
 button(t(4),360,934,330,78,()=>w.mode='menu',red,34);
}
function paint(){
 buttons=[];const menu=w.mode==='menu';
 if(menu)menuArt();else drawStage();
 if(popup){
  if(popup==='shop')shop();else if(popup==='skills')skills();else if(popup==='chest')chest();else if(popup==='waves')waves();else if(popup==='lang')language();else if(popup==='settings')settings();
  button('×',360,1032,112,68,()=>popup='',red,43);
 }else if(menu)menuButtons();
 else if(w.mode==='play')iconButton('uiPause',61,107,70,pause);
 else if(w.mode==='clear')clearPanel();
 else if(w.mode==='paused')pausePanel();else losePanel();
 if(!popup){
  soundButton(menu?58:145,menu?60:107,68);
  if(!native)iconButton('uiFull',663,menu?110:108,66,full);
 }
 rect(544,13,162,54,27,'#092d52e9',3,'#ffdc74');art('coin',576,40,41);text(w.profile.gold,645,41,29,gold,90,2);
 if(unavailable>performance.now()){rect(75,124,570,63,15,'#102e54f5',3,gold);text(u("unavailable"),360,156,27,cream,535,3)}
}
async function rewardAction(grant,short=false){
 if(busy)return false;busy=true;
 try{const ok=await(short?ads.showRewardedInterstitial():ads.showRewarded());if(ok){grant();audio.play('pickup');return true}unavailable=performance.now()+2200;return false}
 finally{busy=false}
}
async function adUpgrade(k){const p=w.profile;await rewardAction(()=>{if(w.profile===p&&w.progress(k)&&skins.includes(k)&&economy.owns(p,k))w.buy(k)})}
async function earnExtraPower(k){const n=w.n;if(w.mode!=='clear'||w.extraChoice)return;await rewardAction(()=>{if(w.mode==='clear'&&w.n===n&&!w.extraChoice&&k!==w.choice)w.extraChoice=k})}
async function pausePower(){const n=w.n;if(w.mode!=='paused'||w.pauseBoosted)return;await rewardAction(()=>{if(w.mode==='paused'&&w.n===n&&!w.pauseBoosted){w.pauseBoosted=true;w.power.spinach=(w.power.spinach||0)+5}})}
async function advance(double){
 if(busy||w.mode!=='clear')return;busy=true;
 try{
  if(double){if(!(await ads.showRewardedInterstitial())){unavailable=performance.now()+2000;return}w.credit(w.earned)}
  if(w.n%3===0)await ads.maybeInterstitial();
  const powers=[w.choice,w.extraChoice].filter(Boolean);
  w.stage(Math.min(Number.MAX_SAFE_INTEGER,w.n+1),powers);
 }finally{busy=false}
}
async function revive(){
 if(w.mode!=='over'||w.used)return;await rewardAction(()=>{w.used=true;w.lives=1;w.immune=C.immune;w.mode='play'})
}
async function full() {
  if (native) return;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock('portrait');
    }
  } catch {}
}
function pause() {
  keys.clear();
  pads.clear();
  if (w.mode === 'play') w.mode = 'paused';
  else if (w.mode === 'paused') w.mode = 'play';
}
window.bugsBack = () => {
  if (busy) return true;
  if (popup) popup = false;
  else if (w.mode === 'menu') return false;
  else if (w.mode === 'over' || w.mode === 'clear') w.mode = 'menu';
  else pause();
  return true;
};
function background(){pads.clear();keys.clear();if(w.mode==='play')w.mode='paused';audio.setBackground(true)}
function foreground(){if(!document.hidden)audio.setBackground(false)}
document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
window.addEventListener('jawk-app-inactive',background);window.addEventListener('jawk-app-active',foreground);
window.addEventListener('pagehide',background);window.addEventListener('pageshow',foreground);
window.addEventListener('focus',foreground);
window.onkeydown = (e) => {
  if (e.repeat || busy) return;
  audio.init();
  keys.add(e.code);
  if (!native && e.code === 'KeyO') full();
  if (e.code === 'KeyP' || e.code === 'Escape') window.bugsBack();
  if (e.code === 'Enter' && !popup) {
    if (w.mode === 'menu') w.start(w.profile.unlocked);
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = background;
function pointer(e) {
  if (busy) return;
  const r = canvas.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 720) / r.width,
    y = ((e.clientY - r.top) * 1280) / r.height;
  if (e.type === 'pointerdown') {
    audio.init();
    canvas.setPointerCapture(e.pointerId);
    const b = buttons.find(
      (b) => Math.abs(b.x - x) < b.a / 2 && Math.abs(b.y - y) < b.b / 2,
    );
    if (b) {
      audio.play('click');
      buttons = [];
      b.fn();
      return;
    }
    if (w.mode !== 'play' || popup) return;
    if (Math.hypot(x - 596, y - 1170) < 101) {
      pads.set(e.pointerId, 'fire');
      return;
    }
    if (x > 252 || y < 1062) return;
  } else if (typeof pads.get(e.pointerId) !== 'object') return;
  const u = x - 124,
    v = y - 1170;
  pads.set(e.pointerId, {
    a: Math.atan2(v, u),
    force: Math.min(1, Math.max(0, (Math.hypot(u, v) - 9) / 67)),
  });
}
const key = (a, b) => Number(keys.has(a) || keys.has(b));
function tick() {
  if (busy || document.hidden || popup) return;
  if (w.mode !== 'play') {
    pads.clear();
    return;
  }
  input.turn = key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA');
  input.thrust = key('ArrowUp', 'KeyW') - key('ArrowDown', 'KeyS');
  input.fire = auto || keys.has('Space');
  input.stick = null;
  for (const pad of pads.values()) {
    if (typeof pad === 'string') input[pad] = true;
    else if (pad.force) input.stick = pad;
  }
  w.step(input);
}
class Garden extends Phaser.Scene {
  create() {
    canvas = this.game.canvas;
    canvas.onpointerdown = canvas.onpointermove = pointer;
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = (e) =>
      pads.delete(e.pointerId);
    this.surface = this.textures.createCanvas('garden', 720, 1280);
    c = this.surface.context;
    this.add.image(0, 0, 'garden').setOrigin(0);
    paint();
    document.querySelector('#load').remove();
    ads.init(audio);
  }
  update(time, delta) {
    acc += Math.min(120, delta);
    while (acc >= 1000 / C.fps) {
      tick();
      acc -= 1000 / C.fps;
    }
    slow = Math.max(0, slow + (delta > 1000 / C.lowFPS ? 1 : -1));
    if (slow > 70 && !w.low) {
      w.low = true;
      c.imageSmoothingQuality = 'low';
      c.imageSmoothingEnabled = false;
    }
    paint();
  }
}
await Promise.all([
  document.fonts.load('32px Lilita'),
  document.fonts.load('32px Lilita', 'Ş'),
]);
await new Promise((resolve) =>
  requestAnimationFrame(() => requestAnimationFrame(resolve)),
);
let loaded = 0;
await Promise.all(
  ['cover', 'garden', 'atlas', 'pier', 'night', 'rain'].map(async (name) => {
    const img = new Image();
    img.src = 'assets/' + name + '.webp';
    try {
      await img.decode();
      images[name] = img;
    } catch (e) {
      throw e;
    }
    document.querySelector('#color').style.clipPath =
      'inset(0 ' + (100 - (++loaded * 100) / 6) + '% 0 0)';
  }),
);
await new Promise((resolve) => setTimeout(resolve, 120));
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 720,
  height: 1280,
  scene: Garden,
  banner: false,
  audio: { noAudio: true },
  input: { mouse: false, touch: false, keyboard: false },
  scale: { mode: Phaser.Scale.NONE },
});
