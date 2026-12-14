'use strict';
/* ---------- main loop ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(.033,(now-last)/1000||.016);last=now;T+=dt;
  drawBg();
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${fontPx}px ${FONT}`;
  const entryOpen=!$('#entry').hidden;
  const RR=U*.3,tr=reduce?0:E.trem*U;
  const trail=ptr.trail;
  const tracking=trail?.length&&now-trail.at(-1).at<470&&typeof dreamTrailLight==='function';
  const shimmering=!reduce&&!entryOpen&&typeof dreamWordShimmer==='function';
  const offsets=!reduce&&!entryOpen&&typeof dreamSceneOffsets==='function'?dreamSceneOffsets(T,U,W):null;
  for(const p of parts){
    if(entryOpen&&!p.dim)continue;
    p.age+=dt;if(p.age<p.delay)continue;
    const a=p.age-p.delay,ease=Math.min(1,a/1.5),ke=E.k*(.12+.88*ease*ease),ce=E.c*(.55+.45*ease);
    const drift=wordDrift(p,T);
    const offset=offsets?.[p.cat];
    const tx=cx+p.ux*U+drift.x+(offset?.[0]||0)+(tr?(Math.random()-.5)*tr*2:0);
    const ty=cy+p.uy*U+drift.y+(offset?.[1]||0)+(tr?(Math.random()-.5)*tr*2:0);
    p.vx+=((tx-p.x)*ke-ce*p.vx)*dt;p.vy+=((ty-p.y)*ke-ce*p.vy)*dt;
    if(ptr.on){const dx=p.x-ptr.x,dy=p.y-ptr.y,d=Math.hypot(dx,dy);
      if(d<RR){const f=1-d/RR,f2=f*f,nx=dx/(d||1),ny=dy/(d||1);
        p.vx+=(nx*U*55+(-ny)*U*18)*f2*dt+ptr.vx*f2*.1*dt*60*.5;p.vy+=(ny*U*55+nx*U*18)*f2*dt+ptr.vy*f2*.1*dt*60*.5;p.va+=p.spin*f2*dt*30;}}
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    let da=p.ang+drift.a+(E.rainbow&&!reduce?Math.sin(T*.7+p.ph)*.025:0)-p.a;da=Math.atan2(Math.sin(da),Math.cos(da));
    p.va+=(da*38-p.va*7)*dt;p.a+=p.va*dt;
    const al=Math.min(1,a/.5);
    const c=Math.cos(p.a)*DPR,s=Math.sin(p.a)*DPR;
    ctx.setTransform(c,s,-s,c,p.x*DPR,p.y*DPR);
    const wave=shimmering&&!p.dim?dreamWordShimmer(p,T):0;
    ctx.globalAlpha=Math.min(1,al*(p.dim||1)*(p.opacity??1)*(1+wave*.18));ctx.fillStyle=p.css;ctx.fillText(p.t,0,0);
    const sweep=tracking&&!p.dim?dreamTrailLight(trail,p.x,p.y,now,U):0;
    if(wave||sweep)drawWordLight(ctx,p.t,al*(wave*.2+sweep*.83));
  }
  if(dying.length){
    for(const p of dying){p.fade-=dt*1.15;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.a+=p.va*dt+dt*p.spin*.2;
      if(p.fade<=0||p.age<p.delay)continue;
      const c=Math.cos(p.a)*DPR,s=Math.sin(p.a)*DPR;ctx.setTransform(c,s,-s,c,p.x*DPR,p.y*DPR);ctx.globalAlpha=p.fade*(p.dim||1)*(p.opacity??1);ctx.fillStyle=p.css;ctx.fillText(p.t,0,0);}
    dying=dying.filter(p=>p.fade>0);
  }
  ctx.globalAlpha=1;ctx.setTransform(DPR,0,0,DPR,0,0);
  if(ptr.on){ctx.fillStyle='#eee6f880';ctx.beginPath();ctx.arc(ptr.x,ptr.y,1.6,0,TAU);ctx.fill();}
  requestAnimationFrame(frame);
}
