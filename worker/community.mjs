const collection = '/api/community';
const pageSize = 12;
const idPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const moods = new Set(['calm', 'joy', 'anger', 'fear', 'sad', 'strange', 'nostalgia']);
const jpegPattern = /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/;
const feedColumns = 'id, title, excerpt, display_name AS displayName, mood, thumbnail, created_at AS createdAt';
const likeCount='(SELECT count(*) FROM community_likes WHERE post_id=community_posts.id)';

async function readJson(request, limit) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, raw = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    raw += decoder.decode(value, { stream: true });
  }

  try { return JSON.parse(raw + decoder.decode()); } catch { return null; }
}

async function readPost(request) {
  const data = await readJson(request, 112000);
  const { sourceId, title, text, caption = '', displayName = '', mood, thumbnail = '', showText = true, showKeywords = showText } = data ?? {};
  const valid = (value, max, required = true) =>
    typeof value === 'string' && value.length <= max && (!required || Boolean(value.trim()));
  if (!valid(sourceId, 128) || !valid(title, 100) || !valid(text, 10000) ||
      !valid(caption, 1000, false) || !valid(displayName, 40, false) || !moods.has(mood) ||
      typeof showText !== 'boolean' || typeof showKeywords !== 'boolean' || !valid(thumbnail, 64000, false) || (thumbnail && !jpegPattern.test(thumbnail))) return null;
  return { sourceId, title: title.trim(), text: text.trim(), caption: caption.trim(), displayName: displayName.trim(), mood, thumbnail, showText, showKeywords };
}

async function listPosts(db, url, json, owner, activityUser) {
  const filters = [], values = [];
  const order=url.searchParams.get('order')||'recent';
  const popular=!owner&&order==='liked';
  if(!owner){
    const term=(url.searchParams.get('q')||'').trim(),mood=url.searchParams.get('mood');
    if(term.length>100||(mood&&!moods.has(mood))||!['recent','liked'].includes(order))return json({error:'Invalid filter'},400);
    if(term){
      filters.push('(instr(lower(title),lower(?))>0 OR instr(lower(caption),lower(?))>0 OR instr(lower(CASE WHEN show_text=1 THEN body ELSE \'\' END),lower(?))>0)');
      values.push(term,term,term);
    }
    const activity=url.searchParams.get('activity');
    if(activity){
      const table=activity==='liked'?'community_likes':'community_comments';
      filters.push(`id IN (SELECT post_id FROM ${table} WHERE user_id=?)`);
      values.push(activityUser.id);
    }
    if(mood){filters.push('mood=?');values.push(mood);}
    const selection=url.searchParams.get('ids');
    if(selection!==null){
      const ids=selection.split(',');
      if(ids.length>60||ids.some(id=>!idPattern.test(id)))return json({error:'Invalid selection'},400);
      filters.push('id IN ('+ids.map(()=>'?').join(',')+')');
      values.push(...ids);
    }
  }
  if (owner) {
    filters.push('owner_id = ?');
    values.push(owner.id);
    const source = url.searchParams.get('source');
    if (source !== null) {
      if (!source || source.length > 128) return json({ error: 'Invalid source' }, 400);
      const post = await db.prepare('SELECT ' + feedColumns + ', source_id AS sourceId FROM community_posts WHERE owner_id = ? AND source_id = ?')
        .bind(owner.id, source).first();
      return json({ post });
    }
  }
  const cursor = url.searchParams.get('cursor');
  if (cursor !== null) {
    const parts=cursor.split('.');
    const score=popular?parts.shift():null;
    const [stamp,id]=parts;
    if (parts.length!==2||!/^\d{1,13}$/.test(stamp)||!idPattern.test(id)||(popular&&!/^\d{1,10}$/.test(score))) {
      return json({ error: 'Invalid cursor' }, 400);
    }
    filters.push(popular?'('+likeCount+', created_at, id) < (?, ?, ?)':'(created_at, id) < (?, ?)');
    if(popular)values.push(Number(score));
    values.push(Number(stamp),id);
  }
  const where = filters.length ? ' WHERE ' + filters.join(' AND ') : '';
  const columns = owner ? feedColumns + ", source_id AS sourceId, CASE WHEN thumbnail='' THEN body ELSE '' END AS text" : feedColumns +
    ', '+likeCount+' AS likes' +
    ', (SELECT count(*) FROM community_comments WHERE post_id=community_posts.id) AS commentCount';
  const { results } = await db.prepare('SELECT '+columns+' FROM community_posts'+where+' ORDER BY '+(popular?'likes DESC, ':'')+'created_at DESC, id DESC LIMIT ?')
    .bind(...values, pageSize + 1).all();
  const posts = results.slice(0, pageSize);
  const last = posts.at(-1);
  return json({ posts, nextCursor: results.length > pageSize ? (popular?last.likes+'.':'')+last.createdAt+'.'+last.id : null });
}

async function engagement(db, id, user) {
  const { likes, liked, commentCount } = await db.prepare(
    'SELECT (SELECT count(*) FROM community_likes WHERE post_id=?) AS likes, ' +
    'EXISTS(SELECT 1 FROM community_likes WHERE post_id=? AND user_id=?) AS liked, ' +
    '(SELECT count(*) FROM community_comments WHERE post_id=?) AS commentCount'
  ).bind(id,id,user?.id||'',id).first();
  const { results } = await db.prepare(
    'SELECT id,display_name AS displayName,body AS text,dream_reply AS dreamReply,created_at AS createdAt ' +
    'FROM community_comments WHERE post_id=? ORDER BY created_at DESC,id DESC LIMIT 50'
  ).bind(id).all();
  return { likes, liked:Boolean(liked), commentCount, comments:results, canInteract:true };
}

async function changeEngagement(request, db, id, type, user, json) {
  if (!await db.prepare('SELECT id FROM community_posts WHERE id=?').bind(id).first()) return json({error:'Post not found'},404);
  if(type==='like'){
    if(request.method==='PUT')await db.prepare('INSERT OR IGNORE INTO community_likes (post_id,user_id) SELECT id,? FROM community_posts WHERE id=?').bind(user.id,id).run();
    else await db.prepare('DELETE FROM community_likes WHERE post_id=? AND user_id=?').bind(id,user.id).run();
  }else{
    const { text, dreamReply=false } = (await readJson(request,4096)) ?? {};
    if(typeof text!=='string'||!text.trim()||text.length>280||typeof dreamReply!=='boolean')return json({error:'Invalid comment'},400);
    const { meta }=await db.prepare(
      'INSERT INTO community_comments (id,post_id,user_id,display_name,body,dream_reply,created_at) ' +
      'SELECT ?,id,?,?,?,?,? FROM community_posts WHERE id=?'
    ).bind(crypto.randomUUID(),user.id,user.login||'',text.trim(),Number(dreamReply),Date.now(),id).run();
    if(!meta.changes)return json({error:'Post not found'},404);
  }
  return json({ engagement:await engagement(db,id,user) },type==='comments'?201:200,
    user.cookie?{'set-cookie':user.cookie}:{});
}

export async function handleCommunity(request, url, env, { json, session, guestCommunitySession, createGuestCommunitySession }) {
  const { pathname } = url;
  const { method } = request;
  const id = pathname.slice(collection.length + 1);
  const db = env.DB;
  const viewer = async()=>await session(request,env)||await guestCommunitySession(request,env);

  if (pathname === collection && method === 'GET') {
    const activity=url.searchParams.get('activity');
    if(!activity)return listPosts(db,url,json);
    if(!['liked','commented'].includes(activity))return json({error:'Invalid activity'},400);
    const user=await viewer();
    return user?listPosts(db,url,json,null,user):json({posts:[],nextCursor:null});
  }
  if(pathname===collection+'/trends'&&method==='GET'){
    const {results}=await db.prepare('SELECT id,body AS text FROM community_posts WHERE created_at>=? ORDER BY created_at DESC,id DESC LIMIT 60')
      .bind(Date.now()-7*86400000).all();
    return json({dreams:results});
  }
  if (idPattern.test(id) && method === 'GET') {
    const post = await db.prepare('SELECT ' + feedColumns + ', body AS text, caption, show_text AS showText, COALESCE(show_keywords,show_text) AS showKeywords FROM community_posts WHERE id = ?').bind(id).first();
    if(!post)return json({error:'Post not found'},404);
    post.showText=Boolean(post.showText);
    post.showKeywords=Boolean(post.showKeywords);
    return json({post,engagement:await engagement(db,id,await viewer())});
  }

  const mine = pathname === collection + '/mine' && method === 'GET';
  const publish = pathname === collection && method === 'POST';
  const withdraw = idPattern.test(id) && method === 'DELETE';
  const [target, action, extra] = id.split('/');
  const interact = extra===undefined && idPattern.test(target) &&
    ((action==='like'&&(method==='PUT'||method==='DELETE'))||(action==='comments'&&method==='POST'));
  if (!mine && !publish && !withdraw && !interact) return json({ error: 'Not found' }, 404);
  if (!mine && request.headers.get('origin') !== url.origin) return json({ error: 'Invalid origin' }, 403);
  const user = await session(request, env);
  let owner = user || await guestCommunitySession(request, env);
  if(interact){
    owner ||= await createGuestCommunitySession(url,env);
    return changeEngagement(request,db,target,action,owner,json);
  }
  if (mine) {
    if (owner) return listPosts(db, url, json, owner);
    return json(url.searchParams.has('source') ? { post: null } : { posts: [], nextCursor: null });
  }

  if (withdraw) {
    if (!owner) return json({ error: 'Post not found' }, 404);
    const { meta } = await db.prepare('DELETE FROM community_posts WHERE id = ? AND owner_id = ?').bind(id, owner.id).run();
    return meta.changes ? json({ withdrawn: true }) : json({ error: 'Post not found' }, 404);
  }

  const draft = await readPost(request);
  if (!draft) return json({ error: 'Invalid post' }, 400);
  owner ||= await createGuestCommunitySession(url, env);
  const postId = crypto.randomUUID(), createdAt = Date.now();
  const { sourceId, title, text, caption, mood, thumbnail, showText, showKeywords } = draft;
  const displayName = user ? draft.displayName : '';
  const excerpt = showText ? Array.from(text.replace(/\s+/gu, ' ')).slice(0, 160).join('') : '';
  const { meta } = await db.prepare(
    'INSERT INTO community_posts (id, owner_id, source_id, title, body, caption, excerpt, display_name, mood, thumbnail, created_at, show_text, show_keywords) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(owner_id, source_id) DO NOTHING'
  ).bind(postId, owner.id, sourceId, title, text, caption, excerpt, displayName, mood, thumbnail, createdAt, Number(showText), Number(showKeywords)).run();
  if (!meta.changes) return json({ error: 'Dream already published' }, 409);
  return json({ post: { id: postId, sourceId, title, text, caption, excerpt, displayName, mood, thumbnail, createdAt, showText, showKeywords } }, 201,
    owner.cookie ? { 'set-cookie': owner.cookie } : {});
}
