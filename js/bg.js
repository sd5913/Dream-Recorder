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
  c.drawImage(makeNebulaTexture(),0,0,960,720);
  const clusters=[[122,180,154],[772,155,174],[835,505,212],[172,580,143],[593,630,114]];
  for(const [x,y,radius] of clusters){
    const glow=c.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,'rgba(116,123,144,.13)');
    glow.addColorStop(.48,'rgba(81,88,109,.068)');
    glow.addColorStop(1,'transparent');
    c.fillStyle=glow;c.fillRect(x-radius,y-radius,radius*2,radius*2);
    for(let i=0;i<190;i++){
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

function makeNebulaTexture(){
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;
  const c=canvas.getContext('2d'),frame=c.createImageData(320,240),pixels=frame.data;
  const rnd=rng(37810),side=64,noise=Float32Array.from({length:side*side},()=>rnd());
  function field(x,y){
    const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy;
    const sx=u*u*(3-2*u),sy=v*v*(3-2*v);
    const at=(dx,dy)=>noise[((iy+dy)&63)*side+((ix+dx)&63)];
    return mix(mix(at(0,0),at(1,0),sx),mix(at(0,1),at(1,1),sx),sy);
  }
  for(let y=0,i=0;y<240;y++)for(let x=0;x<320;x++,i+=4){
    const u=x/320,v=y/240,warp=field(u*8,v*8)*.24;
    const clouds=Math.exp(-(((u-.16)/.23)**2+((v-.27)/.18)**2))+
      Math.exp(-(((u-.84)/.21)**2+((v-.72)/.24)**2))*.9;
    const density=field((u+warp)*11,(v-warp)*12)*.59+field(u*32,v*32)*.29+field(u*65,v*65)*.12;
    const wisps=Math.max(0,density-.27)**1.35*clouds;
    pixels[i]=105;pixels[i+1]=109;pixels[i+2]=124;pixels[i+3]=Math.min(68,wisps*125);
  }
  c.putImageData(frame,0,0);return canvas;
}

function sampleDreamTrail(trail,x,y,now,start=false){
  const last=trail.at(-1);
  if(!start&&last&&(now-last.at<42||Math.hypot(x-last.x,y-last.y)<9))return;
  const connected=!start&&last&&now-last.at<140;
  trail.push({x,y,fromX:connected?last.x:x,fromY:connected?last.y:y,at:now});
  if(trail.length>5)trail.shift();
}

function dreamTrailLight(trail,x,y,now,reach){
  let light=0;
  const lifetime=reduce?220:470,radius=clamp(reach*.24,25,85);
  for(const point of trail){
    const age=(now-point.at)/lifetime;
    if(age>=1)continue;
    const dx=point.x-point.fromX,dy=point.y-point.fromY;
    const along=reduce?1:clamp(((x-point.fromX)*dx+(y-point.fromY)*dy)/(dx*dx+dy*dy||1),0,1);
    const distance=Math.hypot(x-point.fromX-dx*along,y-point.fromY-dy*along);
    light=Math.max(light,Math.max(0,1-distance/radius)**2*(1-Math.max(0,age)));
  }
  return light;
}

function dreamWordShimmer(word,time){
  const crest=.5+.5*Math.sin(time*.86-word.ux*3.3+word.uy*2.8);
  return crest**3*(.7+.3*Math.sin(time*.38+word.ph));
}

function dreamSceneOffsets(time,scale,width){
  const vertical=clamp(scale*.014,1.5,4);
  const horizontal=Math.min(vertical*.7,width*.006);
  const drift=time*.58;
  return {
    sky:[horizontal*Math.sin(drift*1.24),vertical*.58*Math.sin(drift*.88+.35)],
    hero:[horizontal*.34*Math.sin(drift*.77),vertical*Math.sin(drift*1.34)],
    ground:[horizontal*.61*Math.sin(drift*1.75+.6),vertical*.27*Math.sin(drift*1.75-1)],
  };
}

function drawWordLight(c,text,alpha){
  if(alpha<.035)return;
  c.globalAlpha=alpha*.54;c.fillStyle='#f1f4ff';c.fillText(text,0,0);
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
