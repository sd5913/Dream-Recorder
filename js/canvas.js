'use strict';
/* ---------- fonts / sizing ---------- */
function ensureFont(text){
  if(!document.fonts||!document.fonts.load)return Promise.resolve();
  return Promise.race([document.fonts.load('400 16px "Noto Sans SC"',text.slice(0,200)).catch(()=>{}),new Promise(r=>setTimeout(r,1200))]);
}
function drawingTop(){
  return $('#entry').hidden?0:$('#top').getBoundingClientRect().bottom;
}
function resize(){
  const surface=$('#studioSurface'),inStudio=$('#entry').hidden;
  DPR=Math.min(window.devicePixelRatio||1,2);W=inStudio?surface.clientWidth:innerWidth;H=inStudio?surface.clientHeight:innerHeight;
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);if(typeof sizeBg==='function')sizeBg();
  const top=drawingTop(),bot=H;
  cx=W/2;cy=(top+bot)/2;U=Math.max(60,Math.min(W*.96,bot-top)/2);
  fontPx=clamp(U*.042,7,12);
}
