'use strict';

Object.assign(STR.zh,{
  calendarTitle:'梦境日历',calendarIntro:'按日期回看你的梦。',previousMonth:'上个月',nextMonth:'下个月',selectCalendarDay:'选择有标记的日期',
  profileTitle:'个人中心',profileIntro:'看看你记录梦境的节奏与主题。',profileThemes:'常见情绪与主题',openArchive:'打开我的梦境',guestProfile:'游客 · 此浏览器',cloudProfile:'GitHub 云端档案',
  totalDreams:'记录总数',recordingStreak:'连续记录',commonMood:'常见情绪',tagCount:'使用标签',calendarWeekdays:['日','一','二','三','四','五','六'],dayDreamCount:n=>`${n} 条梦境`,
  archiveSearch:'搜索我的梦境',allMoods:'所有情绪',allTags:'所有标签',dateFrom:'开始日期',dateTo:'结束日期',clearFilters:'清除筛选',moodTags:'情绪与主题标签',tagsPlaceholder:'用逗号分隔，例如：飞行、焦虑、家人',
  aiAnalysis:'梦境解读',aiPrivacy:'初次解读会发送这条梦境；再次解读还会发送你选择的答案。内容会发送至 Cloudflare Workers AI，可能产生用量费用，结果不会保存到存档。每个账号每天最多请求 10 次。',analysisTeaser:'梦里的画面或许藏着一条线索。让我们从最鲜明的细节开始读起。',openAnalysis:'看看这场梦在说什么',analysisEyebrow:'DREAM READING',analysisDialogTitle:'聆听梦的呼唤',aiConsent:'我同意将这条梦境及我选择的补充内容发送给 AI',startAnalysis:'开始解梦',firstReading:'给你的解读',analysisQuestions:'想让解读更贴近你？（可选）',supplementHint:'选你觉得接近的一项，也可以什么都不选。',deepenAnalysis:'把这些线索带入解读',refinedReading:'结合你的选择，再读一次',restartAnalysis:'重新解读',answerPlaceholder:'添加你自己的联想（可选）',aiLoading:'正在读这场梦里的线索…',aiRefining:'正在把你的选择带入解读…',aiUnavailable:'分析服务暂不可用，请稍后再试。',aiRequiresLogin:'AI 分析目前需要登录账号。',aiRateLimit:'今天的模型请求次数已用完，请明天再试。',aiNeedAnswer:'选中至少一项，再继续深化。',aiDisclaimer:'这是一种自我探索的阅读方式，不是心理诊断。',dreamThreadLabel:'你这场梦的主线',dreamImagesLabel:'你梦里的关键意象',dreamMoodArcLabel:'你在梦里的情绪变化',dreamMeaningLabel:'给你的一种可能解读',fortuneLabel:'梦后签',reopenFortune:'重看这场梦的签文',openFortuneForDay:'查看当天的梦后签',fortuneForYou:'为你而读',fortuneFooter:'愿你带着一线微光回到今天',fortuneGradeCalm:'平签 · 静',fortuneGradeJoy:'吉签 · 喜',fortuneGradeFear:'平签 · 守',fortuneGradeSad:'平签 · 缓',fortuneGradeStrange:'中吉 · 变',fortuneGradeNostalgia:'平签 · 念',
  weekdayShort:['日','一','二','三','四','五','六']
});
Object.assign(STR.en,{
  calendarTitle:'Dream calendar',calendarIntro:'Revisit your dreams by date.',previousMonth:'Previous month',nextMonth:'Next month',selectCalendarDay:'Choose a marked day',
  profileTitle:'Profile',profileIntro:'See the rhythm and themes in your dream journal.',profileThemes:'Frequent moods and themes',openArchive:'Open my dreams',guestProfile:'Guest · this browser',cloudProfile:'GitHub cloud archive',
  totalDreams:'Dreams recorded',recordingStreak:'Current streak',commonMood:'Common mood',tagCount:'Tags used',calendarWeekdays:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],dayDreamCount:n=>`${n} ${n===1?'dream':'dreams'}`,
  archiveSearch:'Search my dreams',allMoods:'All moods',allTags:'All tags',dateFrom:'From date',dateTo:'To date',clearFilters:'Clear filters',moodTags:'Mood and theme tags',tagsPlaceholder:'Separate with commas, e.g. flying, anxious, family',
  aiAnalysis:'Dream reading',aiPrivacy:'The first reading sends this dream to Cloudflare Workers AI. A deeper reading also sends the choices you select. Usage charges may apply. Results are not saved to the archive. Each account can make up to 10 model requests per day.',analysisTeaser:'There may be a thread hidden in these images. Let’s begin with the details that stand out.',openAnalysis:'See what this dream may be saying',analysisEyebrow:'DREAM READING',analysisDialogTitle:'Listen to the dream’s call',aiConsent:'I agree to send this dream and any choices I make to AI',startAnalysis:'Start dream reading',firstReading:'A reading for you',analysisQuestions:'Want to make the reading more personal? (optional)',supplementHint:'Choose what feels close to you, or skip these questions.',deepenAnalysis:'Read again with these clues',refinedReading:'A deeper reading for you',restartAnalysis:'Start a new reading',answerPlaceholder:'Add your own association (optional)',aiLoading:'Reading the threads in your dream…',aiRefining:'Bringing your choices into the reading…',aiUnavailable:'Your reading is unavailable right now. Please try again.',aiRequiresLogin:'Sign in to receive your dream reading.',aiRateLimit:'You have used today’s model request limit. Try again tomorrow.',aiNeedAnswer:'Choose at least one option to continue.',aiDisclaimer:'A prompt for self-reflection, not a psychological diagnosis.',dreamThreadLabel:'The thread in your dream',dreamImagesLabel:'Images in your dream',dreamMoodArcLabel:'Your emotional movement',dreamMeaningLabel:'One possible reading for you',fortuneLabel:'Dream slip',reopenFortune:'Reopen your dream slip',openFortuneForDay:'Open the dream slip for this day',fortuneForYou:'A note for you',fortuneFooter:'May you carry a little light into today',fortuneGradeCalm:'Steady · Stillness',fortuneGradeJoy:'Bright · Share',fortuneGradeFear:'Steady · Ground',fortuneGradeSad:'Gentle · Ease',fortuneGradeStrange:'Turning · Change',fortuneGradeNostalgia:'Gentle · Remember',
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
const analysisDialog=$('#dreamAnalysisDialog');
function analysisContext(entry){return JSON.stringify({text:entry.text,mood:entry.emo,tags:normaliseDreamTags(entry.tags)});}
function addReadingBlock(container,title,content){
  if(!content)return;
  const block=document.createElement('section'),heading=document.createElement('h4'),body=document.createElement('p');
  block.className='analysis-reading-block';heading.textContent=title;body.textContent=content;block.append(heading,body);container.append(block);
}
function renderDreamReading(container,reading){
  container.replaceChildren();if(!reading)return;
  addReadingBlock(container,tx('dreamThreadLabel'),reading.thread);
  if(Array.isArray(reading.moments)&&reading.moments.length){
    const block=document.createElement('section'),heading=document.createElement('h4');block.className='analysis-reading-block';heading.textContent=tx('dreamImagesLabel');block.append(heading);
    reading.moments.forEach(moment=>{const item=document.createElement('div'),detail=document.createElement('strong'),possibility=document.createElement('p');item.className='analysis-moment';detail.textContent=moment.detail;possibility.textContent=moment.possibility;item.append(detail,possibility);block.append(item);});container.append(block);
  }
  addReadingBlock(container,tx('dreamMoodArcLabel'),reading.emotionalArc);
  addReadingBlock(container,tx('dreamMeaningLabel'),reading.interpretation);
}
analysisDialog.addEventListener('click',event=>{if(event.target===analysisDialog)analysisDialog.close();});
function renderAnalysisSession(entry,session){
  $('#dreamAnalysisResult').hidden=session.stage==='idle';
  $('#startDreamAnalysis').hidden=session.stage!=='idle';
  $('#analysisSupplements').hidden=session.stage!=='draft'||!session.supplements?.length;
  $('#restartDreamAnalysis').hidden=session.stage==='idle';
  renderDreamReading($('#dreamAnalysisReading'),session.reading);
  const questions=$('#dreamAnalysisQuestions');questions.replaceChildren();
  for(const [index,item] of (session.supplements||[]).entries()){
    const group=document.createElement('fieldset'),legend=document.createElement('legend'),options=document.createElement('div');
    group.className='analysis-choice-group';legend.className='analysis-choice-question';legend.textContent=item.question;options.className='analysis-choice-options';
    item.choices.forEach((choice,choiceIndex)=>{
      const label=document.createElement('label'),input=document.createElement('input'),caption=document.createElement('span');
      label.className='analysis-choice';input.type='radio';input.name=`analysis-${index}`;input.value=String(choiceIndex);input.checked=session.selections?.[index]===choiceIndex;caption.textContent=choice;
      input.addEventListener('change',()=>{session.selections[index]=choiceIndex;$('#refineDreamAnalysis').disabled=!$('#aiConsent').checked;});
      label.append(input,caption);options.append(label);
    });
    group.append(legend,options);questions.append(group);
  }
  $('#refineDreamAnalysis').disabled=!$('#aiConsent').checked||!(session.selections||[]).some(choice=>Number.isInteger(choice));
}
function requestAnalysis(stage,entry,answers=[]){
  const payload={action:stage,text:entry.text,mood:entry.emo,tags:normaliseDreamTags(entry.tags)};
  if(stage==='refine'){payload.answers=answers;payload.firstReading=analysisSessions.get(entry.id)?.reading;}
  return fetch('/api/analyze',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
}
async function sendAnalysis(stage,entry,session){
  if(!$('#aiConsent').checked)return;
  const status=$('#dreamAnalysisStatus'),button=stage==='start'?$('#startDreamAnalysis'):$('#refineDreamAnalysis');
  button.disabled=true;status.textContent=tx(stage==='start'?'aiLoading':'aiRefining');
  const answers=(session.supplements||[]).map((item,index)=>({question:item.question,answer:Number.isInteger(session.selections?.[index])?item.choices[session.selections[index]]:''})).filter(item=>item.answer);
  try{
    const response=await requestAnalysis(stage,entry,answers);
    if(analysisEntryId!==entry.id)return;
    if(response.status===401){status.textContent=tx('aiRequiresLogin');return;}
    if(response.status===429){status.textContent=tx('aiRateLimit');return;}
    if(!response.ok)throw new Error('analysis unavailable');
    const result=await response.json();
    if(!result.reading||typeof result.reading.thread!=='string'||!Array.isArray(result.reading.moments))throw new Error('invalid analysis');
    if(stage==='start'){
      session.reading=result.reading;session.supplements=Array.isArray(result.supplements)?result.supplements:[];session.selections=[];session.stage='draft';
    }else{session.reading=result.reading;session.stage='refined';}
    renderAnalysisSession(entry,session);status.textContent='';
  }catch{if(analysisEntryId===entry.id)status.textContent=tx('aiUnavailable');}
  finally{if(analysisEntryId===entry.id)button.disabled=stage==='start'?!$('#aiConsent').checked:!$('#aiConsent').checked||!(session.selections||[]).some(choice=>Number.isInteger(choice));}
}
$('#aiConsent').onchange=event=>{
  const session=analysisSessions.get(analysisEntryId);
  $('#startDreamAnalysis').disabled=!event.target.checked;
  $('#refineDreamAnalysis').disabled=!event.target.checked||!session||!(session.selections||[]).some(choice=>Number.isInteger(choice));
};
function prepareDreamAnalysis(entry){
  analysisEntryId=entry.id;
  let session=analysisSessions.get(entry.id);
  if(!session||session.context!==analysisContext(entry)){session={context:analysisContext(entry),stage:'idle',reading:null,supplements:[],selections:[]};analysisSessions.set(entry.id,session);}
  $('#aiConsent').checked=false;$('#startDreamAnalysis').disabled=true;$('#refineDreamAnalysis').disabled=true;$('#dreamAnalysisStatus').textContent='';
  renderAnalysisSession(entry,session);
  $('#openDreamAnalysis').onclick=()=>analysisDialog.showModal();
  $('#closeDreamAnalysis').onclick=()=>$('#dreamAnalysisDialog').close();
  $('#startDreamAnalysis').onclick=()=>sendAnalysis('start',entry,session);
  $('#refineDreamAnalysis').onclick=()=>{
    if(!session.selections.some(choice=>Number.isInteger(choice))){$('#dreamAnalysisStatus').textContent=tx('aiNeedAnswer');return;}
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
