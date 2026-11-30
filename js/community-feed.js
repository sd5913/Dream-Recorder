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

const communityFeed = $('#communityFeed');
const communityFeedList = $('#communityFeedList');
const communityFeedStatus = $('#communityFeedStatus');
const communityFeedMore = $('#communityFeedMore');
const communityFeedHosted = $('#communityFeedHosted');
let communityFeedRequest, communityFeedCursor = null, communityFeedScroll=0;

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
  const summary = document.createElement('p');
  summary.textContent = post.excerpt;
  const meta = document.createElement('p');
  meta.className = 'community-feed-meta';
  const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium' }).format(post.createdAt);
  meta.textContent = [post.displayName || tx('communityAnonymous'), emoName(post.mood), date].join(' · ');
  const counts=document.createElement('p');counts.className='community-feed-counts';
  counts.textContent='♡ '+(post.likes||0)+' · 💬 '+(post.commentCount||0);
  anchor.append(artwork,title);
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
    const query = cursor ? '?cursor=' + encodeURIComponent(cursor) : '';
    const response = await communityFetch('/api/community' + query, {
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)])
    });
    if (!response.ok) throw new Error('Community feed unavailable');
    const { posts, nextCursor } = await response.json();
    if (request.signal.aborted) return;
    for (const post of posts) communityFeedList.append(communityFeedCard(post));
    communityFeedCursor = nextCursor;
    communityFeedMessage(communityFeedList.childElementCount ? '' : 'communityEmpty');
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
    if(!communityFeed.hidden)communityFeedScroll=communityFeed.scrollTop;
    communityFeed.hidden = true;
    return;
  }
  if (!communityFeed.hidden) return;
  communityFeed.hidden = false;
  if (communityFeedList.childElementCount){communityFeed.scrollTop=communityFeedScroll;return;}
  communityFeedCursor = null;
  clearCommunityFeed();
  loadCommunityFeed(null);
}

$('#communityFeedClose').onclick = () => { location.hash = 'create'; };
communityFeedMore.onclick = () => loadCommunityFeed(communityFeedCursor);
addEventListener('hashchange', renderCommunityFeedRoute);
document.addEventListener('DOMContentLoaded', renderCommunityFeedRoute);
