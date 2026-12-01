'use strict';

Object.assign(STR.zh, {
  communityEntry: '社区', communityHosted: '打开线上社区',
  communityAnonymous: '匿名', communityLoading: '正在加载社区梦境…',
  communityEmpty: '社区里还没有公开梦境。', communityUnavailable: '暂时无法读取社区。',
  communityMore: '加载更多', communityRetry: '重试'
});
Object.assign(STR.en, {
  communityEntry: 'Community', communityHosted: 'Open the hosted community',
  communityAnonymous: 'Anonymous', communityLoading: 'Loading community dreams…',
  communityEmpty: 'There are no public dreams yet.', communityUnavailable: 'The community is unavailable right now.',
  communityMore: 'Load more', communityRetry: 'Retry'
});
Object.assign(STR.zh,{communitySearchLabel:'搜索公开梦境',searchButton:'搜索',communityOrder:'社区排序',allMoods:'全部情绪',recentFirst:'最新',mostLiked:'最多喜欢',trendsTitle:'近 7 天梦境元素',trendsScope:'统计最近 60 篇公开梦境，同一元素每篇只计一次。',trendCount:n=>n+' 篇梦境',trendsEmpty:'近 7 天暂无可统计的梦境元素。',noSearchResults:'没有找到匹配的公开梦境。'});
Object.assign(STR.en,{communitySearchLabel:'Search public dreams',searchButton:'Search',communityOrder:'Sort community dreams',allMoods:'All moods',recentFirst:'Latest',mostLiked:'Most liked',trendsTitle:'Trending dream elements · 7 days',trendsScope:'Based on up to 60 recent public dreams, counted once per dream.',trendCount:n=>n+(n===1?' dream':' dreams'),trendsEmpty:'No dream elements to rank in the past 7 days.',noSearchResults:'No public dreams match your search.'});
Object.assign(STR.zh,{elementSearchLabel:name=>'近 7 天梦境元素 · '+name,clearElementFilter:'清除筛选'});
Object.assign(STR.en,{elementSearchLabel:name=>'Dream element · '+name+' · last 7 days',clearElementFilter:'Clear filter'});
Object.assign(STR.zh,{communityOnWorker:'这个演示页提供创作和本机档案。浏览公开帖子或发布梦境，请打开正式社区。'});
Object.assign(STR.en,{communityOnWorker:'This demo supports creation and a local archive. Open the hosted community to browse public posts or share a dream.'});
Object.assign(STR.zh,{communityActivityLabel:'社区记录',communityAll:'全部',communityLiked:'喜欢的',communityCommented:'评论过的',communityNoLikes:'你还没有喜欢过帖子。',communityNoComments:'你还没有评论过帖子。'});
Object.assign(STR.en,{communityActivityLabel:'Community activity',communityAll:'All',communityLiked:'Liked',communityCommented:'Commented on',communityNoLikes:'You haven’t liked any posts yet.',communityNoComments:'You haven’t commented on any posts yet.'});

const communityFeed = $('#communityFeed');
const communityFeedList = $('#communityFeedList');
const communityFeedStatus = $('#communityFeedStatus');
const communityFeedMore = $('#communityFeedMore');
const communityFeedHosted = $('#communityFeedHosted');
const communitySearch=$('#communitySearch'), communityQuery=$('#communityQuery');
const communitySearchPanel=$('#communitySearchPanel');
const communityActivity=$('#communityActivity');
let communityFeedRequest, communityFeedCursor = null, communityFeedScroll=0;
let communityFilters={q:'',mood:'',order:'recent'},trendRequest;
let guestInteractionsAvailable=false;

function renderCommunityControls(){
  const mood=$('#communityMood'),order=$('#communityOrder');
  mood.replaceChildren(new Option(tx('allMoods'),''),...Object.keys(EMO).map(key=>new Option(emoName(key),key)));
  order.replaceChildren(new Option(tx('recentFirst'),'recent'),new Option(tx('mostLiked'),'liked'));
  mood.value=communityFilters.mood;order.value=communityFilters.order;
  if(communityFilters.element&&communityQuery.value===communityFilters.q){
    communityQuery.value=communityFilters.q=sceneName(communityFilters.element.name);
  }
  renderCommunityElementFilter();
  renderCommunityActivity();
}

function renderCommunityActivity(){
  communityActivity.hidden=!(canUseDisplayName()||guestInteractionsAvailable);
  for(const button of communityActivity.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.activity===(communityFilters.activity||'')));
}

communityActivity.onclick=event=>{
  const button=event.target.closest('button[data-activity]');
  if(!button||button.getAttribute('aria-pressed')==='true')return;
  communityFilters.activity=button.dataset.activity;
  communityFilters.q='';communityFilters.element=null;communityFilters.mood='';
  communityQuery.value='';
  renderCommunityControls();closeCommunitySearch();clearCommunityFeed();loadCommunityFeed(null);
};

function renderCommunityElementFilter(){
  const element=communityFilters.element;
  $('#communityElementFilter').hidden=!element;
  if(element)$('#communityElementLabel').textContent=tx('elementSearchLabel',sceneName(element.name));
}

function applyCommunityFilters(element){
  const q=communityQuery.value.trim();
  const selected=element||(q===communityFilters.q?communityFilters.element:null);
  communityFilters={...communityFilters,q,mood:$('#communityMood').value,order:$('#communityOrder').value,element:selected};
  renderCommunityElementFilter();
  clearCommunityFeed();
  loadCommunityFeed(null);
}
function openCommunitySearch(){
  if(communityFeed.hidden||!communitySearchPanel.hidden)return;
  communitySearchPanel.hidden=false;
  loadCommunityTrends();
}

function closeCommunitySearch(){
  communitySearchPanel.hidden=true;
  trendRequest?.abort();
}

communityQuery.addEventListener('focus',openCommunitySearch);
communityQuery.addEventListener('click',openCommunitySearch);
communitySearch.onsubmit=event=>{
  event.preventDefault();
  closeCommunitySearch();
  communityQuery.blur();
  applyCommunityFilters();
};
communityQuery.onsearch=()=>{if(!communityQuery.value&&communityFilters.q)applyCommunityFilters();};
communitySearch.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||communitySearchPanel.hidden)return;
  event.preventDefault();
  if(document.activeElement!==communityQuery)communityQuery.focus({preventScroll:true});
  closeCommunitySearch();
});
for(const type of ['pointerdown','focusin']){
  document.addEventListener(type,event=>{
    if(!communitySearchPanel.hidden&&!communitySearch.contains(event.target))closeCommunitySearch();
  });
}
$('#communityMood').onchange=$('#communityOrder').onchange=()=>applyCommunityFilters();
$('#communityElementClear').onclick=()=>{
  communityQuery.value='';
  applyCommunityFilters();
  communitySearch.querySelector('[type="submit"]').focus({preventScroll:true});
};

function searchTrendingElement(name,ids){
  communityQuery.value=sceneName(name);
  closeCommunitySearch();
  applyCommunityFilters({name,ids});
  $('#communityElementLabel').focus({preventScroll:true});
}

async function loadCommunityTrends(){
  trendRequest?.abort();
  const request=new AbortController();trendRequest=request;
  const status=$('#communityTrendStatus'),list=$('#communityTrendList');
  list.replaceChildren();status.textContent=tx('communityLoading');
  try{
    const response=await communityFetch('/api/community/trends',{signal:AbortSignal.any([request.signal,AbortSignal.timeout(8000)])});
    if(!response.ok)throw Error('Trends unavailable');
    const {dreams}=await response.json();
    if(request.signal.aborted)return;
    const matches=new Map();
    for(const {id,text} of dreams){
      for(const {name} of matchScenes(text)){
        if(!matches.has(name))matches.set(name,new Set());
        matches.get(name).add(id);
      }
    }
    const leaders=[...matches].sort(([a,x],[b,y])=>y.size-x.size||sceneName(a).localeCompare(sceneName(b),document.documentElement.lang)).slice(0,5);
    status.textContent=leaders.length?'':tx('trendsEmpty');
    for(const [index,[name,ids]] of leaders.entries()){
      const row=document.createElement('li'),button=document.createElement('button');
      const label=document.createElement('span'),number=document.createElement('small');
      button.type='button';
      label.textContent=(index+1)+'. '+sceneName(name);
      number.textContent=tx('trendCount',ids.size);
      button.append(label,number);
      button.onclick=()=>searchTrendingElement(name,ids);
      row.append(button);list.append(row);
    }
  }catch{
    if(!request.signal.aborted)status.textContent=tx('communityUnavailable');
  }
}

function communityFeedMessage(key) {
  if (key) communityFeedStatus.dataset.i18n = key;
  else delete communityFeedStatus.dataset.i18n;
  communityFeedStatus.textContent = key ? tx(key) : '';
}

function communityFeedCard(post) {
  const item = document.createElement('li');
  const anchor = document.createElement('a');
  anchor.className = 'community-feed-card';
  anchor.href = '#community/' + encodeURIComponent(post.id);
  const artwork = document.createElement(post.thumbnail ? 'img' : post.excerpt ? 'canvas' : 'span');
  if (post.thumbnail) {
    artwork.src = post.thumbnail;
    artwork.alt = '';
    artwork.loading = 'lazy';
  } else if(post.excerpt) {
    observeDreamCover(artwork,post.excerpt,post.mood);
  } else {
    artwork.className = 'community-feed-art';
    artwork.textContent = '✦';
    artwork.setAttribute('aria-hidden', 'true');
  }
  const title = document.createElement('strong');
  title.textContent = post.title;
  const mood=document.createElement('span');mood.className='community-feed-mood';mood.textContent=emoName(post.mood);
  const summary = document.createElement('p');
  summary.className='community-feed-excerpt';
  summary.textContent = post.excerpt;
  const author=post.displayName||tx('communityAnonymous');
  const byline=document.createElement('div');byline.className='community-feed-byline';
  const avatar=document.createElement('span');avatar.className='community-feed-avatar';
  avatar.textContent=Array.from(author)[0].toUpperCase();avatar.setAttribute('aria-hidden','true');
  const authorName=document.createElement('span');authorName.className='community-feed-author';authorName.textContent=author;
  const meta=document.createElement('span');meta.className='community-feed-meta';
  const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium' }).format(post.createdAt);
  meta.textContent=date;
  byline.append(avatar,authorName,meta);
  const counts=document.createElement('p');counts.className='community-feed-counts';
  counts.textContent='♡ '+(post.likes||0)+' · 💬 '+(post.commentCount||0);
  const caption=document.createElement('div');caption.className='community-feed-caption';
  caption.append(title);
  if(post.excerpt)caption.append(summary);
  const footer=document.createElement('div');footer.className='community-feed-footer';footer.append(mood,counts);
  anchor.append(byline,artwork,caption,footer);
  item.append(anchor);
  return item;
}

async function loadCommunityFeed(cursor) {
  communityFeedRequest?.abort();
  const request = new AbortController();
  communityFeedRequest = request;
  communityFeedMore.hidden = true;
  communityFeedHosted.hidden = true;
  communityFeedMessage('communityLoading');
  try {
    const {q,mood,order,element,activity}=communityFilters;
    const params=new URLSearchParams({mood,order});
    if(element)params.set('ids',[...element.ids].join(','));
    else if(q)params.set('q',q);
    if(cursor)params.set('cursor',cursor);
    if(activity)params.set('activity',activity);
    const response = await communityFetch('/api/community?' + params, {
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)])
    });
    if (!response.ok) throw new Error('Community feed unavailable');
    const { posts, nextCursor } = await response.json();
    if (request.signal.aborted) return;
    const seen=new Set([...communityFeedList.querySelectorAll('a')].map(link=>link.hash));
    for(const post of posts)if(!seen.has('#community/'+encodeURIComponent(post.id)))communityFeedList.append(communityFeedCard(post));
    communityFeedCursor = nextCursor;
    const empty=q||mood||element?'noSearchResults':activity==='liked'?'communityNoLikes':activity==='commented'?'communityNoComments':'communityEmpty';
    communityFeedMessage(communityFeedList.childElementCount?'':empty);
    communityFeedMore.textContent = tx('communityMore');
    communityFeedMore.hidden = !nextCursor;
  } catch {
    if (request.signal.aborted) return;
    communityFeedMessage('communityUnavailable');
    communityFeedHosted.hidden = location.hostname !== 'sd5913.github.io';
    communityFeedMore.textContent = tx('communityRetry');
    communityFeedMore.hidden = false;
  }
}

const communityCoverPosts=new WeakMap();
const communityCoverObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const canvas=entry.target, post=communityCoverPosts.get(canvas);
    communityCoverObserver.unobserve(canvas);
    if(post?.archive){
      ensureFont(post.text).then(()=>{
        if(canvas.isConnected)drawArchiveFrame(canvas,exampleWords(post.text,EMO[post.mood]?post.mood:'calm',Infinity),fontPx/U);
      });
    }else if(post)drawCommunityCover(canvas,post.text,post.mood);
  }
});
function observeDreamCover(canvas,text,mood,archive=false){
  canvas.width=archive?480:300;canvas.height=archive?270:180;
  canvas.setAttribute('aria-hidden','true');
  communityCoverPosts.set(canvas,{text,mood,archive});
  communityCoverObserver.observe(canvas);
}
function clearCommunityFeed(){
  for(const canvas of communityFeedList.querySelectorAll('canvas'))communityCoverObserver.unobserve(canvas);
  communityFeedList.replaceChildren();
  communityFeedCursor=null;
  communityFeedScroll=0;
}

function renderCommunityFeedRoute() {
  if (location.hash !== '#community') {
    communityFeedRequest?.abort();
    closeCommunitySearch();
    if(!communityFeed.hidden)communityFeedScroll=communityFeed.scrollTop;
    communityFeed.hidden = true;
    return;
  }
  if (!communityFeed.hidden) return;
  communityFeed.hidden = false;
  if(location.hostname==='sd5913.github.io'&&!classroomActive){
    communitySearch.hidden=communityFeedMore.hidden=communityActivity.hidden=true;
    communityFeedHosted.hidden=false;
    communityFeedMessage('communityOnWorker');
    return;
  }
  communitySearch.hidden=false;
  renderCommunityControls();
  if (communityFeedList.childElementCount){communityFeed.scrollTop=communityFeedScroll;return;}
  communityFeedCursor = null;
  clearCommunityFeed();
  loadCommunityFeed(null);
}

$('#communityFeedClose').onclick = () => { location.hash = 'create'; };
communityFeedMore.onclick = () => loadCommunityFeed(communityFeedCursor);
addEventListener('hashchange', renderCommunityFeedRoute);
document.addEventListener('DOMContentLoaded', renderCommunityFeedRoute);
