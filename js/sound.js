'use strict';
/* The audio graph is idle until enabled and makes sound only on a word hit. */
const TOUCH_VOICES={
  calm:['sine',.43],joy:['triangle',.33],fear:['triangle',.27],
  sad:['sine',.48],strange:['triangle',.35],nostalgia:['sine',.48]
};
const Snd={
  ctx:null,on:false,master:null,notes:new Set(),volume:.4,lastPluck:-1,
  init(){
    if(this.ctx)return true;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try{this.ctx=new Audio({latencyHint:'interactive'});}catch{return false;}
    const context=this.ctx;
    this.master=context.createGain();this.master.gain.value=0;
    const filter=context.createBiquadFilter();
    filter.type='lowpass';filter.frequency.value=1800;
    this.master.connect(filter);filter.connect(context.destination);
    return true;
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
    const scale=(EMO[mood]||EMO.calm).scale;
    const [wave,duration]=TOUCH_VOICES[mood]||TOUCH_VOICES.calm;
    const osc=context.createOscillator(),gain=context.createGain(),pan=context.createStereoPanner?.();
    osc.type=wave;
    osc.frequency.value=scale[Math.floor(clamp(1-y,0,.999)*scale.length)]*(x>.5?1:.5);
    gain.gain.setValueAtTime(0,time);
    gain.gain.linearRampToValueAtTime(.14,time+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
    osc.connect(gain);
    if(pan){pan.pan.value=clamp(x*1.5-.75,-1,1);gain.connect(pan);pan.connect(this.master);}
    else gain.connect(this.master);
    this.notes.add(osc);
    osc.onended=()=>{this.notes.delete(osc);osc.disconnect();gain.disconnect();pan?.disconnect();};
    osc.start(time);osc.stop(time+duration+.02);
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
      this.sleep=setTimeout(()=>{if(!this.on)this.ctx.suspend().catch(()=>{});},530);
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
