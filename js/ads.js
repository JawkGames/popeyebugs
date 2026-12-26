// Consent-gated native AdMob. Reward callbacks must be earned, not merely dismissed.
// Web/debug simulation is explicitly labeled and never requests a production unit.
import { AD_CONFIG } from './config.js';
import { platform } from './platform.js';
const simulated = !platform.isNativeApp()||AD_CONFIG.isTestMode;
const KINDS={
 interstitial:{prepare:'prepareInterstitial',show:'showInterstitial',idKey:'interstitialId',dismissed:'interstitialAdDismissed',failed:'interstitialAdFailedToShow'},
 rewarded:{prepare:'prepareRewardVideoAd',show:'showRewardVideoAd',idKey:'rewardedId',dismissed:'onRewardedVideoAdDismissed',failed:'onRewardedVideoAdFailedToShow',earned:'onRewardedVideoAdReward'},
 rewardedInterstitial:{prepare:'prepareRewardInterstitialAd',show:'showRewardInterstitialAd',idKey:'rewardedInterstitialId',dismissed:'onRewardedInterstitialAdDismissed',failed:'onRewardedInterstitialAdFailedToShow',earned:'onRewardedInterstitialAdReward'}
};
export class AdsManager{
 constructor(){this.initialized=false;this.started=false;this.consentAllowed=false;this.ready={interstitial:false,rewarded:false,rewardedInterstitial:false};this.loading={};this.busy=false;this.lastInterstitialAt=0;this.lastRewardAt=-Infinity;this.audio=null;}
 _plugin(){return window.Capacitor?.Plugins?.AdMob||window.capacitorAdMob?.AdMob||window.capacitorStripe?.AdMob||null}
 async startSDK(){if(this.initialized||!this.consentAllowed)return;const AdMob=this._plugin();if(!AdMob)return;
  try{await AdMob.initialize({maxAdContentRating:'Teen',initializeForTesting:AD_CONFIG.isTestMode});this.initialized=true;Object.keys(KINDS).forEach(k=>this._prepare(k));}
  catch(err){console.warn('[ads] initialization failed',err)}
 }
 async init(audio){if(this.started)return;this.started=true;this.audio=audio||null;this.lastInterstitialAt=performance.now();if(simulated)return;
  const AdMob=this._plugin();if(!AdMob||!AD_CONFIG.appId)return;
  try{let info=await AdMob.requestConsentInfo();if(info?.isConsentFormAvailable&&info.status==='REQUIRED')info=await AdMob.showConsentForm();this.consentAllowed=info?.canRequestAds===true;await this.startSDK()}
  catch(err){this.consentAllowed=false;console.warn('[ads] consent unavailable',err)}
 }
 async privacy(){if(simulated||this.busy)return;
  try{const info=await this._plugin()?.showPrivacyOptionsForm();if(typeof info?.canRequestAds==='boolean'){this.consentAllowed=info.canRequestAds;if(!this.consentAllowed)Object.keys(this.ready).forEach(k=>this.ready[k]=false);else await this.startSDK()}}
  catch{}
 }
 async _prepare(kind){if(!this.consentAllowed||!this.initialized)return false;if(this.loading[kind])return this.loading[kind];const AdMob=this._plugin(),k=KINDS[kind];if(!AdMob)return false;
  const task=(async()=>{try{await AdMob[k.prepare]({adId:AD_CONFIG[k.idKey],isTesting:AD_CONFIG.isTestMode,npa:true});return this.ready[kind]=this.consentAllowed}catch{return this.ready[kind]=false}finally{delete this.loading[kind]}})();this.loading[kind]=task;return task;
 }
 available(){return simulated||this.consentAllowed&&this.initialized}
 _simulation(){return new Promise(resolve=>{const a=document.createElement('div');a.id='ad-overlay';a.setAttribute('role','dialog');a.innerHTML='<section><small>WEB / DEBUG TEST · NO REAL AD</small><h2>Rewarded video</h2><div class="ad-progress"></div><button type="button" id="ad-cancel">Cancel</button></section>';document.body.append(a);let done=false,t;const end=v=>{if(done)return;done=true;clearTimeout(t);a.remove();resolve(v)};const cancel=a.querySelector('button');cancel.disabled=true;setTimeout(()=>{if(!done)cancel.disabled=false},220);cancel.onclick=()=>end(false);t=setTimeout(()=>end(true),1250)})}
 async _show(kind){
  if(this.busy||!this.available())return false;
  const k=KINDS[kind];if(simulated&&!k.earned)return false;
  this.busy=true;this.audio?.setAd(true);let ok=false;
  try{
   if(simulated)ok=await this._simulation();
   else{
    const AdMob=this._plugin();if(!AdMob)return false;
    if(!this.ready[kind])await this._prepare(kind);
    if(this.ready[kind]&&this.consentAllowed){
     let settle,earned=false,timer;const closed=new Promise(r=>settle=r),listeners=[];
     try{
      listeners.push(await AdMob.addListener(k.dismissed,()=>settle(true)));
      listeners.push(await AdMob.addListener(k.failed,()=>settle(false)));
      if(k.earned)listeners.push(await AdMob.addListener(k.earned,()=>{earned=true}));
      timer=setTimeout(()=>settle(false),120000);
      Promise.resolve(AdMob[k.show]()).catch(()=>settle(false));
      const dismissed=await closed;
      if(dismissed&&k.earned&&!earned)await new Promise(r=>setTimeout(r,300));
      ok=dismissed&&(!k.earned||earned);
     }finally{clearTimeout(timer);for(const h of listeners){try{await h.remove()}catch{}}}
    }
   }
  }catch{ok=false}
  finally{if(!simulated){this.ready[kind]=false;this._prepare(kind)}this.audio?.setAd(false);this.busy=false}
  if(ok&&k.earned)this.lastRewardAt=performance.now();
  if(ok&&!k.earned)this.lastInterstitialAt=performance.now();
  return ok;
 }
 async maybeInterstitial(){const now=performance.now();if(now-this.lastInterstitialAt<AD_CONFIG.interstitialCooldown*1000||now-this.lastRewardAt<AD_CONFIG.afterRewardQuiet*1000)return false;return this._show('interstitial')}
 showRewarded(){return this._show('rewarded')}
 showRewardedInterstitial(){return this._show('rewardedInterstitial')}
}
export const ads=new AdsManager();
