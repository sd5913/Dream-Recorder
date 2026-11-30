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

const communityFeed = $('#communityFeed');
const communityFeedList = $('#communityFeedList');
const communityFeedStatus = $('#communityFeedStatus');
const communityFeedMore = $('#communityFeedMore');
const communityFeedHosted = $('#communityFeedHosted');
const communitySearch=$('#communitySearch'), communityQuery=$('#communityQuery');
const communitySearchPanel=$('#communitySearchPanel');
let communityFeedRequest, communityFeedCursor = null, communityFeedScroll=0;
let communityFilters={q:'',mood:'',order:'recent'},trendRequest;

function renderCommunityControls(){
  const mood=$('#communityMood'),order=$('#communityOrder');
  mood.replaceChildren(new Option(tx('allMoods'),''),...Object.keys(EMO).map(key=>new Option(emoName(key),key)));
  order.replaceChildren(new Option(tx('recentFirst'),'recent'),new Option(tx('mostLiked'),'liked'));
  mood.value=communityFilters.mood;order.value=communityFilters.order;
}

function applyCommunityFilters(){
  communityFilters={q:$('#communityQuery').value.trim(),mood:$('#communityMood').value,order:$('#communityOrder').value};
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
$('#communityMood').onchange=$('#communityOrder').onchange=applyCommunityFilters;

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
    const counts=new Map();
    for(const dream of dreams){
      const names=new Set(matchScenes(dream.text).map(hit=>hit.name));
      for(const name of names)counts.set(name,(counts.get(name)||0)+1);
    }
    const leaders=[...counts].sort(([a,x],[b,y])=>y-x||sceneName(a).localeCompare(sceneName(b),document.documentElement.lang)).slice(0,5);
    status.textContent=leaders.length?'':tx('trendsEmpty');
    for(const [name,count] of leaders){
      const row=document.createElement('li'),label=document.createElement('span'),number=document.createElement('span');
      label.textContent=sceneName(name);number.textContent=tx('trendCount',count);row.append(label,number);list.append(row);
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
  const meta = document.createElement('p');
  meta.className = 'community-feed-meta';
  const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium' }).format(post.createdAt);
  meta.textContent = [post.displayName || tx('communityAnonymous'), date].join(' · ');
  const counts=document.createElement('p');counts.className='community-feed-counts';
  counts.textContent='♡ '+(post.likes||0)+' · 💬 '+(post.commentCount||0);
  anchor.append(artwork,mood,title);
  if(post.excerpt)anchor.append(summary);
  anchor.append(meta,counts);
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
    const params=new URLSearchParams(communityFilters);
    if(cursor)params.set('cursor',cursor);
    const response = await communityFetch('/api/community?' + params, {
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)])
    });
    if (!response.ok) throw new Error('Community feed unavailable');
    const { posts, nextCursor } = await response.json();
    if (request.signal.aborted) return;
    const seen=new Set([...communityFeedList.querySelectorAll('a')].map(link=>link.hash));
    for(const post of posts)if(!seen.has('#community/'+encodeURIComponent(post.id)))communityFeedList.append(communityFeedCard(post));
    communityFeedCursor = nextCursor;
    communityFeedMessage(communityFeedList.childElementCount?'':communityFilters.q||communityFilters.mood?'noSearchResults':'communityEmpty');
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
    if(post)drawCommunityCover(canvas,post.text,post.mood);
  }
});
function observeDreamCover(canvas,text,mood){
  canvas.width=300;canvas.height=180;
  canvas.setAttribute('aria-hidden','true');
  communityCoverPosts.set(canvas,{text,mood});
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
