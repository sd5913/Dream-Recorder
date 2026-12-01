'use strict';

Object.assign(STR.zh,{likePost:n=>'喜欢 '+n,unlikePost:n=>'已喜欢 '+n,dreamReply:'我也梦到过',replyBadge:'梦境回应',replyText:'写下相似的梦境片段',commentText:'写评论',commentHeading:n=>'评论 · '+n,sendComment:'发送评论',sendReply:'发送梦境回应',normalComment:'返回普通评论',engagementError:'操作未完成，请重试。',recentComments:'显示最近 50 条评论。'});
Object.assign(STR.en,{likePost:n=>'Like '+n,unlikePost:n=>'Liked '+n,dreamReply:'I’ve dreamed this too',replyBadge:'Dream reply',replyText:'Describe a similar dream fragment',commentText:'Write a comment',commentHeading:n=>'Comments · '+n,sendComment:'Send comment',sendReply:'Send dream reply',normalComment:'Back to regular comment',engagementError:'The action failed. Try again.',recentComments:'Showing the 50 most recent comments.'});

function communityFetch(path, options) {
  if(typeof classroomActive!=='undefined'&&classroomActive)return classroomCommunity(path,options);
  // Serialize the first guest writes across tabs so they receive and reuse one guest cookie.
  if(options?.method&&options.method!=='GET'&&!cloudUser&&navigator.locks){
    return navigator.locks.request('dream-recorder-community-guest',{signal:options.signal},()=>fetch(path,options));
  }
  return fetch(path,options);
}

function drawCommunityCover(canvas,text,mood){
  const context=canvas.getContext('2d'),width=canvas.width,height=canvas.height;
  context.fillStyle='#121022';context.fillRect(0,0,width,height);
  if(!text.trim())return;
  const words=exampleWords(text,EMO[mood]?mood:'calm',550);
  if(!words.length)return;
  const scale=Math.min(width*.37,height*.43);
  context.textAlign='center';context.textBaseline='middle';context.font=`${clamp(scale*.049,5,11)}px ${FONT}`;
  for(const word of words){
    context.save();context.translate(width/2+word.ux*scale,height/2+word.uy*scale);
    context.rotate(word.ang);context.globalAlpha=word.opacity;context.fillStyle=word.css;
    context.fillText(word.t,0,0);context.restore();
  }
}

function renderCommunityReactions(id, engagement, signal) {
  const panel=$('#communityReactions');
  panel.replaceChildren();
  panel.hidden=false;
  if(!engagement)return;
  const make=(tag)=>document.createElement(tag);
  const button=()=>{const node=make('button');node.type='button';node.className='tbtn';return node;};
  const controls=make('div');controls.id='communityReactionActions';
  const like=button(),reply=button(),cancel=button(),submit=button();
  submit.type='submit';
  const heading=make('h3'),list=make('ul'),limit=make('p'),status=make('p');
  controls.append(heading,like,reply);
  status.setAttribute('role','status');limit.textContent=tx('recentComments');
  const form=make('form'),label=make('label'),text=make('textarea'),formActions=make('div');
  form.className='comment-composer';
  text.id='communityComment';text.maxLength=280;text.rows=1;text.required=true;
  label.htmlFor=text.id;
  formActions.className='detail-actions';formActions.append(submit,cancel);form.append(label,text,formActions);
  panel.append(controls);
  let mode='comment',pending=false;
  const drafts={comment:'',reply:''};
  function setMode(next){
    if(mode!==next){drafts[mode]=text.value;mode=next;text.value=drafts[mode];}
    const isReply=mode==='reply';
    reply.setAttribute('aria-pressed',String(isReply));
    label.textContent=tx(isReply?'replyText':'commentText');
    text.placeholder=label.textContent;
    submit.textContent=tx(isReply?'sendReply':'sendComment');
    cancel.hidden=!isReply;
  }
  function paint(){
    like.textContent=(engagement.liked?'♥ ':'♡ ')+tx(engagement.liked?'unlikePost':'likePost',engagement.likes);
    like.setAttribute('aria-pressed',String(engagement.liked));
    reply.textContent=tx('dreamReply');
    cancel.textContent=tx('normalComment');
    heading.textContent=tx('commentHeading',engagement.commentCount);
    limit.hidden=engagement.commentCount<=engagement.comments.length;
    list.replaceChildren();
    for(const comment of engagement.comments){
      const item=make('li'), name=make('small'), message=make('p');
      name.textContent=(comment.displayName||tx('communityAnonymous'))+(comment.dreamReply?' · '+tx('replyBadge'):'');
      message.textContent=comment.text;item.append(name,message);list.append(item);
    }
    const card=[...communityFeedList.querySelectorAll('.community-feed-card')].find(anchor=>anchor.hash==='#community/'+id);
    const counts=card?.querySelector('.community-feed-counts');
    if(counts)counts.textContent='♡ '+engagement.likes+' · 💬 '+engagement.commentCount;
  }
  if(engagement.canInteract){
    panel.append(form);
    setMode('comment');
  }else{
    const guest=make('p');guest.textContent=tx('signToEngage');
    panel.append(guest);
    like.disabled=reply.disabled=true;
  }
  panel.append(status,list,limit);
  async function send(path,options){
    if(pending)return false;
    pending=like.disabled=submit.disabled=true;status.textContent='';
    try{
      const response=await communityFetch('/api/community/'+id+path,{...options,signal:AbortSignal.any([signal,AbortSignal.timeout(8000)])});
      if(!response.ok)throw Error('Community action failed');
      const result=await response.json();
      if(signal.aborted)return false;
      engagement=result.engagement;paint();
      if(communityFilters.activity)clearCommunityFeed();
      return true;
    }catch{
      if(!signal.aborted)status.textContent=tx('engagementError');
      return false;
    }finally{pending=like.disabled=submit.disabled=false;}
  }
  like.onclick=()=>send('/like',{method:engagement.liked?'DELETE':'PUT'});
  reply.onclick=()=>{setMode('reply');text.focus();};
  cancel.onclick=()=>{setMode('comment');text.focus();};
  form.onsubmit=async event=>{
    event.preventDefault();
    const value=text.value.trim();if(!value||pending)return;
    const sent=await send('/comments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:value,dreamReply:mode==='reply'})});
    if(sent){text.value='';setMode('comment');}
  };
  paint();
}
