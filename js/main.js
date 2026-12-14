'use strict';
function fitStudioDrawing(){
  if(!cur)return;
  resize();
  parts=spawn(buildList(cur),true);
}
let rt=0;
addEventListener('resize',()=>{
  clearTimeout(rt);
  rt=setTimeout(fitStudioDrawing,180);
});
const studioLayout=new ResizeObserver(()=>{
  if($('#entry').hidden&&document.body.dataset.page==='create')fitStudioDrawing();
});
studioLayout.observe($('#studioSurface'));
studioLayout.observe($('#dock'));

applyLang();resize();applyEmotion('calm');
window.__dream={commit:(t,e)=>commit(t,'test',e,true),ptr,get n(){return parts.length;},get cur(){return cur;},misses:missList};
commit(defaultDreamText(),'boot');
requestAnimationFrame(frame);
