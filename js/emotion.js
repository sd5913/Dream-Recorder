'use strict';
/* ---------- emotions: colour + motion character ---------- */
const EMO={
  calm:{zh:'平静',hue:200,mix:.22,s:.8,l:0,k:11,c:4.6,sway:.012,fr:.6,trem:0,ui:[200,55,64],chord:[146.8,220,293.7,370],scale:[293.7,329.6,370,440,493.9,587.3]},
  joy:{zh:'喜悦',hue:42,mix:.2,s:1.12,l:5,k:22,c:5.2,sway:.02,fr:1.5,trem:0,ui:[42,92,62],chord:[130.8,196,261.6,329.6],scale:[261.6,293.7,329.6,392,440,523.3]},
  anger:{zh:'愤怒',hue:12,mix:.25,s:1.18,l:-2,k:27,c:6.2,sway:.018,fr:2.1,trem:.002,ui:[12,85,62],chord:[110,146.8,220,277.2],scale:[220,261.6,293.7,349.2,392,440]},
  fear:{zh:'恐惧',hue:338,mix:.3,s:1,l:-5,k:30,c:7,sway:.006,fr:3,trem:.0042,ui:[338,70,62],chord:[55,58.3,110,116.5],scale:[220,233,311,330,466]},
  sad:{zh:'悲伤',hue:222,mix:.38,s:.62,l:-6,k:8,c:5.6,sway:.008,fr:.35,trem:0,ui:[222,50,66],chord:[110,164.8,220,261.6],scale:[220,261.6,329.6,392,440]},
  strange:{zh:'怪异',hue:150,mix:0,rainbow:1,s:1,l:0,k:16,c:3.6,sway:.03,fr:1.1,trem:.001,ui:[290,65,68],chord:[98,138.6,207.6,277.2],scale:[261.6,293.7,329.6,370,415.3,466]},
  nostalgia:{zh:'怀念',hue:30,mix:.38,s:.8,l:-2,k:9,c:4,sway:.01,fr:.5,trem:0,ui:[32,60,64],chord:[87.3,130.8,174.6,220,261.6],scale:[349.2,392,440,523.3,587.3]}
};
const EMO_KW={
  fear:'害怕|恐惧|惊恐|惊慌|担心|焦虑|紧张|噩梦|尖叫|被追|逃跑|坠落|困住|被困|出不去|逃不掉|怕|恐|吓|惊|追|逃|坠|掉|fear|scared|afraid|anxious|anxiety|nervous|nightmare|chase|falling|terror|trapped|鬼|黑影|丧尸|僵尸|动不了|蜘蛛|虫子|血|怪物|没复习|迟到|来不及|ghost|zombie|monster|spider|blood|late',
  joy:'高兴|开心|快乐|愉快|喜悦|喜滋滋|惊喜|满足|幸福|兴奋|自由|笑|happy|joy|glad|delighted|cheerful|excited|fun|laugh|free',
  anger:'生气|愤怒|气愤|恼火|火大|发火|暴怒|气炸|气死|愤恨|怒|angry|anger|furious|furiously|rage|enraged|mad',
  sad:'不高兴|不开心|不快乐|失落|委屈|沮丧|伤心|心碎|悲伤|难过|孤独|失去|去世|哭|悲|伤|死|sad|unhappy|upset|disappointed|heartbroken|cry|lonely|loss|grief',
  nostalgia:'想念|怀念|小时候|童年|以前|过去|老家|miss|childhood|nostalg|old home',
  strange:'奇怪|怪|诡|变成|消失|不对|weird|strange|odd|surreal|disappear|倒着|融化|颠倒|倒过来|越变越|变成了|两个月亮|melt|upside down',
  calm:'平静|安静|宁静|放松|安心|舒适|温柔|慢慢|calm|quiet|peace|relaxed|relieved|gentle|slow'
};
const EMO_NEGATED={
  fear:/^(?:不|没|无|并不|没有|不再|再也不)$/u,
  joy:/^(?:不|没|无|并不|没有|不再|再也不)$/u,
  anger:/^(?:不|没|无|并不|没有|不再|再也不)$/u,
  sad:/^(?:不|没|无|并不|没有|不再|再也不)$/u,
  strange:/^(?:不|没|无|并不|没有|不再|再也不)$/u,
  nostalgia:/^(?:不|没|无|并不|没有|不再|再也不)$/u,
  calm:/^(?:不|没|无|并不|没有|不再|再也不)$/u
};
function emotionEvidence(text){
  const counts=Object.fromEntries(Object.keys(EMO_KW).map(k=>[k,0])),hits=[];
  const special=[[/不(?:高兴|开心|快乐)/gu,'sad'],[/\b(?:not|un)\s+(?:happy|glad|joyful)\b/gi,'sad']];
  const protectedSpans=[];
  for(const [pattern,mood] of special)for(const match of text.matchAll(pattern)){
    counts[mood]+=2;hits.push({mood,index:match.index});protectedSpans.push([match.index,match.index+match[0].length]);
  }
  for(const mood of Object.keys(EMO_KW))for(const match of text.matchAll(rxOf(EMO_KW[mood]))){
    const index=match.index,end=index+match[0].length;
    if(protectedSpans.some(([a,b])=>index<b&&end>a))continue;
    const before=text.slice(Math.max(0,index-8),index);
    const chinese=before.match(/(?:再也不|不再|并不|没有|不|没|无)$/u)?.[0];
    const english=before.match(/\b(?:not|never|no longer)\s+$/i)?.[0];
    if((chinese&&EMO_NEGATED[mood].test(chinese))||english)continue;
    counts[mood]++;hits.push({mood,index});
  }
  return {counts,hits};
}
function detectEmotion(t){
  const {counts,hits}=emotionEvidence(t);let best='calm',n=0;
  for(const k in counts)if(counts[k]>n){n=counts[k];best=k;}
  const turn=[...t.matchAll(/但(?:是)?|不过|后来|最后|终于|\b(?:but|later|eventually|finally)\b/gi)].at(-1);
  if(turn){const later=hits.filter(hit=>hit.index>turn.index+turn[0].length);if(later.length)best=later.at(-1).mood;}
  return best;
}
