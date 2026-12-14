'use strict';

Object.assign(STR.zh, {
  communityDetail: '社区梦境', communityBack: '返回社区', communityShare: '复制链接',
  communityShareLink: '可分享的梦境链接', communityCopied: '链接已复制。',
  communityCopyManually: '选中链接后可手动复制。', communityDreamLoading: '正在加载梦境…',
  communityDreamMissing: '这篇梦境已撤回或不存在。', communityDreamUnavailable: '暂时无法读取这篇梦境。',
  communityPictureHint: '滑动或拖动画面，也可以按空格拨动文字。'
});
Object.assign(STR.en, {
  communityDetail: 'Community dream', communityBack: 'Back to community', communityShare: 'Copy link',
  communityShareLink: 'Shareable dream link', communityCopied: 'Link copied.',
  communityCopyManually: 'Copy the selected link to share it.', communityDreamLoading: 'Loading dream…',
  communityDreamMissing: 'This dream was withdrawn or does not exist.', communityDreamUnavailable: 'This dream could not be loaded.',
  communityPictureHint: 'Move through the image or press Space to stir the words.'
});

const communityDream = $('#communityDream');
const communityDreamCanvas = $('#communityDreamCanvas');
const communityDreamContext = communityDreamCanvas.getContext('2d');
const communityDreamContent = $('#communityDreamContent');
const communityDreamShare = $('#communityDreamShare');
const communityDreamLink = $('#communityDreamLink');
const communityDreamShareStatus = $('#communityDreamShareStatus');
const communityDreamStatus = $('#communityDreamStatus');
const communityDreamTitle = $('#communityDreamTitle');
const communityDreamPrefix = '#community/';
let communityDreamRequest, communityDreamFrame = 0;
let communityDreamParts = [], communityDreamWidth = 0, communityDreamHeight = 0, communityDreamScale = 1;
let communityDreamCentreX=0,communityDreamCentreY=0;
let communityDreamLast = 0;
let communityDreamMood = 'calm';
const detailTrail=[];
let detailSceneOffsets=null;
let activeDreamRoute = '';
let pictureRevision=0,dreamEditEntry=null,dreamEditTimer;

Object.assign(STR.zh,{dreamElements:'画面元素',dreamKeywords:'识别关键词',dreamKeywordEmpty:'没有匹配到具体关键词。',dreamEditTitle:'标题',dreamTitleOptional:'留空时使用梦境的第一句',dreamEditDescription:'梦境描述',saveDreamChanges:'保存修改',cancelDreamEdit:'取消',editDreamPage:'编辑梦境',backDreamDetail:'返回梦境详情',dreamEditSaved:'梦境已更新',dreamEditEmpty:'请输入梦境描述。',useDreamExample:'用这个示例创作'});
Object.assign(STR.en,{dreamElements:'Scene elements',dreamKeywords:'Recognised words',dreamKeywordEmpty:'No specific words matched.',dreamEditTitle:'Title',dreamTitleOptional:'Leave blank to use the first sentence',dreamEditDescription:'Dream description',saveDreamChanges:'Save changes',cancelDreamEdit:'Cancel',editDreamPage:'Edit dream',backDreamDetail:'Back to dream details',dreamEditSaved:'Dream updated',dreamEditEmpty:'Enter your dream description.',useDreamExample:'Create from this example'});

function setCommunityDreamMessage(node, key) {
  if (key) node.dataset.i18n = key;
  else delete node.dataset.i18n;
  node.textContent = key ? tx(key) : '';
}

function sizeCommunityDream() {
  if (communityDreamContent.hidden) return;
  const { width, height } = communityDreamCanvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio || 1, 2);
  communityDreamWidth = width;
  communityDreamHeight = height;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const part of communityDreamParts){
    const halfWord=Math.min(part.t.length,24)*.015;
    left=Math.min(left,part.ux-halfWord);right=Math.max(right,part.ux+halfWord);
    top=Math.min(top,part.uy-.08);bottom=Math.max(bottom,part.uy+.08);
  }
  if(!communityDreamParts.length)left=right=top=bottom=0;
  communityDreamScale=Math.min(width*.88/Math.max(1,right-left),height*.86/Math.max(1,bottom-top));
  communityDreamCentreX=(width-(left+right)*communityDreamScale)/2;
  communityDreamCentreY=(height-(top+bottom)*communityDreamScale)/2;
  communityDreamCanvas.width = Math.round(width * ratio);
  communityDreamCanvas.height = Math.round(height * ratio);
  communityDreamContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  communityDreamContext.textAlign = 'center';
  communityDreamContext.textBaseline = 'middle';
  communityDreamContext.font = `${clamp(communityDreamScale*.040,6,14)}px ${FONT}`;
}
new ResizeObserver(sizeCommunityDream).observe(communityDreamCanvas);

function drawCommunityDream(now) {
  const context = communityDreamContext;
  const dt = Math.min(.033, (now - communityDreamLast) / 1000);
  const reduced = reduce;
  communityDreamLast = now;
  if(typeof paintDreamSpace==='function')paintDreamSpace(context,communityDreamWidth,communityDreamHeight,now/1000);
  else context.clearRect(0,0,communityDreamWidth,communityDreamHeight);
  const tracking=detailTrail.length&&now-detailTrail.at(-1).at<470&&typeof dreamTrailLight==='function';
  const shimmering=!reduced&&typeof dreamWordShimmer==='function';
  detailSceneOffsets=!reduced&&typeof dreamSceneOffsets==='function'
    ?dreamSceneOffsets(now/1000,communityDreamScale,communityDreamWidth):null;
  for (const particle of communityDreamParts) {
    particle.vx = (particle.vx - particle.dx * 32 * dt) * Math.exp(-7 * dt);
    particle.vy = (particle.vy - particle.dy * 32 * dt) * Math.exp(-7 * dt);
    particle.dx += particle.vx * dt;
    particle.dy += particle.vy * dt;

    const offset=detailSceneOffsets?.[particle.cat];
    const x=communityDreamCentreX+particle.ux*communityDreamScale+particle.dx+(offset?.[0]||0);
    const y=communityDreamCentreY+particle.uy*communityDreamScale+particle.dy+(offset?.[1]||0);
    const drift = reduced ? 0 : Math.sin(now * .0008 + particle.ph) * 1.2;
    context.save();
    const layer=particle.cat==='sky'?.35:particle.cat==='ground'?.65:1;
    const depth=reduced?0:layer*6;
    context.translate(x + drift - par.x*depth, y + drift*.5 - par.y*depth);
    context.rotate(particle.ang);
    const wave=shimmering?dreamWordShimmer(particle,now/1000):0;
    context.globalAlpha = Math.min(1,particle.opacity*(.98+layer*.24+wave*.18));
    context.fillStyle = particle.css;
    context.fillText(particle.t, 0, 0);
    const sweep=tracking?dreamTrailLight(detailTrail,x,y,now,communityDreamScale):0;
    if(wave||sweep)drawWordLight(context,particle.t,wave*.2+sweep*.83);
    context.restore();
  }
  communityDreamFrame = requestAnimationFrame(drawCommunityDream);
}

function stirCommunityDream(x, y, start=false) {
  const range = Math.max(26, communityDreamScale * .33);
  let hit=false;
  for (const particle of communityDreamParts) {
    const offset=detailSceneOffsets?.[particle.cat];
    const dx=communityDreamCentreX+particle.ux*communityDreamScale+particle.dx+(offset?.[0]||0)-x;
    const dy=communityDreamCentreY+particle.uy*communityDreamScale+particle.dy+(offset?.[1]||0)-y;
    const distance = Math.hypot(dx, dy);
    if(distance<=Math.max(14,communityDreamScale*.085))hit=true;
    if (distance >= range) continue;
    const strength = (1 - distance / range) * (reduce ? 24 : 78);
    particle.vx = clamp(particle.vx + Math.cos(Math.atan2(dy, dx)) * strength, -170, 170);
    particle.vy = clamp(particle.vy + Math.sin(Math.atan2(dy, dx)) * strength, -170, 170);
  }
  if(communityDreamParts.length&&typeof sampleDreamTrail==='function')sampleDreamTrail(detailTrail,x,y,performance.now(),start);
  if(hit&&communityDreamWidth&&communityDreamHeight)Snd.pluck(x/communityDreamWidth,y/communityDreamHeight,communityDreamMood);
}

function stirFromPointer(event) {
  const rect = communityDreamCanvas.getBoundingClientRect();
  stirCommunityDream(event.clientX - rect.left, event.clientY - rect.top,event.type==='pointerdown');
}
communityDreamCanvas.addEventListener('pointerdown', stirFromPointer);
communityDreamCanvas.addEventListener('pointermove', stirFromPointer);
communityDreamCanvas.addEventListener('keydown', event => {
  if (event.key !== ' ' && event.key !== 'Enter') return;
  event.preventDefault();
  const point = communityDreamParts[Math.floor(communityDreamParts.length / 2)];
  if(point){
    const offset=detailSceneOffsets?.[point.cat];
    stirCommunityDream(communityDreamCentreX+point.ux*communityDreamScale+(offset?.[0]||0),
      communityDreamCentreY+point.uy*communityDreamScale+(offset?.[1]||0),true);
  }
});

function stopCommunityDreamPicture() {
  cancelAnimationFrame(communityDreamFrame);
  communityDreamParts = [];
  detailTrail.length=0;
  detailSceneOffsets=null;
}

function beginDreamRoute(route, isPrivate) {
  activeDreamRoute = route;
  communityDreamRequest?.abort();
  stopCommunityDreamPicture();
  Snd.setScene(null);
  clearTimeout(dreamEditTimer);
  dreamEditEntry=null;
  const request = new AbortController();
  communityDreamRequest = request;
  communityDream.setAttribute('aria-label', tx(isPrivate?'privateDream':'communityDetail'));
  communityDream.removeAttribute('aria-labelledby');
  communityDreamContent.hidden = communityDreamShare.hidden = communityDreamLink.hidden = true;
  $('#communityDreamBody').hidden=false;
  $('#communityDreamCaption').hidden=true;
  $('#privateDreamActions').hidden = true;
  $('#privateDreamEdit').hidden=true;
  $('#dreamKeywords').hidden=$('#dreamEditForm').hidden=true;
  const keywords=$('#dreamKeywords');
  if(isPrivate)$('#privateDreamActions').after(keywords);
  else communityDream.querySelector('.dream-detail-visual').append(keywords);
  $('#communityReactions').hidden = true;
  $('#dreamTagsPanel').hidden=$('#dreamAnalysisPanel').hidden=true;
  $('#dreamFortunePanel').hidden=true;
  const back=$('#communityDreamBack');
  back.dataset.i18n=isPrivate?'backArchive':route===archivePublishedRoute?'backPublished':'communityBack';
  back.textContent=tx(back.dataset.i18n);
  setCommunityDreamMessage(communityDreamShareStatus, '');
  setCommunityDreamMessage(communityDreamStatus, 'communityDreamLoading');
  communityDream.scrollTop = 0;
  communityDream.hidden = false;
  communityDream.dataset.view=isPrivate?'private':'public';
  return request;
}

async function showDreamPicture(text, mood, request) {
  const revision=++pictureRevision;
  await ensureFont(text);
  if(request.signal.aborted||revision!==pictureRevision)return;
  stopCommunityDreamPicture();
  communityDreamMood=EMO[mood]?mood:'calm';
  Snd.setScene(communityDreamMood);
  communityDreamParts = exampleWords(text, communityDreamMood, 800)
    .map(part => ({ ...part, dx: 0, dy: 0, vx: 0, vy: 0 }));
  sizeCommunityDream();
  communityDreamLast = performance.now();
  communityDreamFrame = requestAnimationFrame(drawCommunityDream);
}

function dreamKeywords(parts){return [...new Set(parts.hits.flatMap(hit=>hit.words))].slice(0,12);}
function showDreamKeywords(text,mood){
  const parts=detectScenes(text,mood,unmatchedTokens(tokenize(text)));
  const make=(label)=>{
    const item=document.createElement('li');
    item.textContent=label;return item;
  };
  const words=dreamKeywords(parts);
  $('#dreamElementList').replaceChildren(...parts.map(name=>make(sceneName(name))));
  $('#dreamKeywordList').replaceChildren(...words.map(make));
  $('#dreamKeywordEmpty').hidden=words.length>0;
  $('#dreamKeywords').hidden=false;
}

async function openCommunityDream(id) {
  const request=beginDreamRoute('community/'+id,false);
  try {
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) {
      setCommunityDreamMessage(communityDreamStatus, 'communityDreamMissing');
      return;
    }
    const response = await communityFetch('/api/community/' + encodeURIComponent(id), {
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)])
    });
    if (request.signal.aborted) return;
    if (response.status === 404) {
      setCommunityDreamMessage(communityDreamStatus, 'communityDreamMissing');
      return;
    }
    if (!response.ok) throw new Error('Community dream unavailable');
    const { post, engagement } = await response.json();
    if (request.signal.aborted) return;

    communityDreamTitle.textContent = post.title;
    const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium' }).format(post.createdAt);
    const author = post.displayName || (LANG === 'en' ? 'Anonymous' : '匿名');
    $('#communityDreamMood').textContent=emoName(post.mood);
    $('#communityDreamMeta').textContent = [author,date].join(' · ');
    $('#communityDreamText').textContent = post.text;
    $('#communityDreamText').hidden=post.showText===false;
    $('#communityDreamBody').hidden=post.showText===false;
    $('#communityDreamCaptionText').textContent=post.caption||'';
    $('#communityDreamCaption').hidden=!post.caption;
    if(post.showKeywords??(post.showText!==false))showDreamKeywords(post.text,EMO[post.mood]?post.mood:'calm');
    $('#communityDreamBodyTitle').dataset.i18n='aboutDream';
    $('#communityDreamBodyTitle').textContent=tx('aboutDream');
    communityDream.setAttribute('aria-labelledby', 'communityDreamTitle');
    communityDreamContent.hidden = communityDreamShare.hidden = false;
    setCommunityDreamMessage(communityDreamStatus, '');

    renderCommunityReactions(id,engagement,request.signal);
    await showDreamPicture(post.text,post.mood,request);
  } catch {
    if (!request.signal.aborted) setCommunityDreamMessage(communityDreamStatus, 'communityDreamUnavailable');
  }
}

function renderPrivateDreamRoute(key) {
  if(activeDreamRoute==='archive/'+key&&!communityDream.hidden)return;
  const request=beginDreamRoute('archive/'+key,true);
  const editing=key.endsWith('/edit');
  let id;
  try{id=decodeURIComponent(editing?key.slice(0,-5):key);}catch{}
  const entry=archiveEntries().find(item=>item.id===id);
  if(!entry){setCommunityDreamMessage(communityDreamStatus,'communityDreamMissing');return;}
  if(editing&&!entry._preset){
    openDreamEditor(entry,request);
    return;
  }
  communityDreamTitle.textContent=archiveEntryTitle(entry);
  $('#communityDreamMood').textContent=emoName(entry.emo||'calm');
  const date=new Date(Number.isFinite(entry.ts)?entry.ts:NaN);
  $('#communityDreamMeta').textContent=entry._preset?tx('samples'):Number.isFinite(date.getTime())?
    new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'medium'}).format(date):tx('archiveUndated');
  $('#communityDreamText').textContent=entry.text;
  const tags=normaliseDreamTags(entry.tags),tagList=$('#dreamTagList');
  tagList.replaceChildren(...tags.map(tag=>{const li=document.createElement('li');li.textContent=tag;return li;}));
  $('#dreamTagsPanel').hidden=!tags.length;
  $('#dreamFortunePanel').hidden=Boolean(entry._preset)||!(entry.fortune?.version===1&&Object.hasOwn(EMO,entry.fortune.mood));
  $('#openDreamFortune').onclick=()=>openDreamFortune(entry);
  $('#dreamAnalysisPanel').hidden=Boolean(entry._preset||!cloudUser);
  if(!entry._preset&&cloudUser)prepareDreamAnalysis(entry);
  $('#communityDreamText').hidden=false;
  $('#communityDreamBodyTitle').dataset.i18n='dreamOriginal';
  $('#communityDreamBodyTitle').textContent=tx('dreamOriginal');
  communityDream.setAttribute('aria-labelledby','communityDreamTitle');
  communityDreamContent.hidden=$('#privateDreamActions').hidden=false;
  setCommunityDreamMessage(communityDreamStatus,'');
  showDreamKeywords(entry.text,EMO[entry.emo]?entry.emo:'calm');
  const publish=$('#privateDreamPublish');
  publish.replaceChildren();
  addCommunityPublishAction(publish,entry);
  const edit=$('#privateDreamEdit');
  edit.hidden=false;
  edit.dataset.i18n=entry._preset?'useDreamExample':'editDreamPage';
  edit.textContent=tx(edit.dataset.i18n);
  edit.onclick=()=>{
    if(!entry._preset){location.hash='archive/'+encodeURIComponent(entry.id)+'/edit';return;}
    $('#inp').value=entry.text;autosize();location.hash='create';commit(entry.text,'archive',entry.emo);
  };
  $('#privateDreamExport').onclick=()=>{
    const image=document.createElement('canvas');
    image.width=communityDreamCanvas.width;image.height=communityDreamCanvas.height;
    const context=image.getContext('2d');context.fillStyle='#090a11';context.fillRect(0,0,image.width,image.height);
    context.drawImage(communityDreamCanvas,0,0);
    const link=document.createElement('a');link.download='dream-recorder.png';link.href=image.toDataURL('image/png');link.click();
  };
  showDreamPicture(entry.text,entry.emo,request).catch(()=>{
    if(!request.signal.aborted)setCommunityDreamMessage(communityDreamStatus,'communityDreamUnavailable');
  });
}

function renderDreamEditMoods(value){
  const mood=$('#dreamEditMood');
  mood.replaceChildren(new Option(tx('autoMood'),''),...Object.keys(EMO).map(key=>new Option(emoName(key),key)));
  mood.value=value;
}

function previewDreamEdit(request){
  const text=$('#dreamEditText').value.trim();
  if(!text){
    pictureRevision++;
    stopCommunityDreamPicture();
    communityDreamContext.clearRect(0,0,communityDreamWidth,communityDreamHeight);
    $('#dreamKeywords').hidden=true;
    Snd.setScene(null);
    return;
  }
  const mood=$('#dreamEditMood').value||detectEmotion(text);
  showDreamKeywords(text,mood);
  $('#communityDreamMood').textContent=emoName(mood);
  showDreamPicture(text,mood,request).catch(()=>{
    if(!request.signal.aborted)setCommunityDreamMessage(communityDreamStatus,'communityDreamUnavailable');
  });
}

function refreshDreamEditLanguage(){
  if(!dreamEditEntry)return false;
  communityDreamTitle.textContent=tx('editDreamPage');
  renderDreamEditMoods($('#dreamEditMood').value);
  previewDreamEdit(communityDreamRequest);
  return true;
}

function openDreamEditor(entry,request){
  dreamEditEntry=entry;
  communityDream.dataset.view='edit';
  communityDream.setAttribute('aria-labelledby','communityDreamTitle');
  const back=$('#communityDreamBack');
  back.dataset.i18n='backDreamDetail';back.textContent=tx('backDreamDetail');
  communityDreamTitle.textContent=tx('editDreamPage');
  $('#communityDreamMeta').textContent=archiveEntryTitle(entry);
  $('#communityDreamBody').hidden=true;
  $('#dreamEditTitle').value=entry.title||'';
  $('#dreamEditTags').value=normaliseDreamTags(entry.tags).join(', ');
  $('#dreamEditText').value=entry.text;
  $('#dreamEditStatus').textContent='';
  renderDreamEditMoods(entry.moodMode==='auto'?'':EMO[entry.emo]?entry.emo:'');
  communityDreamContent.hidden=$('#dreamEditForm').hidden=false;
  setCommunityDreamMessage(communityDreamStatus,'');
  previewDreamEdit(request);
}

function closeDreamEditor(){
  if(dreamEditEntry)location.hash='archive/'+encodeURIComponent(dreamEditEntry.id);
}

$('#dreamEditForm').addEventListener('input',event=>{
  if(!dreamEditEntry||event.target.id==='dreamEditTitle')return;
  clearTimeout(dreamEditTimer);
  const request=communityDreamRequest;
  dreamEditTimer=setTimeout(()=>{if(!request.signal.aborted)previewDreamEdit(request);},170);
});
$('#dreamEditCancel').onclick=closeDreamEditor;
$('#dreamEditForm').onsubmit=event=>{
  event.preventDefault();
  const entry=dreamEditEntry;
  if(!entry)return;
  const title=$('#dreamEditTitle').value.trim(),text=$('#dreamEditText').value.trim(),selected=$('#dreamEditMood').value;
  if(!text){
    $('#dreamEditStatus').textContent=tx('dreamEditEmpty');
    $('#dreamEditText').focus();
    return;
  }
  const emo=selected||detectEmotion(text);
  const changes={title,text,emo,tags:normaliseDreamTags($('#dreamEditTags').value),moodMode:selected?'manual':'auto'};
  if(text!==entry.text||emo!==entry.emo){
    changes.shape=exampleShape(text,emo);
    changes.thumb=snap(exampleWords(text,emo,Infinity));
    changes.thumbVersion=2;
  }
  if(!updateArchiveEntry(entry,changes)){
    $('#dreamEditStatus').textContent=tx('saveFail');
    return;
  }
  if(changes.shape)resumeSky=false;
  closeDreamEditor();
  toast(tx('dreamEditSaved'));
};

function renderCommunityDreamRoute() {
  if (location.hash.startsWith(communityDreamPrefix)) {
    openCommunityDream(location.hash.slice(communityDreamPrefix.length));
  } else {
    activeDreamRoute='';
    dreamEditEntry=null;
    clearTimeout(dreamEditTimer);
    communityDreamRequest?.abort();
    stopCommunityDreamPicture();
    communityDream.hidden=true;
    $('#communityReactions').replaceChildren();
  }
}

function backToCommunity() {
  if(dreamEditEntry)closeDreamEditor();
  else location.hash=activeDreamRoute.startsWith('archive/')||activeDreamRoute===archivePublishedRoute?'archive':'community';
}
$('#communityDreamBack').onclick = backToCommunity;
communityDream.addEventListener('cancel', event => {
  event.preventDefault();
  backToCommunity();
});
communityDreamShare.onclick = async () => {
  const url = new URL(location.href);
  url.search = '';
  try {
    await navigator.clipboard.writeText(url.href);
    setCommunityDreamMessage(communityDreamShareStatus, 'communityCopied');
  } catch {
    communityDreamLink.value = url.href;
    communityDreamLink.hidden = false;
    communityDreamLink.select();
    setCommunityDreamMessage(communityDreamShareStatus, 'communityCopyManually');
  }
};
addEventListener('hashchange', renderCommunityDreamRoute);
document.addEventListener('DOMContentLoaded', renderCommunityDreamRoute);
