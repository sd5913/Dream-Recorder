'use strict';
const bgc=$('#bg'),bgx=bgc.getContext('2d');
let spaceTexture;
const par={x:0,y:0,tx:0,ty:0};
let bgTick=0;
addEventListener('pointermove',e=>{par.tx=e.clientX/innerWidth-.5;par.ty=e.clientY/innerHeight-.5;},{passive:true});
addEventListener('deviceorientation',e=>{
  if(e.gamma==null)return;
  par.tx=clamp(e.gamma/45,-1,1)*.5;par.ty=clamp((e.beta-45)/45,-1,1)*.5;
},{passive:true});

function buildSpaceTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=720;
  const c=canvas.getContext('2d'),rnd=rng(20261115);
  c.fillStyle='#040406';c.fillRect(0,0,960,720);
  const clusters=[[122,180,154],[772,155,174],[835,505,212],[172,580,143],[593,630,114]];
  for(const [x,y,radius] of clusters){
    const glow=c.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,'rgba(116,123,144,.13)');
    glow.addColorStop(.48,'rgba(81,88,109,.068)');
    glow.addColorStop(1,'transparent');
    c.fillStyle=glow;c.fillRect(x-radius,y-radius,radius*2,radius*2);
    for(let i=0;i<135;i++){
      const angle=rnd()*TAU,distance=Math.sqrt(rnd())*radius;
      const px=x+Math.cos(angle)*distance,py=y+Math.sin(angle)*distance;
      const brightness=(1-distance/radius)*(.1+rnd()*.3);
      c.fillStyle=`rgba(205,210,226,${brightness})`;c.fillRect(px,py,.5+rnd()*.7,.7);
    }
  }
  for(let i=0;i<475;i++){
    const x=rnd()*960,y=rnd()*720,alpha=.08+rnd()*.43,size=.5+rnd()*.85;
    c.fillStyle=`rgba(222,225,237,${alpha})`;c.fillRect(x,y,size,size);
  }
  const halo=document.createElement('canvas');halo.width=halo.height=24;
  const h=halo.getContext('2d'),glow=h.createRadialGradient(12,12,0,12,12,12);
  glow.addColorStop(0,'rgba(232,236,250,.65)');
  glow.addColorStop(.22,'rgba(202,211,232,.18)');
  glow.addColorStop(1,'transparent');h.fillStyle=glow;h.fillRect(0,0,24,24);
  const stars=Array.from({length:52},()=>({x:rnd(),y:rnd(),depth:.2+rnd()*.8,phase:rnd()*TAU}));
  return {canvas,halo,stars};
}

function paintDreamSpace(c,width,height,time){
  if(width<=0||height<=0)return;
  spaceTexture||=buildSpaceTexture();
  const {canvas,halo,stars}=spaceTexture,motion=reduce?0:time;
  c.save();c.globalAlpha=1;
  c.drawImage(canvas,0,0,width,height);
  for(const star of stars){
    const shift=reduce?0:star.depth**2*32;
    const x=star.x*width-par.x*shift,y=star.y*height-par.y*shift;
    const alpha=(.52+.27*Math.sin(motion*.8+star.phase))*star.depth;
    c.fillStyle=`rgba(227,232,246,${alpha})`;
    const size=.6+star.depth*1.45;
    c.fillRect(x,y,size,size);
    if(star.depth>.93){
      c.globalAlpha=alpha*.8;c.drawImage(halo,x-9,y-9,20,20);c.globalAlpha=1;
    }
  }
  c.restore();
}
function sizeBg(){bgc.width=Math.round(W);bgc.height=Math.round(H);drawBg(true);}
function drawBg(force=false){
  if(!force&&(reduce||(bgTick++)%2))return;
  par.x+=(par.tx-par.x)*.09;par.y+=(par.ty-par.y)*.09;
  paintDreamSpace(bgx,bgc.width,bgc.height,T);
}
