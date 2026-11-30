'use strict';
/* The audio graph is idle until enabled and makes sound only on a word hit. */
const TOUCH_VOICES={
  calm:{partials:[1,.36,.17,.06,.025],attack:.014,length:.61,brightness:2050},
  joy:{partials:[1,.50,.28,.13,.07,.03],attack:.009,length:.53,brightness:2950},
  fear:{partials:[1,.18,.40,.08,.10],attack:.011,length:.37,brightness:1700},
  sad:{partials:[1,.27,.12,.05],attack:.024,length:.71,brightness:1400},
  strange:{partials:[1,.20,.27,.17,.04,.07],attack:.012,length:.58,brightness:2450},
  nostalgia:{partials:[1,.49,.20,.08,.035],attack:.018,length:.72,brightness:1910}
};
const Snd={
  ctx:null,on:false,master:null,notes:new Set(),waves:new Map(),volume:.4,lastPluck:-1,
  init(){
    if(this.ctx)return true;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try{this.ctx=new Audio({latencyHint:'interactive'});}catch{return false;}
    const context=this.ctx;
    this.master=context.createGain();this.master.gain.value=0;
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
    this.volume=clamp(value,0,1);
    if(this.master&&this.on)this.master.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.025);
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
  },
  toggle(){
    if(!this.on){
      if(!this.init()){toast(tx('noSound'));return;}
      this.on=true;clearTimeout(this.sleep);
      this.ctx.resume().catch(()=>{if(this.on){this.toggle();toast(tx('noSound'));}});
      this.setVolume(this.volume);
    }else{
      this.on=false;
      this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.018);
      this.sleep=setTimeout(()=>{if(!this.on)this.ctx.suspend().catch(()=>{});},780);
    }
    this.syncControl();
  }
};
const soundVolume=$('#soundVolume');
try{
  const saved=localStorage.getItem('dream-recorder-volume');
  if(saved!==null&&Number.isFinite(Number(saved)))Snd.setVolume(Number(saved));
}catch{}
soundVolume.value=String(Snd.volume*100);
soundVolume.oninput=()=>{
  Snd.setVolume(Number(soundVolume.value)/100);
  try{localStorage.setItem('dream-recorder-volume',String(Snd.volume));}catch{}
};
