import test from 'node:test';import assert from 'node:assert/strict';
const listeners=new Map(),emit=(name)=>{for(const f of listeners.get(name)||[])f()};
let allowed=false,prepareCount=0,initCount=0,earn=true,closed=true;
const mock={
 async requestConsentInfo(){return{canRequestAds:allowed,status:'NOT_REQUIRED'}},
 async initialize(){initCount++},
 async prepareInterstitial(){prepareCount++},async prepareRewardVideoAd(){prepareCount++},async prepareRewardInterstitialAd(){prepareCount++},
 async addListener(n,fn){const set=listeners.get(n)||new Set();set.add(fn);listeners.set(n,set);return{async remove(){set.delete(fn)}}},
 async showRewardVideoAd(){if(earn)emit('onRewardedVideoAdReward');emit(closed?'onRewardedVideoAdDismissed':'onRewardedVideoAdFailedToShow')},
 async showRewardInterstitialAd(){if(earn)emit('onRewardedInterstitialAdReward');emit(closed?'onRewardedInterstitialAdDismissed':'onRewardedInterstitialAdFailedToShow')},
 async showInterstitial(){emit('interstitialAdDismissed')},async showPrivacyOptionsForm(){return{canRequestAds:allowed}}
};
globalThis.window={Capacitor:{isNativePlatform:()=>true,Plugins:{AdMob:mock}}};
const {AdsManager}=await import('../js/ads.js');
test('native denied consent never initializes, prepares or displays units',async()=>{const a=new AdsManager();await a.init();assert.equal(a.available(),false);assert.equal(initCount,0);assert.equal(prepareCount,0);assert.equal(await a.showRewarded(),false)});
test('only earned SDK callbacks grant rewards; dismiss and fail do not',async()=>{allowed=true;const a=new AdsManager(),mute=[];await a.init({setAd:x=>mute.push(x)});assert(a.available());earn=true;closed=true;assert.equal(await a.showRewarded(),true);assert.deepEqual(mute,[true,false]);earn=false;assert.equal(await a.showRewarded(),false);earn=true;closed=false;assert.equal(await a.showRewarded(),false);closed=true;assert.equal(await a.showRewardedInterstitial(),true);assert.equal(await a.maybeInterstitial(),false);allowed=false;await a.privacy();assert.equal(a.available(),false);assert.equal(await a.showRewarded(),false);});
const {audio}=await import('../js/audio.js');
test('three audio preferences and background/ad states never resume blocked sound',()=>{
 let suspended=0,resumed=0;audio.ctx={state:'running',suspend(){this.state='suspended';suspended++;},resume(){this.state='running';resumed++}};audio.music={gain:{value:1}};audio.fx={gain:{value:1}};audio.mode=0;audio.sync();assert.equal(audio.music.gain.value,.25);
 audio.cycle();assert.equal(audio.mode,1);assert.equal(audio.music.gain.value,0);assert.equal(audio.fx.gain.value,1);audio.cycle();assert.equal(audio.fx.gain.value,0);audio.cycle();assert.equal(audio.mode,0);
 audio.setBackground(true);assert.equal(audio.fx.gain.value,0);audio.setAd(true);audio.setBackground(false);assert.equal(audio.fx.gain.value,0);audio.setAd(false);assert.equal(audio.music.gain.value,.25);assert(suspended&&resumed);
});
