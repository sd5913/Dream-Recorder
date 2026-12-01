'use strict';
Object.assign(STR.zh,{classroomBadge:'课堂演示 · 模拟数据'});
Object.assign(STR.en,{classroomBadge:'Classroom demo · simulated data'});

let classroomActive=false, classroomArchive=[], classroomPosts=[], classroomDraft='', previousCommunityFilters;
function seedClassroom(){
  const examples=studioExamples(), now=Date.now();
  classroomArchive=examples.slice(0,3).map((item,i)=>({id:'classroom-'+i,text:item.text,emo:item.emo,ts:now-i*86400000}));
  classroomPosts=examples.map((item,i)=>({
    id:'00000000-0000-4000-8000-'+String(i+1).padStart(12,'0'),
    sourceId:i===0?classroomArchive[0].id:null,title:item.title,text:item.text,excerpt:item.text,
    mood:item.emo,thumbnail:'',createdAt:now-i*86400000,showText:true,liked:false,likes:14-i*2,
    displayName:i===0?publishWords('演示者','Presenter'):['Night Owl','Paper Window','After Rain'][i%3],
    comments:i<3?[{id:'sample-'+i,displayName:'Paper Window',dreamReply:i===1,
      text:publishWords(['像真的在海面上听到了风声。','我也梦见过一扇开在天空里的门。','这幅画让我想到小时候的院子。'][i],
      ['I can almost hear the wind over the sea.','I’ve also dreamed of a door in the sky.','It reminds me of my childhood garden.'][i]),createdAt:now}]:[]
  }));
}
function classroomPublicPost(post){
  const {id,title,text,caption,excerpt,mood,thumbnail,createdAt,displayName,showText,showKeywords,likes,comments}=post;
  return {id,title,text,caption,excerpt,mood,thumbnail,createdAt,displayName,showText,showKeywords,likes,commentCount:comments.length};
}
async function classroomCommunity(path,options={}){
  if(options.signal?.aborted)throw options.signal.reason;
  const url=new URL(path,location.origin);
  const [id,action]=url.pathname.split('/').slice(3);
  const method=options.method||'GET';
  const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}});
  if(id==='trends'&&method==='GET')return json({dreams:classroomPosts.map(({id,text})=>({id,text}))});
  if(!id&&method==='GET'){
    const q=(url.searchParams.get('q')||'').toLowerCase(),mood=url.searchParams.get('mood');
    const selection=url.searchParams.get('ids'),ids=selection?new Set(selection.split(',')):null;
    const activity=url.searchParams.get('activity');
    const posts=classroomPosts.filter(post=>(!mood||mood===post.mood)&&
      (!ids||ids.has(post.id))&&
      (!activity||(activity==='liked'?post.liked:post.comments.some(comment=>comment.id.startsWith('mine:'))))&&
      (!q||post.title.toLowerCase().includes(q)||post.caption?.toLowerCase().includes(q)||(post.showText&&post.text.toLowerCase().includes(q))));
    if(url.searchParams.get('order')==='liked')posts.sort((a,b)=>b.likes-a.likes||b.createdAt-a.createdAt);
    return json({posts:posts.map(classroomPublicPost),nextCursor:null});
  }
  if(id==='mine'){
    const authored=classroomPosts.filter(post=>post.sourceId).map(post=>({...classroomPublicPost(post),sourceId:post.sourceId}));
    return url.searchParams.has('source')?json({post:authored.find(p=>p.sourceId===url.searchParams.get('source'))||null}):json({posts:authored,nextCursor:null});
  }
  if(!id&&method==='POST'){
    const draft=JSON.parse(options.body);
    if(classroomPosts.some(post=>post.sourceId===draft.sourceId))return json({},409);
    const post={...draft,id:crypto.randomUUID(),excerpt:draft.showText?draft.text.slice(0,160):'',
      createdAt:Date.now(),likes:0,liked:false,comments:[]};
    classroomPosts.unshift(post);return json({post:classroomPublicPost(post)},201);
  }
  const post=classroomPosts.find(item=>item.id===id);
  if(!post)return json({},404);
  const engagement=()=>({liked:post.liked,likes:post.likes,comments:post.comments.slice(0,50),commentCount:post.comments.length,canInteract:true});
  if(action==='like'){
    const liked=method==='PUT';
    if(liked!==post.liked)post.likes+=liked?1:-1;
    post.liked=liked;return json({engagement:engagement()});
  }
  if(action==='comments'&&method==='POST'){
    const draft=JSON.parse(options.body);
    post.comments.unshift({...draft,id:'mine:'+crypto.randomUUID(),displayName:publishWords('演示者','Presenter'),createdAt:Date.now()});
    return json({engagement:engagement()},201);
  }
  if(method==='DELETE'&&post.sourceId){
    classroomPosts=classroomPosts.filter(item=>item!==post);return json({withdrawn:true});
  }
  return json({post:classroomPublicPost(post),engagement:engagement()});
}

addEventListener('keydown',event=>{
  if(event.code!=='KeyD'||!event.altKey||!event.shiftKey||event.ctrlKey||event.metaKey||event.repeat)return;
  if(!$('#entry').hidden)return;
  event.preventDefault();
  clearSavedDream();
  clearTimeout(liveT);
  token++;
  if(!classroomActive){
    classroomDraft=$('#inp').value;
    previousCommunityFilters=communityFilters;
    communityFilters={q:'',mood:'',order:'recent'};
    if(!classroomPosts.length)seedClassroom();
  }else communityFilters=previousCommunityFilters;
  classroomActive=!classroomActive;
  $('#communityQuery').value=communityFilters.q;
  $('#inp').value=classroomActive?'':classroomDraft;autosize();
  $('#classroomBadge').hidden=!classroomActive;
  $('#btnImport').disabled=classroomActive;
  if(publishDialog.open)publishDialog.close();
  $('#communityReactions').replaceChildren();
  publishKnown.clear();
  communityFeedRequest?.abort();
  communityFeed.hidden=true;
  clearCommunityFeed();
  renderArchive();
  commit($('#inp').value.trim()||defaultDreamText(),'boot');
  const target=classroomActive?'community':'create';
  if(location.hash==='#'+target){renderCommunityFeedRoute();renderAppRoute();}
  else location.hash=target;
});
