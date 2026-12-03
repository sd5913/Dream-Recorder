import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';

const origin = 'https://dream.example';
const secret = 'community-test-session-secret-independent-of-production';
const path = '/api/community';

function setup() {
  const database = new DatabaseSync(':memory:');
  database.exec(readFileSync(new URL('../migrations/0002_community_posts.sql', import.meta.url), 'utf8'));
  database.exec(readFileSync(new URL('../migrations/0003_community_engagement.sql', import.meta.url), 'utf8'));
  database.exec(readFileSync(new URL('../migrations/0004_community_keywords.sql', import.meta.url), 'utf8'));
  database.exec(readFileSync(new URL('../migrations/0005_community_caption.sql', import.meta.url), 'utf8'));
  const DB = { prepare(sql) {
    const statement = database.prepare(sql);
    return { bind(...args) {
      return {
        async first() { return statement.get(...args) ?? null; },
        async all() { return { results: statement.all(...args) }; },
        async run() { return { meta: statement.run(...args) }; }
      };
    } };
  } };
  return (route, { method = 'GET', account, guestCookie, body, from = origin } = {}) => {
    const headers = { origin: from };
    if (guestCookie) headers.cookie = guestCookie;
    if (account) {
      const value = account + '.' + (Date.now() + 60000);
      const accountCookie = 'dream_session=' + value + '.' + createHmac('sha256', secret).update(value).digest('base64url');
      headers.cookie = [headers.cookie, accountCookie].filter(Boolean).join('; ');
    }
    if (body) headers['content-type'] = 'application/json';
    return worker.fetch(new Request(origin + route, { method, headers, body: body && JSON.stringify(body) }), { DB, SESSION_SECRET: secret });
  };
}

const dream = { sourceId: 'archive-1', title: 'Moon at sea', text: 'A moon was floating over the waves.', displayName: 'Night Owl', mood: 'calm' };

test('only the explicit snapshot is public and only its owner can withdraw it', async () => {
  const request = setup();
  const publish = (account, body = dream, from) => request(path, { account, body, from, method: 'POST' });
  assert.equal((await publish('101', dream, 'https://other.example')).status, 403);
  assert.equal((await publish('101', { ...dream, thumbnail: 'https://other.example/image.png' })).status, 400);
  assert.equal((await publish('101', { ...dream, text: 'x'.repeat(10001) })).status, 400);
  const created = await publish('101', { ...dream, privateField: 'must stay private' });
  assert.equal(created.status, 201);
  const { post } = await created.json();
  assert.equal((await publish('101')).status, 409);
  const { posts } = await (await request(path)).json();
  assert.deepEqual(Object.keys(posts[0]).sort(), ['commentCount', 'createdAt', 'displayName', 'excerpt', 'id', 'likes', 'mood', 'thumbnail', 'title']);
  const detail = await (await request(path + '/' + post.id)).json();
  const ownerList=await (await request(path+'/mine',{account:'101'})).json();
  assert.equal(ownerList.posts[0].text,dream.text);
  assert.equal(ownerList.posts[0].sourceId,dream.sourceId);
  assert.equal(detail.post.text, dream.text);
  assert.equal(detail.post.showKeywords,true);
  assert.equal(detail.post.sourceId, undefined);
  assert.equal(detail.post.ownerId, undefined);
  assert.equal(detail.post.privateField, undefined);
  assert.deepEqual(await (await request(path + '/mine')).json(), { posts: [], nextCursor: null });
  assert.equal((await (await request(path + '/mine?source=archive-1', { account: '101' })).json()).post.id, post.id);
  assert.equal((await (await request(path + '/mine?source=archive-1', { account: '202' })).json()).post, null);
  assert.equal((await request(path + '/' + post.id, { method: 'DELETE', account: '202' })).status, 404);
  assert.equal((await request(path + '/' + post.id, { method: 'DELETE', account: '101' })).status, 200);
  assert.equal((await request(path + '/' + post.id)).status, 404);
  assert.deepEqual((await (await request(path)).json()).posts, []);
});

test('guests publish anonymously and only their browser can manage the post', async () => {
  const request = setup();
  const draft = { method: 'POST', body: { ...dream, caption:'A note about the tide', showText: false, showKeywords: true } };
  assert.equal((await request(path, { ...draft, from: 'https://other.example' })).status, 403);
  const created = await request(path, draft);
  assert.equal(created.status, 201);
  const setCookie = created.headers.get('set-cookie');
  assert.match(setCookie, /^dream_community_guest=.*; HttpOnly; SameSite=Lax;.*; Secure$/);
  const guestCookie = setCookie.split(';')[0];
  const { post } = await created.json();
  const detail = path + '/' + post.id;
  assert.equal(post.displayName, '');
  const publicPost=(await (await request(detail)).json()).post;
  assert.equal(publicPost.displayName, '');
  assert.equal(publicPost.showText,false);
  assert.equal(publicPost.showKeywords,true);
  assert.equal(publicPost.caption,'A note about the tide');
  assert.equal((await (await request(path+'?q=tide')).json()).posts[0].id,post.id);
  assert.equal((await request(path, { ...draft, guestCookie })).status, 409);
  assert.equal((await (await request(path + '/mine?source=archive-1', { guestCookie })).json()).post.id, post.id);
  assert.equal((await (await request(path + '/mine?source=archive-1', { guestCookie, account: '101' })).json()).post, null);
  const reply=await request(detail+'/comments',{method:'POST',guestCookie,body:{text:'Reply'}});
  assert.equal(reply.status,201);
  assert.equal(reply.headers.get('set-cookie'),null);
  assert.equal((await request('/api/archive', { guestCookie })).status, 401);
  assert.equal((await request(detail, { method: 'DELETE' })).status, 404);
  assert.equal((await request(detail, { method: 'DELETE', guestCookie: guestCookie + 'x' })).status, 404);
  assert.equal((await request(detail, { method: 'DELETE', guestCookie, from: 'https://other.example' })).status, 403);
  assert.equal((await request(detail, { method: 'DELETE', guestCookie })).status, 200);
});

test('engagement excludes private identifiers and hidden excerpts', async()=>{
  const request=setup();
  const {post}=await (await request(path,{method:'POST',account:'101',body:{...dream,showText:false}})).json();
  const detail=path+'/'+post.id, like=detail+'/like', comments=detail+'/comments';
  assert.equal((await request(like,{method:'PUT',account:'202',from:'https://other.example'})).status,403);
  for(let i=0;i<2;i++)assert.equal((await request(like,{method:'PUT',account:'202'})).status,200);
  const writer={method:'POST',account:'202'};
  assert.equal((await request(comments,{...writer,body:{text:'   '}})).status,400);
  assert.equal((await request(comments,{...writer,body:{text:'x'.repeat(281)}})).status,400);
  assert.equal((await request(comments,{...writer,body:{text:'I dreamed it too.',dreamReply:true}})).status,201);
  const guest=await (await request(detail)).json();
  assert.equal(guest.post.showText,false);
  assert.equal(guest.post.excerpt,'');
  assert.deepEqual([guest.engagement.likes,guest.engagement.liked,guest.engagement.canInteract],[1,false,true]);
  assert.equal(guest.engagement.comments[0].dreamReply,1);
  assert.deepEqual(Object.keys(guest.engagement.comments[0]).sort(),['createdAt','displayName','dreamReply','id','text']);
  const member=await (await request(detail,{account:'202'})).json();
  assert.equal(member.engagement.liked,true);
  const feed=await (await request(path)).json();
  assert.deepEqual([feed.posts[0].likes,feed.posts[0].commentCount],[1,1]);
  assert.equal((await request(like,{method:'DELETE',account:'101'})).status,200);
  assert.equal((await (await request(detail)).json()).engagement.likes,1);
  assert.deepEqual((await (await request(path+'?activity=liked')).json()).posts,[]);
  assert.equal((await request(path+'?activity=unknown',{account:'202'})).status,400);
  const activity=async kind=> (await (await request(path+'?activity='+kind,{account:'202'})).json()).posts.map(entry=>entry.id);
  assert.deepEqual(await activity('liked'),[post.id]);
  assert.deepEqual(await activity('commented'),[post.id]);
  assert.deepEqual((await (await request(path+'?activity=commented',{account:'101'})).json()).posts,[]);
  assert.equal((await request(like,{method:'DELETE',account:'202'})).status,200);
  assert.deepEqual(await activity('liked'),[]);
  assert.deepEqual(await activity('commented'),[post.id]);
  assert.equal((await (await request(detail)).json()).engagement.likes,0);
  await request(detail,{method:'DELETE',account:'101'});
  assert.equal((await request(comments,{...writer,body:{text:'Late reply'}})).status,404);
});

test('anonymous guests can like and reply and remember their own activity', async()=>{
  const request=setup();
  const {post}=await (await request(path,{method:'POST',account:'101',body:dream})).json();
  const detail=path+'/'+post.id,like=detail+'/like',comments=detail+'/comments';
  assert.equal((await request(like,{method:'PUT',from:'https://other.example'})).status,403);
  assert.equal((await request(comments,{method:'POST',body:{text:''}})).headers.get('set-cookie'),null);
  const liked=await request(like,{method:'PUT'});
  assert.equal(liked.status,200);
  const guestCookie=liked.headers.get('set-cookie').split(';')[0];
  assert.equal((await liked.json()).engagement.liked,true);
  const repeated=await request(like,{method:'PUT',guestCookie});
  assert.equal(repeated.headers.get('set-cookie'),null);
  assert.equal((await repeated.json()).engagement.likes,1);
  const reply=await request(comments,{method:'POST',guestCookie,body:{text:'I saw it too.',dreamReply:true,displayName:'Not mine'}});
  assert.equal(reply.status,201);
  const comment=(await reply.json()).engagement.comments[0];
  assert.deepEqual([comment.displayName,comment.dreamReply],['',1]);
  for(const kind of ['liked','commented']){
    const route=path+'?activity='+kind;
    assert.deepEqual((await (await request(route,{guestCookie})).json()).posts.map(item=>item.id),[post.id]);
    assert.deepEqual((await (await request(route)).json()).posts,[]);
    assert.deepEqual((await (await request(route,{guestCookie,account:'202'})).json()).posts,[]);
  }
  const firstComment=await request(comments,{method:'POST',body:{text:'Hello from another browser.'}});
  assert.equal(firstComment.status,201);
  assert.ok(firstComment.headers.get('set-cookie'));
  assert.equal((await request(like,{method:'DELETE',guestCookie})).status,200);
  assert.deepEqual((await (await request(path+'?activity=liked',{guestCookie})).json()).posts,[]);
  assert.equal((await (await request(detail)).json()).engagement.likes,0);
});

test('cursor pagination returns each post exactly once', async () => {
  const request = setup();
  for (let i = 0; i < 15; i++) {
    assert.equal((await request(path, { method: 'POST', account: '101', body: { ...dream, sourceId: String(i) } })).status, 201);
  }
  const first = await (await request(path)).json();
  const second = await (await request(path + '?cursor=' + encodeURIComponent(first.nextCursor))).json();
  assert.equal(first.posts.length, 12);
  assert.equal(second.nextCursor, null);
  assert.equal(new Set([...first.posts, ...second.posts].map(post => post.id)).size, 15);
  assert.equal((await request(path + '?cursor=bad')).status, 400);
});

test('search uses public titles and visible text and trends draw on recent public artwork', async()=>{
  const request=setup();
  const publish=async draft=>(await (await request(path,{method:'POST',account:'101',body:{...dream,...draft}})).json()).post;
  const moon=await publish({sourceId:'moon',title:'海上月亮',text:'梦见大海和一艘船。'});
  const hidden=await publish({sourceId:'stairs',title:'Midnight',text:'The stairs opened into a cloud.',showText:false,mood:'strange'});
  await publish({sourceId:'wood',title:'Forest',text:'I walked through a forest.',mood:'calm'});
  const angry=await publish({sourceId:'anger',title:'Storm',text:'I felt furious.',mood:'anger'});
  async function feed(params){return (await (await request(path+'?'+new URLSearchParams(params))).json()).posts;}
  assert.deepEqual((await feed({q:'大海'})).map(post=>post.id),[moon.id]);
  assert.deepEqual((await feed({q:'MIDNIGHT',mood:'strange'})).map(post=>post.id),[hidden.id]);
  assert.deepEqual(await feed({q:'stairs'}),[]);
  assert.deepEqual(await feed({q:'Midnight',mood:'calm'}),[]);
  assert.deepEqual((await feed({ids:[moon.id,hidden.id].join(','),mood:'strange'})).map(post=>post.id),[hidden.id]);
  assert.deepEqual((await feed({mood:'anger'})).map(post=>post.id),[angry.id]);
  assert.equal((await request(path+'?ids=invalid')).status,400);
  await request(path+'/'+moon.id+'/like',{method:'PUT',account:'202'});
  assert.equal((await feed({order:'liked'}))[0].id,moon.id);
  const {dreams}=await (await request(path+'/trends')).json();
  assert.ok(dreams.some(({id,text})=>id===moon.id&&text===moon.text));
  assert.ok(dreams.some(({id,text})=>id===hidden.id&&text===hidden.text));
  assert.ok(dreams.every(row=>Object.keys(row).sort().join()==='id,text'));
});
