'use strict';
/* ---------- archive ---------- */
const KEY='dream-recorder-v1',LEGACY_KEY='dream-recorder-demo-v1';let archive=[],legacyArchive=[],archiveExamples=[];
let archiveListFilter='all';
try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');archive=Array.isArray(a)?a.filter(a=>a&&typeof a.text==='string'&&a.text.trim()).slice(0,24):[];}catch(e){archive=[];}
try{const a=JSON.parse(localStorage.getItem(LEGACY_KEY)||'[]');legacyArchive=Array.isArray(a)?a.filter(a=>a&&typeof a.text==='string'&&a.text.trim()):[];}catch(e){}
function archiveEntries(){
  if(typeof classroomActive!=='undefined'&&classroomActive)return classroomArchive.concat(archiveExamples);
  const entries=archive.slice(),ids=new Set(entries.map(a=>a.id));
  for(const a of (typeof cloudUser!=='undefined'&&cloudUser?[]:legacyArchive))if(!ids.has(a.id)){entries.push({...a,_legacy:true});ids.add(a.id);}
  const present=new Set(entries.map(a=>a.text+'\n'+a.emo));
  return entries.concat(archiveExamples.filter(a=>!present.has(a.text+'\n'+a.emo)));
}
function removeArchiveEntry(a){
  if(a._preset)return false;
  if(typeof classroomActive!=='undefined'&&classroomActive){classroomArchive=classroomArchive.filter(entry=>entry.id!==a.id);return true;}
  if(a._legacy){const next=legacyArchive.filter(z=>z.id!==a.id);try{localStorage.setItem(LEGACY_KEY,JSON.stringify(next));legacyArchive=next;return true;}catch(e){toast(tx('delFail'));return false;}}
  if(!persist(archive.filter(z=>z.id!==a.id))){toast(tx('delFail'));return false;}return true;
}
/* Commit to memory only after storage succeeds. Retry without thumbnails on quota pressure. */
function persist(next=archive){
  const storageKey=typeof cloudUser!=='undefined'&&cloudUser?'dream-recorder-user-'+cloudUser.id:KEY;
  try{localStorage.setItem(storageKey,JSON.stringify(next));archive=next;if(typeof queueCloudSync==='function')queueCloudSync(next);return 'saved';}catch(e){}
  const lean=next.map(a=>({...a,thumb:''}));
  try{localStorage.setItem(storageKey,JSON.stringify(lean));archive=lean;if(typeof queueCloudSync==='function')queueCloudSync(lean);return 'savedTrim';}catch(e){return null;}
}
function drawArchiveFrame(canvas,words,fontRatio){
  const c=canvas.getContext('2d'),{width,height}=canvas;
  const glow=c.createRadialGradient(width*.48,height*.45,0,width*.48,height*.45,width*.55);
  glow.addColorStop(0,'#242039');glow.addColorStop(1,'#131122');
  c.fillStyle=glow;c.fillRect(0,0,width,height);
  if(!words.length)return;
  c.font=`${fontRatio*100}px ${FONT}`;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const word of words){
    const halfWidth=c.measureText(word.t).width/200,halfHeight=fontRatio*.6;
    const cos=Math.abs(Math.cos(word.ang)),sin=Math.abs(Math.sin(word.ang));
    const dx=halfWidth*cos+halfHeight*sin,dy=halfWidth*sin+halfHeight*cos;
    left=Math.min(left,word.ux-dx);right=Math.max(right,word.ux+dx);
    top=Math.min(top,word.uy-dy);bottom=Math.max(bottom,word.uy+dy);
  }
  const scale=Math.min(width*.86/(right-left),height*.83/(bottom-top),height*.9);
  const x0=(width-(left+right)*scale)/2,y0=(height-(top+bottom)*scale)/2;
  c.font=`${fontRatio*scale}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';
  for(const word of words){
    c.save();c.translate(x0+word.ux*scale,y0+word.uy*scale);c.rotate(word.ang);
    c.globalAlpha=word.opacity*(word.dim||1);c.fillStyle=word.css;c.fillText(word.t,0,0);c.restore();
  }
}
function snap(words=parts,fontRatio=fontPx/U){
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;
  try{drawArchiveFrame(canvas,words,fontRatio);return canvas.toDataURL('image/jpeg',.86);}catch{return '';}
}
function save(text,emo,onSaved){
  const shape=typeof dreamShape==='function'?dreamShape():null;
  const item={id:Date.now()+'-'+Math.random().toString(36).slice(2,8),text,emo,ts:Date.now(),thumb:snap(),thumbVersion:2,shape};
  if(typeof classroomActive!=='undefined'&&classroomActive){classroomArchive=[item,...classroomArchive].slice(0,24);renderArchive();if(onSaved)onSaved(item);else toast(tx('saved'));return true;}
  const next=[item,...archive].slice(0,24);
  const result=persist(next);if(!result){toast(tx('saveFail'));return false;}
  renderArchive();if(onSaved)onSaved(archive[0]);
  if(!onSaved||result!=='saved')toast(tx(result));
  return true;
}
const pad2=n=>String(n).padStart(2,'0');
function archiveDreamTitle(text){return text.trim().split(/[。！？!?\n]/u)[0].slice(0,45)||text.trim().slice(0,45);}
function archiveEntryTitle(entry){return typeof entry.title==='string'&&entry.title.trim()||archiveDreamTitle(entry.text);}
function updateArchiveEntry(entry,changes){
  if(entry._preset)return false;
  const demo=typeof classroomActive!=='undefined'&&classroomActive;
  const records=demo?classroomArchive:entry._legacy?legacyArchive:archive;
  if(!records.some(record=>record.id===entry.id))return false;
  const next=records.map(record=>record.id===entry.id?{...record,...changes}:record);
  if(demo)classroomArchive=next;
  else if(entry._legacy){
    try{localStorage.setItem(LEGACY_KEY,JSON.stringify(next));legacyArchive=next;}
    catch{return false;}
  }else if(!persist(next))return false;
  renderArchive();
  return true;
}
function renderArchive(){
  const entries=archiveEntries();$('#archN').textContent=entries.length;
  if(typeof updateCommunityPublishControls==='function')updateCommunityPublishControls();
  const g=$('#grid');
  if(typeof drawCommunityCover==='function'){
    for(const canvas of g.querySelectorAll('canvas'))communityCoverObserver.unobserve(canvas);
  }
  g.textContent='';
  const visibleEntries=archiveListFilter==='mine'?entries.filter(entry=>!entry._preset):entries;
  if(!visibleEntries.length){const d=document.createElement('p');d.className='empty';d.textContent=tx(archiveListFilter==='mine'?'noPersonalDreams':'empty');g.append(d);}
  const dateFormat=new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'medium'});
  visibleEntries.forEach(a=>{
    const w=document.createElement('article');w.className='archive-card';
    const b=document.createElement('a');b.className='archive-card-open';b.href='#archive/'+encodeURIComponent(a.id);
    const art=document.createElement('span');art.className='archive-card-art';
    if(a.thumbVersion===2&&a.thumb){const im=document.createElement('img');im.src=a.thumb;im.alt='';im.loading='lazy';art.append(im);}
    else if(typeof observeDreamCover==='function'){
      const canvas=document.createElement('canvas');observeDreamCover(canvas,a.text,a.emo,true);art.append(canvas);
    }
    const body=document.createElement('span');body.className='archive-card-body';
    const savedAt=new Date(Number.isFinite(a.ts)?a.ts:NaN);
    const hasDate=!a._preset&&Number.isFinite(savedAt.getTime());
    const m=document.createElement('span');m.className='archive-card-meta';
    const date=document.createElement(hasDate?'time':'span');date.className='archive-card-date';
    if(hasDate){date.dateTime=savedAt.toISOString();date.textContent=dateFormat.format(savedAt);}
    else date.textContent=tx(a._preset?'skyExample':'archiveUndated');
    const mood=document.createElement('span');mood.className='archive-card-mood';mood.textContent=emoName(a.emo||'calm');
    m.append(date,mood);
    const title=document.createElement('strong');title.className='card-title';title.textContent=archiveEntryTitle(a);
    body.append(title,m);
    b.append(art,body);
    const x=document.createElement('button');x.className='del';x.textContent='×';x.setAttribute('aria-label',tx('del'));
    x.onclick=()=>{if(removeArchiveEntry(a))renderArchive();};
    w.append(b);
    if(!a._preset){
      const actions=document.createElement('div');actions.className='archive-card-actions';
      addArchiveDreamActions(actions,a);
      actions.append(x);w.append(actions);
    }
    g.append(w);});
  if(typeof renderSampleChoices==='function')renderSampleChoices();
}
function openArchive(){$('#arch').hidden=false;setSkyView(skyView);}
function closeArchive(){$('#arch').hidden=true;stopSky();}
