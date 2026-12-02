'use strict';

Object.assign(STR.zh,{
  calendarTitle:'梦境日历',calendarIntro:'按日期回看你的梦。',previousMonth:'上个月',nextMonth:'下个月',selectCalendarDay:'选择有标记的日期',
  profileTitle:'个人中心',profileIntro:'看看你记录梦境的节奏与主题。',profileThemes:'常见情绪与主题',openArchive:'打开我的梦境',guestProfile:'游客 · 此浏览器',cloudProfile:'GitHub 云端档案',
  totalDreams:'记录总数',recordingStreak:'连续记录',commonMood:'常见情绪',tagCount:'使用标签',calendarWeekdays:['日','一','二','三','四','五','六'],dayDreamCount:n=>`${n} 条梦境`,
  archiveSearch:'搜索我的梦境',allMoods:'所有情绪',allTags:'所有标签',dateFrom:'开始日期',dateTo:'结束日期',clearFilters:'清除筛选',moodTags:'情绪与主题标签',tagsPlaceholder:'用逗号分隔，例如：飞行、焦虑、家人',
  aiAnalysis:'AI 梦境分析',aiPrivacy:'分析前请确认：这条梦境文字将发送到 Cloudflare Workers AI，可能产生服务用量费用；分析结果不会保存。',aiConsent:'我同意将这条梦境发送给 AI 分析',analyzeDream:'分析这条梦',aiLoading:'正在整理这条梦境的线索…',aiUnavailable:'分析服务暂不可用，请稍后再试。',aiRequiresLogin:'AI 分析目前需要登录账号。',aiRateLimit:'今天的分析次数已用完，请明天再试。',aiDisclaimer:'这是一种自我探索的阅读方式，不是心理诊断。',
  weekdayShort:['日','一','二','三','四','五','六']
});
Object.assign(STR.en,{
  calendarTitle:'Dream calendar',calendarIntro:'Revisit your dreams by date.',previousMonth:'Previous month',nextMonth:'Next month',selectCalendarDay:'Choose a marked day',
  profileTitle:'Profile',profileIntro:'See the rhythm and themes in your dream journal.',profileThemes:'Frequent moods and themes',openArchive:'Open my dreams',guestProfile:'Guest · this browser',cloudProfile:'GitHub cloud archive',
  totalDreams:'Dreams recorded',recordingStreak:'Current streak',commonMood:'Common mood',tagCount:'Tags used',calendarWeekdays:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],dayDreamCount:n=>`${n} ${n===1?'dream':'dreams'}`,
  archiveSearch:'Search my dreams',allMoods:'All moods',allTags:'All tags',dateFrom:'From date',dateTo:'To date',clearFilters:'Clear filters',moodTags:'Mood and theme tags',tagsPlaceholder:'Separate with commas, e.g. flying, anxious, family',
  aiAnalysis:'AI dream analysis',aiPrivacy:'Before analysis: this dream text will be sent to Cloudflare Workers AI and may incur usage charges. The result will not be saved.',aiConsent:'I agree to send this dream for AI analysis',analyzeDream:'Analyse this dream',aiLoading:'Reflecting on this dream…',aiUnavailable:'Analysis is unavailable right now. Please try again.',aiRequiresLogin:'AI analysis currently requires a signed-in account.',aiRateLimit:'You have reached today’s analysis limit. Try again tomorrow.',aiDisclaimer:'A prompt for self-reflection, not a psychological diagnosis.',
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

$('#aiConsent').onchange=event=>{$('#analyzeDream').disabled=!event.target.checked;};
let analysisEntryId='';
function prepareDreamAnalysis(entry){
  analysisEntryId=entry.id;$('#aiConsent').checked=false;$('#analyzeDream').disabled=true;$('#dreamAnalysisStatus').textContent='';$('#dreamAnalysisResult').hidden=true;$('#dreamAnalysisResult').textContent='';
  $('#analyzeDream').onclick=async()=>{
    if(!$('#aiConsent').checked)return;
    const button=$('#analyzeDream'),status=$('#dreamAnalysisStatus');button.disabled=true;status.textContent=tx('aiLoading');
    try{
      const response=await fetch('/api/analyze',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({text:entry.text,mood:entry.emo,tags:normaliseDreamTags(entry.tags)})});
      if(response.status===401){status.textContent=tx('aiRequiresLogin');return;}
      if(response.status===429){status.textContent=tx('aiRateLimit');return;}
      if(!response.ok)throw new Error('analysis unavailable');
      const result=await response.json(),box=$('#dreamAnalysisResult');box.textContent=result.analysis+'\n\n'+tx('aiDisclaimer');box.hidden=false;status.textContent='';
    }catch{status.textContent=tx('aiUnavailable');}
    finally{if(analysisEntryId===entry.id)button.disabled=!$('#aiConsent').checked;}
  };
}
function refreshProductivityLanguage(){
  const mood=$('#archiveMoodFilter'),selected=mood.value;
  mood.replaceChildren(new Option(tx('allMoods'),''),...Object.keys(EMO).map(key=>new Option(emoName(key),key)));
  mood.value=selected;
  if(typeof renderCalendar==='function')renderCalendar();
  if(typeof renderProfile==='function')renderProfile();
}
