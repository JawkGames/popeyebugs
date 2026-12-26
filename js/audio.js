import { read, save } from './save.js';
const pref=+read('sound',0);
export const audio = {
  mode:[0,1,2].includes(pref)?pref:0,clips:{},sources:new Set(),background:false,ad:false,
  init() {
    if (this.ctx) {this.sync();return}
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
    const c = (this.ctx = new Audio());
    this.music=c.createGain();this.fx=c.createGain();this.music.connect(c.destination);this.fx.connect(c.destination);
    for (const id of ['pop','pickup','shield','click','clear','die','squash'])
      fetch('assets/sounds/' + id + '.ogg').then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(b=>(this.clips[id]=b)).catch(()=>{});
    // Existing studio-owned original loop; no music reconstruction or replacement.
    fetch('assets/sounds/orbit.ogg').then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(buffer=>{
      const loop=c.createBufferSource();loop.buffer=buffer;loop.loop=true;loop.connect(this.music);loop.start();this.loop=loop;
    }).catch(()=>{});
    this.sync();
  },
  sync(){
    if(!this.ctx)return;
    const blocked=this.background||this.ad||globalThis.document?.hidden;
    this.music.gain.value=blocked||this.mode!==0?0:.25;this.fx.gain.value=blocked||this.mode===2?0:1;
    if(blocked||this.mode===2){for(const a of this.sources){try{a.stop()}catch{}}this.sources.clear()}
    if(blocked){try{this.ctx.suspend()?.catch?.(()=>{})}catch{}}
    else if(this.ctx.state==='suspended'){try{this.ctx.resume()?.catch?.(()=>{})}catch{}}
  },
  setBackground(on){this.background=!!on;this.sync()},setAd(on){this.ad=!!on;this.sync()},
  cycle(){this.mode=(this.mode+1)%3;save('sound',this.mode);this.sync()},
  play(k){
    if(this.mode===2||this.background||this.ad||globalThis.document?.hidden||!this.clips[k]||!this.ctx)return;
    const a=this.ctx.createBufferSource();a.buffer=this.clips[k];a.connect(this.fx);this.sources.add(a);a.onended=()=>{this.sources.delete(a);a.disconnect()};a.start();
  },
};
