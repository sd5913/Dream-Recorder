'use strict';

const publishDialog = $('#communityPublish');
const publishBody = $('#publishBody');
const publishStatus = $('#publishStatus');
const publishWords = (zh, en) => LANG === 'en' ? en : zh;
const publishLabel = () => publishWords('发布到社区', 'Publish to community');
const myPostsLabel = () => publishWords('我的发布', 'My posts');
const withdrawLabel = () => publishWords('撤回', 'Withdraw');
const publishKnown = new Map();
let publishView = 0;
let guestPublishingAvailable = false;

const myPostsButton = document.createElement('button');
myPostsButton.type = 'button';
myPostsButton.className = 'tbtn';
myPostsButton.hidden = true;
$('#archClose').before(myPostsButton);
myPostsButton.onclick = openMyCommunityPosts;

function updateCommunityPublishControls() {
  myPostsButton.hidden = !canPublishDream();
  myPostsButton.textContent = myPostsLabel();
}
function canUseDisplayName(){
  return (typeof classroomActive!=='undefined'&&classroomActive)||(typeof cloudUser!=='undefined'&&Boolean(cloudUser));
}
function canPublishDream(){
  return canUseDisplayName() || guestPublishingAvailable;
}

function addArchiveDreamActions(card,dream){
  if(dream._preset)return;
  const edit=document.createElement('a');edit.className='tbtn';
  edit.href='#archive/'+encodeURIComponent(dream.id)+'/edit';
  edit.textContent=publishWords('编辑','Edit');
  card.append(edit);
  addCommunityPublishAction(card,dream);
}

function addCommunityPublishAction(card, dream) {
  if (dream._preset) return;
  if (!canPublishDream()) {
    if(location.hostname!=='sd5913.github.io')return;
    const button=makePublishButton(publishLabel(),()=>{
      beginPublishView(publishLabel());
      const link=document.createElement('a');
      link.href='https://dream-recorder.final-work.workers.dev/';
      link.textContent=publishWords('打开正式站','Open the hosted site');
      publishStatus.textContent=publishWords('公开发布由正式站处理。这条梦境保存在当前站点，你可以把想公开的文字复制到正式站。','Publishing is handled by the hosted site. This dream is stored on the current site. You can copy the words you want to share to the hosted site.');
      publishBody.replaceChildren(link);publishBody.removeAttribute('aria-busy');
    },'tbtn community-publish-action');
    card.append(button);
    return;
  }
  const action = document.createElement('button');
  action.type = 'button';
  action.className = 'tbtn community-publish-action';
  action.textContent = publishKnown.has(dream.id) ? publishWords('已发布 · 管理', 'Published · Manage') : publishLabel();
  action.onclick = () => openCommunityPublish(dream, action);
  card.append(action);
}

async function publishRequest(path = '', options = {}) {
  const response = await communityFetch('/api/community' + path, { signal: AbortSignal.timeout(8000), ...options });
  if (!response.ok) {
    const error = new Error('Community request failed');
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function beginPublishView(title) {
  $('#publishTitle').textContent = title;
  publishStatus.textContent = '';
  publishBody.replaceChildren();
  publishBody.setAttribute('aria-busy', 'true');
  if (!publishDialog.open) publishDialog.showModal();
  return ++publishView;
}

function publishViewActive(view) {
  return publishDialog.open && publishView === view;
}

function publishFailure(error) {
  publishStatus.textContent = error.status === 401
    ? publishWords('登录已过期，请重新登录。', 'Your session has expired. Sign in again.')
    : publishWords('操作未完成，请重试。', 'The request could not be completed. Please try again.');
}

$('#publishClose').onclick = () => publishDialog.close();

function makePublishButton(label, handler, className = 'tbtn') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.onclick = handler;
  return button;
}

function makePostLink(post) {
  const link = document.createElement('a');
  link.href = '#community/' + encodeURIComponent(post.id);
  link.textContent = post.title;
  link.onclick = () => {
    publishDialog.close();
    closeArchive();
  };
  return link;
}

function makeWithdrawButton(post, view, onDone) {
  return makePublishButton(withdrawLabel(), async event => {
    if (!confirm(publishWords('撤回后，社区里的这篇梦境将不再公开。继续？', 'Withdraw this dream from the community?'))) return;
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await publishRequest('/' + encodeURIComponent(post.id), { method: 'DELETE' });
      clearCommunityFeed();
      publishKnown.delete(post.sourceId);
      if (publishViewActive(view)) onDone();
    } catch (error) {
      if (!publishViewActive(view)) return;
      if (error.status === 404) {
        publishKnown.delete(post.sourceId);
        onDone();
        return;
      }
      publishFailure(error);
      button.disabled = false;
    }
  });
}

async function openCommunityPublish(dream, action) {
  const view = beginPublishView(publishLabel());
  try {
    const { post } = await publishRequest('/mine?source=' + encodeURIComponent(dream.id));
    if (!publishViewActive(view)) return;
    if (post) {
      publishKnown.set(dream.id, post.id);
      action.textContent = publishWords('已发布 · 管理', 'Published · Manage');
      showPublishedDream(post, dream, action, view);
    } else {
      publishKnown.delete(dream.id);
      action.textContent = publishLabel();
      showPublishForm(dream, action, view);
    }
  } catch (error) {
    if (publishViewActive(view)) publishFailure(error);
  } finally {
    if (publishViewActive(view)) publishBody.removeAttribute('aria-busy');
  }
}

function showPublishedDream(post, dream, action, view) {
  $('#publishTitle').textContent = publishWords('已发布', 'Published');
  const withdraw = makeWithdrawButton(post, view, () => openCommunityPublish(dream, action));
  publishBody.replaceChildren(makePostLink(post), withdraw);
}

function labelledPublishField(labelText, field) {
  const label = document.createElement('label');
  label.append(labelText, field);
  return label;
}

function showPublishForm(dream, action, view) {
  const form = document.createElement('form');
  form.id='publicDreamForm';
  const fields=document.createElement('div');fields.className='publish-fields';
  const title = document.createElement('input');
  title.name = 'title';
  title.required = true;
  title.maxLength = 100;
  title.placeholder = publishWords('给公开版本取一个标题','Give the public version a title');
  if(typeof dream.title==='string')title.value=dream.title.slice(0,title.maxLength);
  const body = document.createElement('textarea');
  body.name = 'text';
  body.required = true;
  body.maxLength = 10000;
  body.placeholder = publishWords('只写愿意公开的片段…','Enter only the words you want to share…');
  const name = document.createElement('input');
  name.name = 'displayName';
  name.maxLength = 40;
  name.placeholder = publishWords('填写这条帖子的公开昵称', 'Enter a public nickname for this post');
  const authorMode=document.createElement('select');
  authorMode.name='authorMode';
  authorMode.append(new Option(publishWords('匿名','Anonymous'),'anonymous'),new Option(publishWords('使用昵称','Use a nickname'),'nickname'));

  const notice = document.createElement('p');
  notice.textContent = publishWords(
    '画布和封面会使用下面的文字。即使不显示正文，文字仍可能在画布上读到。',
    'The canvas and cover use the words below. They may be readable in the artwork even when the separate text is hidden.'
  );
  fields.append(notice,
    labelledPublishField(publishWords('公开标题', 'Public title'), title),
    labelledPublishField(publishWords('用于画布的公开文字', 'Public words for the artwork'), body));
  if (canUseDisplayName()) {
    const nameField=labelledPublishField(publishWords('公开昵称','Public nickname'),name);
    const syncAuthor=()=>{nameField.hidden=authorMode.value!=='nickname';name.disabled=nameField.hidden;name.required=!nameField.hidden;};
    fields.append(labelledPublishField(publishWords('发布身份','Public identity'),authorMode),nameField);
    authorMode.onchange=syncAuthor;syncAuthor();
  } else {
    const guestNotice = document.createElement('p');
    guestNotice.textContent = publishWords('你将以匿名游客发帖。请使用同一浏览器的「我的发布」撤回。', 'You’re posting anonymously as a guest. Use My posts in this browser to withdraw it.');
    fields.append(guestNotice);
  }

  const checkbox=(key,label)=>{
    const field=document.createElement('input');field.type='checkbox';field.name=key;
    const row=document.createElement('label');row.className='publish-check';row.append(field,label);fields.append(row);
    return field;
  };
  const showText=checkbox('showText',publishWords('显示公开正文','Show the public description'));
  const showKeywords=checkbox('showKeywords',publishWords('在画面下显示识别关键词','Show recognised keywords under the artwork'));
  const useOriginal=makePublishButton(publishWords('带入原文再编辑','Copy in the original text'),()=>{
    if(body.value.trim()&&!confirm(publishWords('替换当前填写的公开文字？','Replace the current public words?')))return;
    body.value=dream.text;body.focus();updateCover();
  });
  const cover=document.createElement('canvas');
  cover.width=360;cover.height=220;cover.className='publish-thumb';cover.hidden=true;
  cover.setAttribute('aria-label',publishWords('公开封面预览','Public cover preview'));
  const preview=document.createElement('div');preview.className='publish-preview';preview.tabIndex=-1;
  const previewTitle=document.createElement('h3');
  previewTitle.textContent=publishWords('公开作品预览','Public artwork preview');
  const emptyPreview=document.createElement('p');
  emptyPreview.textContent=publishWords('写入公开文字后，这里会显示封面。','The cover appears here when you enter public words.');
  preview.append(previewTitle,emptyPreview,cover);
  function updateCover(){
    cover.hidden=!body.value.trim();
    emptyPreview.hidden=!cover.hidden;
    if(!cover.hidden)drawCommunityCover(cover,body.value.trim(),dream.emo);
  }
  let coverTimer;
  body.addEventListener('input',()=>{
    clearTimeout(coverTimer);coverTimer=setTimeout(()=>{if(publishViewActive(view))updateCover();},160);
  });
  fields.append(useOriginal);

  const submit = document.createElement('button');
  submit.className = 'publish-primary';
  submit.textContent = publishWords('确认发布', 'Confirm publication');
  const showPreview=makePublishButton(publishWords('查看公开预览 ↓','Review public preview ↓'),()=>{
    if(!form.reportValidity()||!body.value.trim())return;
    updateCover();preview.focus({preventScroll:true});preview.scrollIntoView({block:'start'});
  },'tbtn publish-review');
  fields.append(showPreview);
  preview.append(submit);
  form.append(fields,preview);
  form.onsubmit = async event => {
    event.preventDefault();
    if (!title.value.trim() || !body.value.trim()) {
      publishStatus.textContent = publishWords('请填写标题和正文。', 'Enter a title and text.');
      return;
    }
    if(authorMode.value==='nickname'&&!name.value.trim()){
      publishStatus.textContent=publishWords('请填写公开昵称。','Enter a public nickname.');name.focus();return;
    }
    submit.disabled = true;
    publishStatus.textContent = '';
    try {
      updateCover();
      const { post } = await publishRequest('', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          sourceId: dream.id, title: title.value, text: body.value, displayName: authorMode.value==='nickname'?name.value:'',
          mood: EMO[dream.emo] ? dream.emo : 'calm',
          thumbnail:cover.toDataURL('image/jpeg',.76),
          showText:showText.checked,showKeywords:showKeywords.checked
        })
      });
      publishKnown.set(dream.id, post.id);
      clearCommunityFeed();
      action.textContent = publishWords('已发布 · 管理', 'Published · Manage');
      if (publishViewActive(view)) showPublishedDream(post, dream, action, view);
    } catch (error) {
      if (!publishViewActive(view)) return;
      if (error.status === 409) { openCommunityPublish(dream, action); return; }
      publishFailure(error);
      submit.disabled = false;
    }
  };
  publishBody.append(form);
}

function openMyCommunityPosts() {
  const view = beginPublishView(myPostsLabel());
  const list = document.createElement('ul');
  const more = makePublishButton(publishWords('加载更多', 'Load more'), () => load(cursor));
  let cursor = null;
  more.hidden = true;
  publishBody.append(list, more);

  async function load(next) {
    more.disabled = true;
    publishStatus.textContent = '';
    try {
      const { posts, nextCursor } = await publishRequest('/mine' + (next ? '?cursor=' + encodeURIComponent(next) : ''));
      if (!publishViewActive(view)) return;
      cursor = nextCursor;
      for (const post of posts) {
        publishKnown.set(post.sourceId, post.id);
        const row = document.createElement('li');
        row.append(makePostLink(post), makeWithdrawButton(post, view, () => {
          row.remove();
          renderArchive();
          if (!list.childElementCount && !cursor) publishStatus.textContent = publishWords('你还没有发布梦境。', 'You have no published dreams.');
        }));
        list.append(row);
      }
      more.hidden = !cursor;
      more.textContent = publishWords('加载更多', 'Load more');
      if (!list.childElementCount) publishStatus.textContent = publishWords('你还没有发布梦境。', 'You have no published dreams.');
    } catch (error) {
      if (!publishViewActive(view)) return;
      publishFailure(error);
      more.hidden = false;
      more.textContent = publishWords('重试', 'Retry');
    } finally {
      more.disabled = false;
      if (publishViewActive(view)) publishBody.removeAttribute('aria-busy');
    }
  }
  load(null);
}
