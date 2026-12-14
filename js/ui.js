'use strict';
/* ---------- UI wiring ---------- */
let tt=0;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2400);}
function clearSavedDream(){$('#studioSaved').hidden=true;$('#studioSavedPublish').replaceChildren();$('#studioSavedAnalysis').onclick=null;}
$('#studioSavedDismiss').onclick=clearSavedDream;
function showSavedDream(dream){
  $('#studioSavedDetail').href='#archive/'+encodeURIComponent(dream.id);
  const analysis=$('#studioSavedAnalysis');
  analysis.hidden=!cloudUser;
  analysis.onclick=cloudUser?()=>openDreamAnalysisFor(dream):null;
  const publish=$('#studioSavedPublish');publish.replaceChildren();
  addCommunityPublishAction(publish,dream,()=>tx('shareSavedDream'));
  $('#studioSaved').hidden=false;
}
/* Options hold translated text, so they are rebuilt whenever the language changes. */
function buildChrome(){
  const moods=$('#moodChoice');
  moods.replaceChildren(new Option(tx('autoMood'),''),...Object.keys(EMO).map(key=>new Option(emoName(key),key)));
  moods.value=userEmo||'';
  renderSampleChoices();
}
let sampleChoices=[];
function renderSampleChoices(){
  const group=(label,options)=>{
    const element=document.createElement('optgroup');element.label=label;
    for(const item of options){
      const index=sampleChoices.push(item)-1;
      element.append(new Option(item.title,String(index)));
    }
    return element;
  };
  sampleChoices=[];
  const examples=tx('samplesList').map(([title,text])=>({title,text}));
  if(typeof studioExamples!=='undefined')examples.push(...studioExamples());
  const select=$('#sampleChoice');
  select.replaceChildren(new Option(tx('sampleChoice'),''),group(tx('samples'),examples));
  const saved=archiveEntries().filter(item=>!item._preset);
  if(saved.length)select.append(group(tx('archTitle'),saved.map(item=>({...item,title:archiveEntryTitle(item)}))));
}
$('#sampleChoice').onchange=event=>{
  if(!event.target.value)return;
  const chosen=sampleChoices[Number(event.target.value)];event.target.value='';
  if(!chosen)return;
  clearTimeout(liveT);inp.value=chosen.text;autosize();userEmo=chosen.emo||null;
  $('#moodChoice').value=userEmo||'';commit(chosen.text,'sample');
};
$('#moodChoice').onchange=event=>{
  userEmo=event.target.value||null;
  applyEmotion(userEmo||(cur?detectEmotion(cur.text):'calm'));
};
const inp=$('#inp');
const studioOptions=$('#studioOptions');
Object.assign(STR.zh,{studioOptions:'情绪和示例'});
Object.assign(STR.en,{studioOptions:'Mood and examples'});
studioOptions.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&studioOptions.open){studioOptions.open=false;studioOptions.querySelector('summary').focus();}
});
document.addEventListener('pointerdown',event=>{
  if(!studioOptions.contains(event.target))studioOptions.open=false;
});
function autosize(){inp.style.height='auto';inp.style.height=Math.min(96,inp.scrollHeight)+'px';}
inp.addEventListener('input',autosize);
/* draw while typing: shortly after the last keystroke the picture follows the text (not while an input method is still composing) */
let liveT=0,composing=false;
function liveSoon(){clearTimeout(liveT);if(composing)return;
  liveT=setTimeout(()=>{const t=inp.value.trim();if(t.length>=2&&(!cur||t!==cur.text))commit(t,'live');},450);}
inp.addEventListener('compositionstart',()=>{composing=true;clearTimeout(liveT);});
inp.addEventListener('compositionend',()=>{composing=false;liveSoon();});
inp.addEventListener('input',liveSoon);
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#form').requestSubmit();}});
$('#form').addEventListener('submit',async e=>{
  e.preventDefault();const text=inp.value.trim(),go=$('#go'),samples=$('#sampleChoice');
  if(!text||go.disabled)return;
  clearTimeout(liveT);go.disabled=samples.disabled=inp.readOnly=true;inp.blur();
  try{if(await commit(text,'user')){inp.value='';autosize();}}
  finally{go.disabled=samples.disabled=inp.readOnly=false;}
});
$('#archClose').onclick=()=>location.hash='create';
$('#btnSound').onclick=()=>Snd.toggle();
$('#btnStudioSound').onclick=()=>Snd.toggle();
$('#btnLang').onclick=()=>setLang(LANG==='en'?'zh':'en');
$('#btnSave').onclick=()=>{if(typeof exportPNG==='function')exportPNG();};
$('#viewSky').onclick=()=>setSkyView('sky');$('#viewList').onclick=()=>setSkyView('list');

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
if(SR){$('#mic').hidden=false;$('#mic').onclick=()=>{
  if(rec){rec.stop();return;}
  try{rec=new SR();}catch(e){toast(tx('micErr'));return;}
  rec.lang=tx('micLang');rec.interimResults=true;rec.continuous=true;
  let base=inp.value;
  rec.onresult=ev=>{let s='';for(let i=0;i<ev.results.length;i++)s+=ev.results[i][0].transcript;inp.value=(base?base+' ':'')+s;autosize();liveSoon();};
  rec.onerror=()=>toast(tx('micErr2'));
  rec.onend=()=>{rec=null;$('#mic').setAttribute('aria-pressed','false');if(inp.value.trim())$('#form').requestSubmit();};
  $('#mic').setAttribute('aria-pressed','true');try{rec.start();}catch(e){rec=null;$('#mic').setAttribute('aria-pressed','false');toast(tx('micErr2'));}
};}
