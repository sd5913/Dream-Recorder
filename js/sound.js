'use strict';
/* Overlapping finite notes carry the mood under the word-triggered plucks. */
const TOUCH_VOICES={
  calm:{partials:[1,.36,.17,.06,.025],attack:.014,length:.61,brightness:2050},
  joy:{partials:[1,.50,.28,.13,.07,.03],attack:.009,length:.53,brightness:2950},
  anger:{partials:[1,.48,.38,.21,.09],attack:.006,length:.42,brightness:2600},
  fear:{partials:[1,.18,.40,.08,.10],attack:.011,length:.37,brightness:1700},
  sad:{partials:[1,.27,.12,.05],attack:.024,length:.71,brightness:1400},
  strange:{partials:[1,.20,.27,.17,.04,.07],attack:.012,length:.58,brightness:2450},
  nostalgia:{partials:[1,.49,.20,.08,.035],attack:.018,length:.72,brightness:1910}
};
const AMBIENT_PHRASES={
  calm:{order:[0,2,1,3,2,1,3,2],beat:.82,tail:2.14},
  joy:{order:[0,1,2,3,1,2,3,2],beat:.61,tail:1.55},
  anger:{order:[0,2,3,1,3,2,0,3],beat:.5,tail:1.25},
  fear:{order:[0,2,3,2,1,3,2,3],beat:.94,tail:2.06},
  sad:{order:[3,2,1,2,0,1,2,1],beat:.97,tail:2.5},
  strange:{order:[1,3,0,2,3,1,2,0],beat:.76,tail:1.8},
  nostalgia:{order:[0,1,3,2,1,2,3,1],beat:.86,tail:2.2}
};
const Snd={
  ctx:null,on:false,master:null,notes:new Set(),waves:new Map(),volume:.4,lastPluck:-1,
  ambientVolume:.30,ambientScene:null,ambientVoices:new Set(),ambientTimer:null,ambientStep:0,ambientNext:0,
  init(){
    if(this.ctx)return true;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try{this.ctx=new Audio({latencyHint:'interactive'});}catch{return false;}
    const context=this.ctx;
    this.master=context.createGain();this.master.gain.value=0;
    this.ambientGain=context.createGain();this.ambientGain.gain.value=this.ambientVolume;
    const soften=context.createBiquadFilter();
    soften.type='lowpass';soften.frequency.value=1250;
    const removeRumble=context.createBiquadFilter();
    removeRumble.type='highpass';removeRumble.frequency.value=120;
    this.ambientGain.connect(removeRumble);removeRumble.connect(soften);soften.connect(this.master);
    this.ambientWave=context.createPeriodicWave(new Float32Array(5),Float32Array.of(0,1,.23,.08,.025));
    const filter=context.createBiquadFilter();
    filter.type='lowpass';filter.frequency.value=3800;
    this.master.connect(filter);filter.connect(context.destination);
    return true;
  },
  voiceWave(key,voice){
    if(!this.waves.has(key)){
      const partials=Float32Array.from([0,...voice.partials]);
      this.waves.set(key,this.ctx.createPeriodicWave(new Float32Array(partials.length),partials));
    }
    return this.waves.get(key);
  },
  setVolume(value){
    const wasAudible=this.volume>0;
    this.volume=clamp(value,0,1);
    if(this.master&&this.on)this.master.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.025);
    if(wasAudible&&!this.volume)this.stopAmbient();
    else if(!wasAudible&&this.volume)this.playAmbientPhrase();
  },
  setAmbientVolume(value){
    const wasPlaying=this.ambientVolume>0;
    this.ambientVolume=clamp(value,0,1);
    if(this.ambientGain)this.ambientGain.gain.setTargetAtTime(this.ambientVolume,this.ctx.currentTime,.08);
    if(wasPlaying&&!this.ambientVolume)this.stopAmbient();
    else if(!wasPlaying&&this.ambientVolume)this.playAmbientPhrase();
  },
  setScene(mood){
    const next=mood&&Object.hasOwn(AMBIENT_PHRASES,mood)?mood:null;
    if(this.ambientScene===next)return;
    this.ambientScene=next;this.ambientStep=0;
    this.stopAmbient();
    this.playAmbientPhrase();
  },
  stopAmbient(){
    clearTimeout(this.ambientTimer);this.ambientTimer=null;
    this.ambientNext=0;
    if(!this.ctx)return;
    const time=this.ctx.currentTime;
    for(const voice of this.ambientVoices){
      if(voice.fading)continue;
      voice.fading=true;
      if(voice.gain.gain.cancelAndHoldAtTime)voice.gain.gain.cancelAndHoldAtTime(time);
      else voice.gain.gain.cancelScheduledValues(time);
      voice.gain.gain.setTargetAtTime(0,time,.045);
      voice.osc.stop(time+.23);
    }
  },
  playAmbientPhrase(){
    if(this.ambientTimer||!this.on||!this.ambientScene||!this.volume||!this.ambientVolume||document.hidden||this.ctx.state!=='running')return;
    const context=this.ctx,key=this.ambientScene,phrase=AMBIENT_PHRASES[key],chord=EMO[key].chord;
    const start=Math.max(context.currentTime+.035,this.ambientNext);
    if(this.ambientVoices.size<6){
      const osc=context.createOscillator(),gain=context.createGain();
      const index=phrase.order[this.ambientStep];
      let frequency=chord[index];
      while(frequency<132)frequency*=2;
      if(this.ambientStep%4===2)frequency*=2;
      osc.setPeriodicWave(this.ambientWave);osc.frequency.value=frequency;
      const peak=this.ambientStep%4===0?.12:.088;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(peak,start+.24);
      gain.gain.exponentialRampToValueAtTime(peak*.39,start+phrase.beat*1.25);
      gain.gain.exponentialRampToValueAtTime(.0002,start+phrase.tail);
      osc.connect(gain);gain.connect(this.ambientGain);
      const voice={osc,gain,fading:false};this.ambientVoices.add(voice);
      osc.onended=()=>{this.ambientVoices.delete(voice);osc.disconnect();gain.disconnect();};
      osc.start(start);osc.stop(start+phrase.tail+.05);
    }
    this.ambientStep=(this.ambientStep+1)%phrase.order.length;
    // Schedule against the audio clock so successive envelopes overlap even across phrase boundaries.
    this.ambientNext=start+phrase.beat;
    this.ambientTimer=setTimeout(()=>{
      this.ambientTimer=null;this.playAmbientPhrase();
    },Math.max(35,(this.ambientNext-context.currentTime-.14)*1000));
  },
  pluck(x,y,mood=emoKey){
    if(!this.on||this.ctx.state!=='running'||this.volume===0||this.notes.size>=4)return;
    const context=this.ctx,time=context.currentTime;
    if(time-this.lastPluck<.16)return;
    this.lastPluck=time;
    const key=Object.hasOwn(TOUCH_VOICES,mood)?mood:'calm';
    const scale=EMO[key].scale,voice=TOUCH_VOICES[key];
    const osc=context.createOscillator(),gain=context.createGain(),filter=context.createBiquadFilter();
    const pan=context.createStereoPanner?.();
    osc.setPeriodicWave(this.voiceWave(key,voice));
    const pitch=scale[Math.floor(clamp(1-y,0,.999)*scale.length)]*(x>.5?1:.5);
    osc.frequency.value=pitch;
    filter.type='lowpass';filter.Q.value=.35;
    filter.frequency.setValueAtTime(voice.brightness,time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(pitch*2.2,700),time+voice.length*.6);
    gain.gain.setValueAtTime(0,time);
    gain.gain.linearRampToValueAtTime(.16,time+voice.attack);
    gain.gain.exponentialRampToValueAtTime(.048,time+voice.length*.24);
    gain.gain.exponentialRampToValueAtTime(.00015,time+voice.length);
    osc.connect(filter);filter.connect(gain);
    if(pan){pan.pan.value=clamp(x*1.5-.75,-1,1);gain.connect(pan);pan.connect(this.master);}
    else gain.connect(this.master);
    this.notes.add(osc);
    osc.onended=()=>{this.notes.delete(osc);osc.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect();};
    osc.start(time);osc.stop(time+voice.length+.02);
  },
  syncControl(){
    $('#btnSound').setAttribute('aria-checked',String(this.on));
    $('#sndLab').textContent=tx(this.on?'soundOnLabel':'soundOffLabel')||tx(this.on?'soundOn':'sound');
    $('#btnStudioSound').setAttribute('aria-checked',String(this.on));
    $('#studioSoundLabel').textContent=tx(this.on?'studioSoundOn':'studioSoundOff')||tx('sound');
  },
  toggle(){
    if(!this.on){
      if(!this.init()){toast(tx('noSound'));return;}
      this.on=true;clearTimeout(this.sleep);
      this.ctx.resume().then(()=>this.playAmbientPhrase()).catch(()=>{if(this.on){this.toggle();toast(tx('noSound'));}});
      this.setVolume(this.volume);
    }else{
      this.on=false;
      this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.018);
      this.stopAmbient();
      this.sleep=setTimeout(()=>{if(!this.on)this.ctx.suspend().catch(()=>{});},780);
    }
    this.syncControl();
  }
};
function bindSoundLevel(id,key,initial,apply){
  const control=$(id);
  let value=initial;
  try{
    const saved=localStorage.getItem(key);
    if(saved!==null&&Number.isFinite(Number(saved)))value=clamp(Number(saved),0,1);
  }catch{}
  apply(value);control.value=String(value*100);
  control.oninput=()=>{
    value=Number(control.value)/100;apply(value);
    try{localStorage.setItem(key,String(value));}catch{}
  };
}
bindSoundLevel('#soundVolume','dream-recorder-volume',Snd.volume,value=>Snd.setVolume(value));
bindSoundLevel('#ambientVolume','dream-recorder-ambient-volume',Snd.ambientVolume,value=>Snd.setAmbientVolume(value));
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)Snd.stopAmbient();
  else Snd.playAmbientPhrase();
});
