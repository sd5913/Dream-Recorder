'use strict';
/* A small, bounded Web Audio graph. Audio starts only after an explicit click. */
const VOICE={calm:['sine',.024,1.8,'up'],joy:['triangle',.014,1.1,'up'],fear:['square',.012,.7,'cluster'],sad:['sine',.05,2.4,'down'],strange:['triangle',.018,1.5,'shuffle'],nostalgia:['sine',.03,2.2,'arch']};
const Snd={
  ctx:null,on:false,master:null,nodes:[],notes:new Set(),timers:[],volume:.4,lastMood:null,
  init(){
    if(this.ctx)return true;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return false;
    try{this.ctx=new AC({latencyHint:'interactive'});}catch{return false;}
    const c=this.ctx;
    this.master=c.createGain();this.master.gain.value=0;
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2750;
    const delay=c.createDelay(1),wet=c.createGain();
    delay.delayTime.value=.34;wet.gain.value=.16;
    this.master.connect(lp);lp.connect(c.destination);lp.connect(delay);delay.connect(wet);wet.connect(c.destination);
    return true;
  },
  setVolume(value){
    this.volume=clamp(value,0,1);
    if(this.master&&this.on)this.master.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.05);
  },
  releaseChord(){
    const time=this.ctx.currentTime;
    for(const {o,g,l} of this.nodes){
      if(g.gain.cancelAndHoldAtTime)g.gain.cancelAndHoldAtTime(time);
      else g.gain.cancelScheduledValues(time);
      g.gain.setTargetAtTime(0,time,.055);
      o.stop(time+.24);l.stop(time+.24);
    }
    this.nodes=[];
  },
  mood(){
    if(!this.on||!this.ctx||this.lastMood===E)return;
    this.releaseChord();this.lastMood=E;
    const c=this.ctx,t=c.currentTime;
    E.chord.forEach((f,i)=>{
      const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();
      o.type=i%2?'triangle':'sine';o.frequency.value=f<180?f*2:f;o.detune.value=(i-1.5)*5;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.060,t+.65);
      l.frequency.value=.08+i*.05;lg.gain.value=.006;
      l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(this.master);
      o.onended=()=>{o.disconnect();g.disconnect();l.disconnect();lg.disconnect();};
      o.start();l.start();this.nodes.push({o,g,l});
    });
  },
  note(f,pan,vol){
    if(this.notes.size>=9)return;
    const c=this.ctx,t=c.currentTime,v=VOICE[emoKey]||VOICE.calm,o=c.createOscillator(),g=c.createGain();
    o.type=v[0];o.frequency.value=f;
    if(emoKey==='strange')o.detune.value=(Math.random()-.5)*60;
    const peak=vol*(v[0]==='square'?.32:1);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+v[1]);
    g.gain.exponentialRampToValueAtTime(.0008,t+v[1]+v[2]);
    o.connect(g);
    const p=c.createStereoPanner?.();
    if(p){p.pan.value=clamp(pan,-1,1);g.connect(p);p.connect(this.master);}
    else g.connect(this.master);
    this.notes.add(o);
    o.onended=()=>{this.notes.delete(o);o.disconnect();g.disconnect();p?.disconnect();};
    o.start(t);o.stop(t+v[1]+v[2]+.06);
  },
  pluck(x,y){
    if(!this.on)return;
    const t=this.ctx.currentTime;if(t-(this.lastPluck??-1)<.22)return;
    this.lastPluck=t;
    const sc=E.scale,f=sc[Math.floor(clamp(1-y,0,.999)*sc.length)]*(x>.5?1:.5);
    this.note(f,x*2-1,.21);
  },
  clearBloom(){this.timers.forEach(clearTimeout);this.timers=[];},
  bloom(){
    if(!this.on)return;
    this.clearBloom();
    let notes=E.scale.slice(0,5);
    const order=(VOICE[emoKey]||VOICE.calm)[3];
    if(order==='down')notes.reverse();
    else if(order==='shuffle')notes.sort(()=>Math.random()-.5);
    else if(order==='arch')notes=[notes[0],notes[2],notes[4],notes[2],notes[0]];
    const gap=order==='cluster'?55:order==='down'?190:120;
    this.timers=notes.map((f,i)=>setTimeout(()=>{if(this.on)this.note(f,i*.30-.6,.15);},i*gap));
  },
  tick(n){
    if(!this.on)return;
    const t=this.ctx.currentTime;if(t-(this.lastTick??-1)<.55)return;
    this.lastTick=t;const scale=E.scale;this.note(scale[n%scale.length],0,.065);
  },
  syncControl(){
    $('#btnSound').setAttribute('aria-pressed',String(this.on));$('#sndLab').textContent=tx(this.on?'soundOn':'sound');
  },
  toggle(){
    if(!this.on){
      if(!this.init()){toast(tx('noSound'));return;}
      this.on=true;clearTimeout(this.sleep);
      this.ctx.resume().catch(()=>{if(this.on){this.toggle();toast(tx('noSound'));}});
      this.setVolume(this.volume);this.mood();this.bloom();
    }else{
      this.on=false;
      this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.04);
      this.clearBloom();this.releaseChord();this.lastMood=null;
      this.sleep=setTimeout(()=>{if(!this.on)this.ctx.suspend().catch(()=>{});},520);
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
