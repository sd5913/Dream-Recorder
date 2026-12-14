'use strict';
const bgc=$('#bg'),bgx=bgc.getContext('2d');
const spaceTextures=new Map();
const par={x:0,y:0,tx:0,ty:0};
let bgTick=0;
addEventListener('pointermove',e=>{par.tx=e.clientX/innerWidth-.5;par.ty=e.clientY/innerHeight-.5;},{passive:true});
addEventListener('deviceorientation',e=>{
  if(e.gamma==null)return;
  par.tx=clamp(e.gamma/45,-1,1)*.5;par.ty=clamp((e.beta-45)/45,-1,1)*.5;
},{passive:true});

function spaceTexture(mood){
  if(spaceTextures.has(mood))return spaceTextures.get(mood);
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=720;
  const c=canvas.getContext('2d'),rnd=rng(20261115),hue=mood.hue;
  c.fillStyle='#050507';c.fillRect(0,0,960,720);
  c.save();c.translate(480,335);c.rotate(-.38);c.scale(1,.39);
  for(const [x,y,radius,shift,opacity] of [[-230,35,370,-9,.21],[12,-40,490,19,.18],[310,40,330,58,.23],[-30,125,280,-28,.10]]){
    const glow=c.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,`hsla(${hue+shift} 62% 56% / ${opacity})`);
    glow.addColorStop(.5,`hsla(${hue+shift} 52% 32% / ${opacity*.4})`);
    glow.addColorStop(1,'transparent');
    c.fillStyle=glow;c.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  c.restore();
  for(let i=0;i<500;i++){
    const x=rnd()*960,y=i<320?rnd()*720:335-(x-480)*.33+(rnd()+rnd()-1)*175;
    const alpha=.12+rnd()*.37,s=.45+rnd()*.9;
    c.fillStyle=`hsla(${hue+26} 53% 87% / ${alpha})`;c.fillRect(x,y,s,s);
  }
  const stars=Array.from({length:48},()=>({x:rnd(),y:rnd(),depth:.2+rnd()*.8,phase:rnd()*TAU}));
  const texture={canvas,stars};spaceTextures.set(mood,texture);
  return texture;
}

function paintDreamSpace(c,width,height,mood,time){
  if(width<=0||height<=0)return;
  const {canvas,stars}=spaceTexture(mood),motion=reduce?0:time;
  c.save();c.globalAlpha=1;
  c.drawImage(canvas,0,0,width,height);
  for(const star of stars){
    const shift=reduce?0:star.depth*24;
    const x=star.x*width-par.x*shift,y=star.y*height-par.y*shift;
    const alpha=(.52+.27*Math.sin(motion*.8+star.phase))*star.depth;
    c.fillStyle=`rgba(227,225,255,${alpha})`;
    const size=.6+star.depth*1.45;
    c.fillRect(x,y,size,size);
    if(star.depth>.93){
      c.fillStyle=`rgba(204,198,255,${alpha*.23})`;
      c.fillRect(x-3,y+.5,size+6,1);c.fillRect(x+.5,y-3,1,size+6);
    }
  }
  c.restore();
}
function sizeBg(){bgc.width=Math.round(W);bgc.height=Math.round(H);drawBg(true);}
function drawBg(force=false){
  if(!force&&(reduce||(bgTick++)%2))return;
  par.x+=(par.tx-par.x)*.09;par.y+=(par.ty-par.y)*.09;
  paintDreamSpace(bgx,bgc.width,bgc.height,E,T);
}
