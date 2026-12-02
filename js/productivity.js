'use strict';

Object.assign(STR.zh,{
  calendarTitle:'梦境日历',calendarIntro:'按日期回看你的梦。',previousMonth:'上个月',nextMonth:'下个月',selectCalendarDay:'选择有标记的日期',
  profileTitle:'个人中心',profileIntro:'看看你记录梦境的节奏与主题。',profileThemes:'常见情绪与主题',openArchive:'打开我的梦境',guestProfile:'游客 · 此浏览器',cloudProfile:'GitHub 云端档案',
  totalDreams:'记录总数',recordingStreak:'连续记录',commonMood:'常见情绪',tagCount:'使用标签',calendarWeekdays:['日','一','二','三','四','五','六'],dayDreamCount:n=>`${n} 条梦境`,
  archiveSearch:'搜索我的梦境',allMoods:'所有情绪',allTags:'所有标签',dateFrom:'开始日期',dateTo:'结束日期',clearFilters:'清除筛选',moodTags:'情绪与主题标签',tagsPlaceholder:'用逗号分隔，例如：飞行、焦虑、家人',
  aiAnalysis:'AI 梦境分析',aiPrivacy:'初读会发送这条梦境；深化时还会发送你填写的回答。内容会发送到 Cloudflare Workers AI，可能产生用量费用，结果不会保存。每天最多 10 次模型请求。',aiConsent:'我同意将这条梦境及填写的回答发送给 AI',startAnalysis:'开始初读',firstReading:'初步阅读',analysisQuestions:'可以继续想想',deepenAnalysis:'根据回答深化',skipQuestions:'只看初读',refinedReading:'结合你的回答',restartAnalysis:'重新开始',answerPlaceholder:'写下你自己的联想（可选）',aiLoading:'正在整理这条梦境的线索…',aiRefining:'正在结合你的回答…',aiUnavailable:'分析服务暂不可用，请稍后再试。',aiRequiresLogin:'AI 分析目前需要登录账号。',aiRateLimit:'今天的模型请求次数已用完，请明天再试。',aiNeedAnswer:'至少回答一个问题，才能继续深化。',aiDisclaimer:'这是一种自我探索的阅读方式，不是心理诊断。',
  weekdayShort:['日','一','二','三','四','五','六']
});
Object.assign(STR.en,{
  calendarTitle:'Dream calendar',calendarIntro:'Revisit your dreams by date.',previousMonth:'Previous month',nextMonth:'Next month',selectCalendarDay:'Choose a marked day',
  profileTitle:'Profile',profileIntro:'See the rhythm and themes in your dream journal.',profileThemes:'Frequent moods and themes',openArchive:'Open my dreams',guestProfile:'Guest · this browser',cloudProfile:'GitHub cloud archive',
  totalDreams:'Dreams recorded',recordingStreak:'Current streak',commonMood:'Common mood',tagCount:'Tags used',calendarWeekdays:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],dayDreamCount:n=>`${n} ${n===1?'dream':'dreams'}`,
  archiveSearch:'Search my dreams',allMoods:'All moods',allTags:'All tags',dateFrom:'From date',dateTo:'To date',clearFilters:'Clear filters',moodTags:'Mood and theme tags',tagsPlaceholder:'Separate with commas, e.g. flying, anxious, family',
  aiAnalysis:'AI dream analysis',aiPrivacy:'The first reading sends this dream. Deepening also sends your answers to Cloudflare Workers AI. Usage charges may apply, and results are not saved. Up to 10 model requests per day.',aiConsent:'I agree to send this dream and my answers to AI',startAnalysis:'Start a first reading',firstReading:'First reading',analysisQuestions:'Questions to explore',deepenAnalysis:'Deepen with my answers',skipQuestions:'Keep the first reading',refinedReading:'With your reflections',restartAnalysis:'Start over',answerPlaceholder:'Add your own association (optional)',aiLoading:'Reading the details of this dream…',aiRefining:'Connecting your reflections…',aiUnavailable:'Analysis is unavailable right now. Please try again.',aiRequiresLogin:'AI analysis currently requires a signed-in account.',aiRateLimit:'You have used today’s model request limit. Try again tomorrow.',aiNeedAnswer:'Answer at least one question to continue.',aiDisclaimer:'A prompt for self-reflection, not a psychological diagnosis.',
  weekdayShort:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
});

let calendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1),calendarSelected='';
function renderProductivityRoute(section){
  $('#calendarPage').hidden=section!=='calendar';
  $('#profilePage').hidden=section!=='profile';
  if(section==='calendar')renderCalendar();
  if(section==='profile')renderProfile();
}
const localDateKey=date=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const dateKeyForEntry=entry=>Number.isFinite(entry.ts)?localDateKey(new Date(entry.ts)):'';
function renderCalendar(){
  if(!$('#calendarGrid'))return;
  const year=calendarMonth.getFullYear(),month=calendarMonth.getMonth();
  $('#calendarMonth').textContent=new Intl.DateTimeFormat(document.documentElement.lang,{month:'long',year:'numeric'}).format(calendarMonth);
  const grid=$('#calendarGrid'),weekdays=tx('calendarWeekdays'),first=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate();
  const entries=archiveEntries().filter(entry=>!entry._preset),byDay=new Map();
  for(const entry of entries){const key=dateKeyForEntry(entry);if(key){if(!byDay.has(key))byDay.set(key,[]);byDay.get(key).push(entry);}}
  grid.replaceChildren();
  for(const day of weekdays){const cell=document.createElement('span');cell.className='calendar-weekday';cell.setAttribute('role','columnheader');cell.textContent=day;grid.append(cell);}
  for(let i=0;i<first;i++){const cell=document.createElement('span');cell.className='calendar-blank';cell.setAttribute('aria-hidden','true');grid.append(cell);}
  for(let day=1;day<=days;day++){
    const date=new Date(year,month,day),key=localDateKey(date),items=byDay.get(key)||[],button=document.createElement('button');
    button.type='button';button.className='calendar-cell'+(items.length?' has-dreams':'')+(calendarSelected===key?' selected':'');button.setAttribute('role','gridcell');button.setAttribute('aria-pressed',String(calendarSelected===key));
    const number=document.createElement('span');number.textContent=day;button.append(number);
    if(items.length){const mark=document.createElement('small');mark.textContent=items.length;mark.setAttribute('aria-label',tx('dayDreamCount',items.length));button.append(mark);}
    button.disabled=!items.length;button.onclick=()=>{calendarSelected=key;renderCalendarDay(key,items);renderCalendar();};grid.append(button);
  }
  if(calendarSelected&&calendarSelected.startsWith(`${year}-${String(month+1).padStart(2,'0')}`))renderCalendarDay(calendarSelected,byDay.get(calendarSelected)||[]);
  else if(!calendarSelected)renderCalendarDay('',[]);
}
function renderCalendarDay(key,entries){
  const heading=$('#calendarDayTitle'),list=$('#calendarDayDreams');list.replaceChildren();
  if(!key){heading.textContent=tx('selectCalendarDay');return;}
  const date=new Date(`${key}T12:00:00`);heading.textContent=`${new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'full'}).format(date)} · ${tx('dayDreamCount',entries.length)}`;
  for(const entry of entries){const li=document.createElement('li'),link=document.createElement('a');link.href='#archive/'+encodeURIComponent(entry.id);link.textContent=archiveEntryTitle(entry);li.append(link);list.append(li);}
}
$('#calendarPrev').onclick=()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);calendarSelected='';renderCalendar();};
$('#calendarNext').onclick=()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);calendarSelected='';renderCalendar();};

function renderProfile(){
  if(!$('#profileStats'))return;
  const records=archiveEntries().filter(entry=>!entry._preset),name=cloudUser?.login?'@'+cloudUser.login:tx(cloudUser?'cloudProfile':'guestProfile');
  $('#profileName').textContent=name;$('#profileStorage').textContent=tx(cloudUser?'cloudProfile':'guestProfile');
  $('#profileAvatar').textContent=(cloudUser?.login||'G').slice(0,1).toUpperCase();
  const github=$('#profileGithub');if(cloudUser?.login){github.href='https://github.com/'+encodeURIComponent(cloudUser.login);github.textContent=tx('accountProfile');github.hidden=false;}else github.hidden=true;
  const dates=[...new Set(records.map(dateKeyForEntry).filter(Boolean))].sort().reverse();let streak=0;
  if(dates.length){const today=new Date(),todayKey=localDateKey(today),yesterday=new Date(today.getFullYear(),today.getMonth(),today.getDate()-1),start=dates.includes(todayKey)?today:yesterday;let cursor=new Date(start.getFullYear(),start.getMonth(),start.getDate());while(dates.includes(localDateKey(cursor))){streak++;cursor.setDate(cursor.getDate()-1);}}
  const moods=new Map(),tags=new Map();for(const record of records){if(record.emo)moods.set(record.emo,(moods.get(record.emo)||0)+1);for(const tag of normaliseDreamTags(record.tags))tags.set(tag,(tags.get(tag)||0)+1);}
  const common=[...moods].sort((a,b)=>b[1]-a[1])[0],stats=$('#profileStats');stats.replaceChildren();
  for(const [label,value] of [[tx('totalDreams'),records.length],[tx('recordingStreak'),streak],[tx('commonMood'),common?emoName(common[0]):'—'],[tx('tagCount'),tags.size]]){const card=document.createElement('article');card.className='profile-stat';const strong=document.createElement('strong');strong.textContent=value;const caption=document.createElement('span');caption.textContent=label;card.append(strong,caption);stats.append(card);}
  const tagList=$('#profileTags');tagList.replaceChildren();const ranked=[...tags].sort((a,b)=>b[1]-a[1]).slice(0,12);
  for(const [tag,count] of ranked){const chip=document.createElement('button');chip.type='button';chip.className='profile-tag';chip.textContent=`${tag} · ${count}`;chip.onclick=()=>{archiveTagFilter=tag;$('#archiveTagFilter').value=tag;location.hash='archive';renderArchive();};tagList.append(chip);}
  if(!ranked.length){const empty=document.createElement('p');empty.textContent=tx('noPersonalDreams');tagList.append(empty);}
}

const archiveSearch=$('#archiveSearch');
archiveSearch.addEventListener('submit',event=>event.preventDefault());
$('#archiveQuery').addEventListener('input',event=>{archiveQuery=event.target.value.trim();renderArchive();});
$('#archiveMoodFilter').replaceChildren(new Option(tx('allMoods'),''),...Object.keys(EMO).map(key=>new Option(emoName(key),key)));
$('#archiveMoodFilter').onchange=event=>{archiveMoodFilter=event.target.value;renderArchive();};
$('#archiveTagFilter').onchange=event=>{archiveTagFilter=event.target.value;renderArchive();};
$('#archiveFrom').onchange=event=>{archiveFrom=event.target.value;renderArchive();};
$('#archiveTo').onchange=event=>{archiveTo=event.target.value;renderArchive();};
$('#archiveClearSearch').onclick=()=>{archiveQuery=archiveMoodFilter=archiveTagFilter=archiveFrom=archiveTo='';for(const id of ['archiveQuery','archiveMoodFilter','archiveTagFilter','archiveFrom','archiveTo'])$('#'+id).value='';renderArchive();};

const analysisSessions=new Map();let analysisEntryId='';
function analysisContext(entry){return JSON.stringify({text:entry.text,mood:entry.emo,tags:normaliseDreamTags(entry.tags)});}
function renderAnalysisSession(entry,session){
  const reading=session.stage==='refined'?session.finalReading:session.reading;
  const paragraphs=reading?[reading.thread,...reading.moments.map(moment=>moment.detail+' — '+moment.possibility),reading.emotionalArc,reading.interpretation]:[];
  $('#dreamAnalysisReading').replaceChildren(...paragraphs.map(text=>{
    const paragraph=document.createElement('p');
    paragraph.className='analysis-reading-block';
    paragraph.textContent=text;
    return paragraph;
  }));
  $('#dreamAnalysisResult').hidden=session.stage==='idle';
  $('#startDreamAnalysis').hidden=session.stage!=='idle';
  const questions=$('#dreamAnalysisQuestions');questions.replaceChildren();
  for(const [index,item] of session.questions.entries()){
    const group=document.createElement('fieldset'),caption=document.createElement('legend');
    caption.textContent=item.question;
    group.append(caption);
    for(const choice of item.choices){
      const label=document.createElement('label'),radio=document.createElement('input'),description=document.createElement('span');
      label.className='analysis-choice';
      radio.type='radio';
      radio.name='analysis-choice-'+index;
      radio.checked=session.answers[index]===choice;
      radio.onchange=()=>{session.answers[index]=choice;$('#refineDreamAnalysis').disabled=!$('#aiConsent').checked;};
      description.textContent=choice;
      label.append(radio,description);
      group.append(label);
    }
    questions.append(group);
  }
  $('#analysisSupplements').hidden=session.stage!=='draft'||!session.questions.length;
  $('#refineDreamAnalysis').disabled=!$('#aiConsent').checked||!(session.answers||[]).some(answer=>answer.trim());
}
function requestAnalysis(stage,entry,answers,firstReading){
  const payload={action:stage,text:entry.text,mood:entry.emo,tags:normaliseDreamTags(entry.tags)};
  if(stage==='refine'){payload.answers=answers;payload.firstReading=firstReading;}
  return fetch('/api/analyze',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
}
async function sendAnalysis(stage,entry,session){
  if(!$('#aiConsent').checked)return;
  const status=$('#dreamAnalysisStatus'),button=stage==='start'?$('#startDreamAnalysis'):$('#refineDreamAnalysis');
  button.disabled=true;status.textContent=tx(stage==='start'?'aiLoading':'aiRefining');
  const answers=session.questions.map((item,index)=>({question:item.question,answer:session.answers[index]})).filter(item=>item.answer);
  try{
    const response=await requestAnalysis(stage,entry,answers,session.reading);
    if(analysisEntryId!==entry.id||analysisSessions.get(entry.id)!==session)return;
    if(response.status===401){status.textContent=tx('aiRequiresLogin');return;}
    if(response.status===429){status.textContent=tx('aiRateLimit');return;}
    if(!response.ok)throw new Error('analysis unavailable');
    const result=await response.json();
    if(!result.reading?.thread||!Array.isArray(result.reading.moments))throw new Error('invalid analysis');
    if(stage==='start'){
      session.reading=result.reading;session.questions=Array.isArray(result.supplements)?result.supplements:[];
      session.answers=session.questions.map(()=> '');session.stage='draft';
    }else{session.finalReading=result.reading;session.stage='refined';}
    renderAnalysisSession(entry,session);status.textContent='';
  }catch{if(analysisEntryId===entry.id)status.textContent=tx('aiUnavailable');}
  finally{if(analysisEntryId===entry.id){button.disabled=stage==='start'?!$('#aiConsent').checked:!$('#aiConsent').checked||!(session.answers||[]).some(answer=>answer.trim());}}
}
$('#aiConsent').onchange=event=>{
  const session=analysisSessions.get(analysisEntryId);
  $('#startDreamAnalysis').disabled=!event.target.checked;
  $('#refineDreamAnalysis').disabled=!event.target.checked||!session||!(session.answers||[]).some(answer=>answer.trim());
};
$('#openDreamAnalysis').onclick=()=>$('#dreamAnalysisDialog').showModal();
$('#closeDreamAnalysis').onclick=()=>$('#dreamAnalysisDialog').close();
function prepareDreamAnalysis(entry){
  analysisEntryId=entry.id;
  let session=analysisSessions.get(entry.id);
  if(!session||session.context!==analysisContext(entry)){session={context:analysisContext(entry),stage:'idle',reading:'',questions:[],answers:[],finalReading:''};analysisSessions.set(entry.id,session);}
  $('#aiConsent').checked=false;$('#startDreamAnalysis').disabled=true;$('#refineDreamAnalysis').disabled=true;$('#dreamAnalysisStatus').textContent='';
  renderAnalysisSession(entry,session);
  $('#startDreamAnalysis').onclick=()=>sendAnalysis('start',entry,session);
  $('#refineDreamAnalysis').onclick=()=>{
    if(!session.answers.some(answer=>answer.trim())){$('#dreamAnalysisStatus').textContent=tx('aiNeedAnswer');return;}
    sendAnalysis('refine',entry,session);
  };
  $('#restartDreamAnalysis').onclick=()=>{analysisSessions.delete(entry.id);prepareDreamAnalysis(entry);};
}
function refreshProductivityLanguage(){
  const mood=$('#archiveMoodFilter'),selected=mood.value;
  mood.replaceChildren(new Option(tx('allMoods'),''),...Object.keys(EMO).map(key=>new Option(emoName(key),key)));
  mood.value=selected;
  if(typeof renderCalendar==='function')renderCalendar();
  if(typeof renderProfile==='function')renderProfile();
}
