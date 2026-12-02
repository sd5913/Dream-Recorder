'use strict';

Object.assign(STR.zh,{mainNav:'主导航',createNav:'创作',archTitle:'我的梦境',settings:'个人设置',guestState:'游客',archiveDefault:'档案视图',soundVolume:'音量',saveDream:'保存梦境',sampleChoice:'示例与我的梦境',autoMood:'自动识别',editDream:'继续编辑',privateDream:'私人梦境',backArchive:'返回我的梦境',signToEngage:'登录 GitHub 后可点赞和评论'});
Object.assign(STR.en,{mainNav:'Main navigation',createNav:'Create',archTitle:'My dreams',settings:'Settings',guestState:'Guest',archiveDefault:'Archive view',soundVolume:'Volume',saveDream:'Save dream',sampleChoice:'Examples and my dreams',autoMood:'Auto-detect',editDream:'Continue editing',privateDream:'Private dream',backArchive:'Back to my dreams',signToEngage:'Sign in with GitHub to like and comment'});
Object.assign(STR.zh,{languageSetting:'界面语言',liveHint:'继续写，画面会跟着变，点「保存梦境」存档'});
Object.assign(STR.en,{languageSetting:'Language',liveHint:'The picture follows as you write. Choose Save dream to keep it.'});
Object.assign(STR.zh,{studioHeading:'把梦写成一幅画',brandSubtitle:'梦境记录',touchArtHint:'拖动画布，拨动文字',voiceShort:'语音',studioBoot:'示例画布',studioLive:'实时预览',archiveIntro:'回看旧梦，或者选一幅想分享的梦境。',communityHeading:'梦境社区',communityIntro:'点开一幅梦，拨动别人的文字。',aboutDream:'关于这条梦',dreamOriginal:'梦境原文',soundOffLabel:'关闭',soundOnLabel:'开启',touchSoundHint:'开启后，碰到画布上的文字才会发声。'});
Object.assign(STR.en,{studioHeading:'Turn your dream into a picture',brandSubtitle:'Dream journal',touchArtHint:'Drag to stir the words',voiceShort:'Voice',studioBoot:'Example canvas',studioLive:'Live preview',archiveIntro:'Revisit your dreams or choose one to share.',communityHeading:'Dream community',communityIntro:'Open a dream and stir its words.',aboutDream:'About this dream',dreamOriginal:'Dream text',soundOffLabel:'Off',soundOnLabel:'On',touchSoundHint:'Sound plays when you touch the words on a canvas.'});
Object.assign(STR.zh,{archiveFilterLabel:'筛选档案',archiveAll:'全部',archiveMine:'我的记录',noPersonalDreams:'你还没有保存梦境。'});
Object.assign(STR.en,{archiveFilterLabel:'Filter your archive',archiveAll:'All',archiveMine:'My entries',noPersonalDreams:'You haven’t saved a dream yet.'});
Object.assign(STR.zh,{archivePublished:'我的发布',backPublished:'返回我的发布',archivePublishedEmpty:'你还没有发布梦境。',archivePublishedLoading:'正在读取我的发布…',archivePublishedError:'暂时无法读取我的发布。',archiveWithdrawError:'撤回失败，请重试。'});
Object.assign(STR.en,{archivePublished:'My posts',backPublished:'Back to my posts',archivePublishedEmpty:'You haven’t published any dreams yet.',archivePublishedLoading:'Loading your posts…',archivePublishedError:'Your posts are temporarily unavailable.',archiveWithdrawError:'Could not withdraw the post. Please try again.'});
Object.assign(STR.zh,{soundVolume:'总音量',ambientVolume:'氛围音乐',touchSoundHint:'柔和的情绪音乐配合触碰时的拨弦。'});
Object.assign(STR.en,{soundVolume:'Master volume',ambientVolume:'Ambience',touchSoundHint:'Soft mood music with plucked notes when you touch the words.'});
Object.assign(STR.zh,{studioSoundOn:'声音开',studioSoundOff:'声音关'});
Object.assign(STR.en,{studioSoundOn:'Sound on',studioSoundOff:'Sound off'});
Object.assign(STR.zh,{skyExample:'示例梦境',skyOpenDream:'打开梦境',skyDeselect:'取消选中'});
Object.assign(STR.en,{skyExample:'Example dream',skyOpenDream:'Open dream',skyDeselect:'Clear selection'});
Object.assign(STR.zh,{archiveUndated:'日期未记录'});
Object.assign(STR.en,{archiveUndated:'Date unavailable'});
Object.assign(STR.zh,{manageDream:'编辑与分享',viewSavedDream:'查看档案详情',shareSavedDream:'分享到社区',shareLater:'暂不分享',publicCaption:'想说的话'});
Object.assign(STR.en,{manageDream:'Edit and share',viewSavedDream:'View archive entry',shareSavedDream:'Share to community',shareLater:'Share later',publicCaption:'A note from the author'});

function studioExamples(){
  const entries=[
    ['潮汐把月亮推近','The tide drew the moon closer','我梦见海上浮着一轮月亮。一艘小船沿着银色的波浪漂来，海风很轻。','A moon floated above the sea. A boat drifted in on silver waves.','calm'],
    ['云端的那扇门','A door in the clouds','我爬上一段没有尽头的楼梯。云里藏着一扇门，打开时，星星从门里落了下来。','I climbed an endless staircase to a door hidden in the clouds. Stars fell out when it opened.','strange'],
    ['旧屋后有一片森林','A forest behind the old house','我回到小时候的老房子。推开窗，看见树和森林，院子里的猫还在等我。','I returned to the house from my childhood. There was a forest outside the window and a cat was waiting.','nostalgia'],
    ['借一双翅膀','Borrowed wings','我从山顶跳进云里，像鸟一样飞过山和树林，第一次觉得这么自由。','I jumped into the clouds and flew like a bird over mountains and trees, feeling free.','joy'],
    ['雨落在无人的街','Rain on an empty street','城市下着雨。我撑着伞走过空荡荡的道路，远处的窗一盏盏熄灭。','It was raining in the city. I held an umbrella and walked down the empty street.','sad'],
    ['林间的火','A fire in the forest','森林里燃起一团火，红色的火光照亮树影。我看见一只眼睛，转身在黑暗里逃跑。','A fire burned in the forest, lighting up the trees. I saw an eye and ran into the dark.','fear']
  ];
  return entries.map(([zh,en,textZh,textEn,emo])=>LANG==='en'?{title:en,text:textEn,emo}:{title:zh,text:textZh,emo});
}

const archiveDefault=$('#archiveDefault');
skyView='list';
try{const value=localStorage.getItem('dream-recorder-archive-view');if(value==='list'||value==='sky')skyView=value;}catch{}
archiveDefault.value=skyView;
archiveDefault.onchange=()=>{
  try{localStorage.setItem('dream-recorder-archive-view',archiveDefault.value);}catch{}
  setSkyView(archiveDefault.value);
};
$('#archiveFilters').onclick=event=>{
  const button=event.target.closest('button[data-filter]');
  if(!button||button.dataset.filter===archiveListFilter)return;
  archiveListFilter=button.dataset.filter;
  if(archiveListFilter==='published')invalidatePublishedArchive();else renderArchive();
  $('#grid').scrollTop=0;
};

let archiveScroll=0, appSection='', resumeSky=false, studioSized=false;
function renderAppRoute(){
  const route=location.hash.slice(1);
  if(archivePublishedRoute!==route)archivePublishedRoute='';
  const section=route.startsWith('archive')?'archive':route.startsWith('community')?'community':route.startsWith('calendar')?'calendar':route.startsWith('profile')?'profile':'create';
  const frontPublic=section==='community'&&!$('#entry').hidden;
  document.body.classList.toggle('public-route',frontPublic);
  document.body.dataset.page=section;
  renderProductivityRoute(section);
  const privateEntry=route.startsWith('archive/');
  $('#ui').inert=!$('#entry').hidden||section!=='create';
  if($('#entry').hidden&&!studioSized){
    studioSized=true;
    resize();
    if(cur)parts=spawn(buildList(cur),true);
  }
  for(const link of document.querySelectorAll('#appNav a')){
    if(link.dataset.route===section)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if(section==='archive'&&!privateEntry&&$('#entry').hidden){
    if($('#arch').hidden){
      if(resumeSky&&appSection==='archive'&&skyView==='sky'){ $('#arch').hidden=false;sizeSky();skyFrame(); }
      else openArchive();
      $('#grid').scrollTop=archiveScroll;
    }
  }else if(!$('#arch').hidden){
    archiveScroll=$('#grid').scrollTop;
    resumeSky=privateEntry&&skyView==='sky';
    closeArchive();
  }
  if(privateEntry&&$('#entry').hidden)renderPrivateDreamRoute(route.slice(8));
  if(section==='create'&&$('#entry').hidden)Snd.setScene(emoKey);
  else if(!privateEntry&&!route.startsWith('community/'))Snd.setScene(null);
  if(section!==appSection&&$('#accountPanel').matches(':popover-open'))$('#accountPanel').hidePopover();
  appSection=section;
}
function openPrivateDream(entry){location.hash='archive/'+encodeURIComponent(entry.id);}
function refreshAppLanguage(){
  if(typeof appSection==='undefined'||!appSection)return;
  const route=location.hash.slice(1);
  if(route==='archive'&&skyView==='sky')renderSkyInfo();
  if(route.startsWith('archive/')){
    if(route.endsWith('/edit')&&activeDreamRoute===route&&refreshDreamEditLanguage())return;
    activeDreamRoute='';
    renderPrivateDreamRoute(route.slice(8));
  }
  if(route==='community'){
    clearCommunityFeed();
    communityFeed.hidden=true;
    renderCommunityFeedRoute();
  }
  if(route==='calendar')renderCalendar();
  if(route==='profile')renderProfile();
  if(route.startsWith('community/'))renderCommunityDreamRoute();
}
for(const link of document.querySelectorAll('#appNav a')){
  link.addEventListener('click',()=>{
    if(!$('#entry').hidden&&document.body.classList.contains('public-route'))enterRecorder();
  });
}
addEventListener('hashchange',renderAppRoute);
applyLang();
renderAppRoute();
