/* منصة اقرأ — تطبيق الصفحة الواحدة */
(function(){
'use strict';
const D = window.IQRA_DATA, UI = D.ui, AUDIO = D.audio;
const $ = (s,r)=> (r||document).querySelector(s);
const view = $('#view');
const STAGES = [
 {id:'letters',  cls:'s-letters',  label:UI.letters,  ico:'ico-letters.svg',  badge:'letters',  ins:UI.ins_letters,  n:()=>D.letters.length},
 {id:'shapes',   cls:'s-shapes',   label:UI.shapes,   ico:'ico-shapes.svg',   badge:'shapes',   ins:UI.ins_shapes,   n:()=>D.shapes.length},
 {id:'harakat',  cls:'s-harakat',  label:UI.harakat,  ico:'ico-harakat.svg',  badge:'harakat',  ins:UI.ins_drill,    n:()=>D.harakat.length},
 {id:'madd',     cls:'s-madd',     label:UI.madd,     ico:'ico-madd.svg',     badge:'madd',     ins:UI.ins_drill,    n:()=>D.madd.length},
 {id:'sukun',    cls:'s-sukun',    label:UI.sukun,    ico:'ico-sukun.svg',    badge:'sukun',    ins:UI.ins_drill,    n:()=>D.sukun.length},
 {id:'tanween',  cls:'s-tanween',  label:UI.tanween,  ico:'ico-tanween.svg',  badge:'tanween',  ins:UI.ins_drill,    n:()=>D.tanween.length},
 {id:'shadda',   cls:'s-shadda',   label:UI.shadda,   ico:'ico-shadda.svg',   badge:'shadda',   ins:UI.ins_drill,    n:()=>D.shadda.length},
 {id:'link',     cls:'s-link',     label:UI.link,     ico:'ico-link.svg',     badge:'link',     ins:UI.ins_link,     n:()=>D.link.items.length},
 {id:'reading',  cls:'s-reading',  label:UI.reading,  ico:'ico-reading.svg',  badge:'reading',  ins:UI.ins_reading,  n:()=>D.words.length+D.sentences.length}
];
(function buildShapes(){
  const bank=D.letters.map(x=>x.word).concat(D.words.map(w=>w.w)).concat(['مسجد','شعر','نجمة','بغداد']);
  // الحروف اللي مش بتوصل باللي بعدها: مالهاش شكل في أول الكلمة ولا وسطها
  const NONCONN=['ا','أ','د','ذ','ر','ز','و'];
  const items=[];
  D.letters.forEach(L=>{
    const found={first:null,mid:null,last:null};
    // نفضّل كلمة الحرف فيها مرة واحدة بس، عشان موضع الحرف يبقى واضح
    const cnt=function(w){ var k=0,c=0; for(;k<w.length;k++){ if(w[k]===L.g) c++; } return c; };
    bank.filter(function(w){ return w.indexOf(L.g)>=0; })
        .sort(function(a,b){ return (cnt(a)-cnt(b))||(a.length-b.length); })
        .forEach(function(w){
      const i=w.indexOf(L.g);
      const pos = i===0?'first':(i===w.length-1?'last':'mid');
      if(!found[pos]) found[pos]=w;
    });
    const PREF={'س':'مسجد','ع':'شعر','ج':'نجمة','غ':'بغداد'};
    if(PREF[L.g] && bank.indexOf(PREF[L.g])>=0){
      const pw=PREF[L.g], pi=pw.indexOf(L.g);
      found[pi===0?'first':(pi===pw.length-1?'last':'mid')]=pw;
    }
    L.ex=found;
    const forms = L.forms && L.forms.length ? L.forms.slice() : [L.g];
    ['first','mid','last'].forEach((pos,k)=>{
      if(!found[pos]) return;
      if(NONCONN.indexOf(L.g)>=0 && pos!=='last') return;
      // الأشكال المتاحة للاختيار: من غير تكرار
      let opts=[];
      forms.forEach(function(f){ if(opts.indexOf(f)<0) opts.push(f); });
      if(opts.length<2) return;
      const right = opts[k] || opts[opts.length-1];
      if(opts.indexOf(right)<0) return;
      const shuffled=[right].concat(opts.filter(function(f){ return f!==right; }));
      items.push({q:'حرف '+L.name+' في '+[UI.pos_first,UI.pos_mid,UI.pos_last][k], opts:shuffled, a:0, word:found[pos], li:D.letters.indexOf(L), pos:k, g:L.g, lname:L.name});
    });
  });
  D.shapes=items;
})();
(function sortLetters(){
  var ORDER='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  var rank=function(g){ var i=ORDER.indexOf(g==='أ'?'ا':g); return i<0?999:i; };
  D.letters.sort(function(a,b){ return rank(a.g)-rank(b.g); });
})();
const KEY='iqra_progress_v1';
let P = load();
window.IQRA_STATE = P;
function load(){ try{ var o=JSON.parse(localStorage.getItem(KEY))||def(); var d=def(); for(var k in d){ if(!(k in o)) o[k]=d[k]; } return o; }catch(e){ return def(); } }
function def(){ return {letters:{},drills:{},board:{},badges:{},testPassed:false,name:'',level:0,day:1,days:[],stats:{total:0,correct:0},stages:{},stageTests:{},diagScore:0}; }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(P)); }catch(e){} }
function stageDone(id){
  if(id==='letters') return Object.keys(P.letters).length>=D.letters.length;
  if(id==='link') return (P.drills.link||0)>=D.link.items.length;
  if(id==='reading') return (P.drills.reading_words||0)>=D.words.length && (P.drills.reading_sent||0)>=D.sentences.length;
  return (P.drills[id]||0) >= D[id].length;
}
function testableStages(){
  var out=[];
  STAGE_ORDER.forEach(function(s){
    var has=false;
    if(s==='letters') has=(D.letters||[]).length>0;
    else if(s==='shapes') has=(D.shapes||[]).length>0;
    else if(s==='reading') has=((D.words||[]).length>0)||((D.sentences||[]).length>0);
    else if(s==='dictation') has=(((D.dictation||{}).items)||[]).length>0;
    else if(s==='fluency') has=(((D.fluency||{}).items)||[]).length>0;
    else if(D[s] && D[s].items) has=D[s].items.length>0;
    else if(D[s] && D[s].length) has=D[s].length>0;
    if(has) out.push(s);
  });
  // مراحل الحساب الظاهرة في شاشة الحساب، وكل واحدة منها بتبني بنك أسئلة في routes.test
  mathLive().forEach(function(m){ if((m.items||[]).length) out.push(m.id); });
  return out;
}
function stageComplete(id){ return stageDone(id) || !!((P.stageTests||{})[id]); }
function mathLive(){ return D.math.filter(function(m){ return (m.items||[]).length>0; }); }
function mathAllDone(){ return D.math.every(function(s){ return (P.drills[s.id]||0)>=s.items.length || !!((P.stageTests||{})[s.id]); }); }
var BADGE_STAGES = STAGES.map(function(s){ return {id:s.id, badge:s.badge, label:s.label}; })
  .concat(['sunmoon','hamza','tamarbuta','dictation','fluency'].map(function(k){
    return {id:k, badge:k, label:(D[k]&&D[k].label)||k};
  }));
function grantBadges(){
  if(mathAllDone() && !P.badges.math){ P.badges.math=true; save(); celebrate(UI.badge_math); }
  BADGE_STAGES.forEach(function(s){
    if(stageComplete(s.id) && !P.badges[s.badge]){ P.badges[s.badge]=true; save(); celebrate(UI['badge_'+s.badge]||UI.praise); }
  });
  if(P.testPassed && !P.badges.literacy){ P.badges.literacy=true; save(); celebrate(UI.badge_literacy); }
}
let ctx=null, arVoice=null;
function actx(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return ctx; }
function pickVoice(){
  if(!('speechSynthesis' in window)) return;
  const vs=speechSynthesis.getVoices()||[];
  arVoice = vs.find(v=>/ar[-_]EG/i.test(v.lang)) || vs.find(v=>/^ar/i.test(v.lang)) || null;
}
if('speechSynthesis' in window){ pickVoice(); speechSynthesis.onvoiceschanged=pickVoice; }
let MUTED=false; try{ MUTED=localStorage.getItem('iqra_muted_v1')==='1'; }catch(e){}
/* قاعدة ريّان: مفيش صوت بيشتغل لوحده من غير دوسة. أول لمسة في الجلسة بتفتح الصوت. */
var USER_TOUCHED=false;
var SPEECH_VOL=0.5;      // مستوى هادي: التطبيق لبالغين، مش محتاج صوت عالي
var SPEECH_RATE=0.9;     // أبطأ شوية من الطبيعي
function markTouch(){ if(USER_TOUCHED) return; USER_TOUCHED=true; }
document.addEventListener('pointerdown',markTouch,true);
document.addEventListener('keydown',markTouch,true);
document.addEventListener('touchstart',markTouch,true);
let lastMuteNotice=0;
function mutedNotice(){ const n=Date.now(); if(n-lastMuteNotice>2500){ lastMuteNotice=n; toast('الصوت مقفول — اضغط على زر الصوت فوق'); } }
const CACHE_NAME='iqra-v76';
let curDrillId='';
let curAudio=null, sayT=0;
var CHAIN=null;   // صاحب التشغيل الحالي: أي صوت جديد بياخد الملكية ويلغي أي تتابع قديم
function stopVoice(){
  CHAIN=null;
  // صوت واحد بس في أي لحظة: نوقف أي تشغيل سابق (ملف أو نطق الجهاز)
  try{ if('speechSynthesis' in window) speechSynthesis.cancel(); }catch(e){}
  if(curAudio){ try{ curAudio.pause(); curAudio.currentTime=0; }catch(e){} }
  curAudio=null;
  try{ window.__cur=null; }catch(e){}
}
function say(text, opts){
  opts=opts||{};
  try{ window.__lastSaid=text; }catch(e){}
  sayT=Date.now();
  if(MUTED){ mutedNotice(); return; }
  if(!USER_TOUCHED && !opts.force){ try{ window.__blockedAuto=(window.__blockedAuto||0)+1; }catch(e){} return; }
  const file = AUDIO[text];
  stopVoice();
  if(file){
    try{
      curAudio = new Audio('audio/'+file);
      try{ window.__cur=curAudio; }catch(e){}
      curAudio.volume = Math.min(1,(opts.vol||1)*SPEECH_VOL);
      try{ curAudio.playbackRate = (typeof RATE==='number'?RATE:1)*SPEECH_RATE; }catch(e){}
      const mine=curAudio;
      const p=mine.play();
      if(p&&p.catch) p.catch(function(err){
        // منطق مهم: لو التشغيل اتلغى لأنه اتستبدل بصوت جديد (AbortError) ما ننطقش حاجة،
        // وإلا كان هيطلع صوت نطق الجهاز فوق الملف الجديد = صوتين مع بعض
        if(curAudio!==mine) return;
        if(err && (err.name==='AbortError' || err.name==='NotAllowedError' && false)) return;
        if(!mine.paused) return;
        if(mine.error){ speak(text); return; }
        if(err && err.name!=='NotSupportedError') return;
        speak(text);
      });
      return;
    }catch(e){}
  }
  speak(text);
}
function sayThen(first, second, gap){
  // يقول الأول، ولما يخلص يقول التاني — من غير ما الاتنين يتشغلوا مع بعض
  say(first);
  var mine=curAudio, tok=sayT;
  if(mine){
    var spoken=false;
    var done=function(){ if(spoken) return; spoken=true;
      if(sayT!==tok) return;
      try{ mine.removeEventListener('ended',done); }catch(e){}
      setTimeout(function(){ say(second); }, gap||180); };
    mine.addEventListener('ended', done);
    // المهلة مربوطه بمدة الملف الحقيقية + هامش، مش رقم ثابت
    var wait=function(){
      var d=(isFinite(mine.duration)&&mine.duration>0)? mine.duration*1000 : 6000;
      setTimeout(function(){ try{ mine.removeEventListener('ended',done); }catch(e){} done(); }, d+900);
    };
    if(isFinite(mine.duration)&&mine.duration>0) wait();
    else mine.addEventListener('loadedmetadata', wait, {once:true});
  } else {
    setTimeout(function(){ say(second); }, 1600);
  }
}
function sayChain(list){
  // تتابع واحد: كل مقطع يبدأ بعد ما اللي قبله يخلص، وأي تشغيل جديد يلغي التتابع ده
  var i=0, live=null, me={};
  CHAIN=me;   // لازم ناخد الملكية قبل أول تشغيل، وإلا أول next() هيرجع فورًا
  function next(){
    if(CHAIN!==me) return;
    if(i>=list.length) return;
    var t=list[i++];
    if(!t || !AUDIO[t]) return next();
    say(t);
    CHAIN=me;
    var a=curAudio;
    if(!a) return next();
    live=a;
    var fired=false;
    function go(){ if(fired) return; fired=true; try{ a.removeEventListener('ended',go); }catch(e){} if(live===a && CHAIN===me) next(); }
    try{ a.addEventListener('ended',go); }catch(e){}
    var wait=function(){ var d=(isFinite(a.duration)&&a.duration>0)?a.duration*1000:9000; setTimeout(go,d+700); };
    if(isFinite(a.duration)&&a.duration>0) wait(); else a.addEventListener('loadedmetadata',wait,{once:true});
  }
  next();
}
function afterVoice(fn, cap){
  // الجلسة وقت الجدولة: لو المستخدم اتنقل، الكولباك ما ينفّذش (سواء جاء من حدث ended أو من مؤقت)
  var mine=curAudio, fired=false, sess=VIEW_SESSION;
  function fin(){
    if(fired) return; fired=true;
    try{ if(mine) mine.removeEventListener('ended',fin); }catch(e){}
    if(sess!==VIEW_SESSION) return;
    try{ fn(); }catch(e){}
  }
  try{ if(mine) mine.addEventListener('ended',fin); }catch(e){}
  setTimeout(fin, mine? (cap||3400) : 1100);
}
function speak(text){
  // مفيش صوت جهاز خالص: لو النص مالوش ملف مسجّل يبقى يتعرض مكتوب بس
  if(curAudio){ try{ curAudio.pause(); }catch(e){} }
  flash();
}
function voiceBusy(){
  try{ if(curAudio && !curAudio.paused && !curAudio.ended) return true; }catch(e){}
  try{ if('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) return true; }catch(e){}
  return false;
}
function flash(){ const b=$('#btnSay'); if(!b) return; b.classList.add('pulse'); setTimeout(()=>b.classList.remove('pulse'),700); }
function chime(kind){
  if(MUTED) return;
  const c=actx(); if(!c) return;
  const now=c.currentTime;
  const mk=(f,t0,dur,type,gain)=>{ const o=c.createOscillator(), g=c.createGain();
    o.type=type||'sine'; o.frequency.value=f; g.gain.value=0; o.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(0,now+t0); g.gain.linearRampToValueAtTime(gain||.18,now+t0+.02);
    g.gain.exponentialRampToValueAtTime(.001,now+t0+dur); o.start(now+t0); o.stop(now+t0+dur+.02); };
  if(kind==='ok'){ mk(660,0,.18); mk(990,.1,.25); }
  else if(kind==='bad'){ mk(220,0,.22,'triangle',.14); mk(165,.12,.25,'triangle',.12); }
  else if(kind==='clap'){ for(let i=0;i<9;i++){ mk(300+Math.random()*900, i*0.11, .09,'square',.05); } mk(880,.05,.3,'sine',.12); }
}

/* ===== أيقونات الواجهة: SVG مرسومة في الكود بدل الإيموجي ===== */
const PIC_HEX = new Set(('1f319 1f31e 1f330 1f333 1f339 1f33d 1f33e 1f345 1f347 1f349 1f34b 1f34c 1f34e 1f35e 1f37d 1f381 1f389 1f392 1f3c5 1f3c6 1f3e0 1f3e1 1f3e5 1f3eb 1f402 1f408 1f411 1f413 1f414 1f418 1f41f 1f42a 1f434 1f438 1f441 1f442 1f453 1f455 1f456 1f45f 1f466 1f467 1f468 1f469 1f48a 1f4a1 1f4a7 1f4bc 1f4c4 1f4c5 1f4d6 1f4da 1f4fb 1f50a 1f511 1f512 1f514 1f522 1f56f 1f570 1f58a 1f5dd 1f682 1f68c 1f697 1f6aa 1f6b0 1f6bf 1f6cd 1f6cf 1f6d2 1f944 1f954 1f955 1f956 1f95a 1f95b 1f964 1f981 1f98c 1f992 1f9c4 1f9c5 1f9d2 1f9e2 1f9e5 1f9f9 1f9fa 1f9fc 1fa91 1faa5 1fad3 231a 2600 26bd 2702 2705 2708 2709 270b 270f 274c 27a1 2b05 2b50').split(' '));
function picFor(ch){
  var h=ch.codePointAt(0).toString(16);
  return PIC_HEX.has(h) ? ('<img class="emo-pic" src="icons/'+h+'.svg" alt="">') : '';
}
const EMO_SVG = {
 '🔊':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h3l5 4V5L7 9H4z"/><path d="M16 9.5a3.5 3.5 0 010 5"/><path d="M18.5 7a7 7 0 010 10"/></svg>',
 '🏠':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/></svg>',
 '🔁':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9a8 8 0 0114-3"/><path d="M20 15a8 8 0 01-14 3"/><path d="M18 3v4h-4"/><path d="M6 21v-4h4"/></svg>',
 '🎯':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
 '✍':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 9-9-3-3-9 9z"/><path d="M14 7l3 3"/></svg>',
 '🧽':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="8" rx="2"/><path d="M7 11V7h10v4"/></svg>',
 '👁':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 '📖':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V18c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v12.5"/></svg>',
 '📚':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><rect x="4" y="4" width="7" height="16"/><rect x="13" y="4" width="7" height="16"/></svg>',
 '🏅':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3l3 6M16 3l-3 6"/><circle cx="12" cy="15" r="6"/><path d="M10 15l1.6 1.6L14.5 13"/></svg>',
 '🏆':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3"/><path d="M12 14v4M9 20h6"/></svg>',
 '🎉':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l6-14 8 8z"/><path d="M15 4l1 3M20 8l-3 1M18 15l2 2"/></svg>',
 '💪':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-3a2 2 0 014 0v1"/><path d="M8 11V9a2 2 0 014 0v2"/><path d="M12 11V9a2 2 0 014 0v5a5 5 0 01-5 5H9a5 5 0 01-5-5v-1"/></svg>',
 '🧭':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/><path d="M15 9l-2 5-4 2 2-5z" fill="currentColor"/></svg>',
 '🎬':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M8 6l2 4M14 6l2 4"/></svg>',
 '📝':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
 '📊':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
 '🔢':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6h4v12H6zM14 6h4v12h-4z"/></svg>',
 '⭐':'<svg class="ui-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/></svg>',
 '✔':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4 10-10"/></svg>',
 '✅':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4 10-10"/></svg>',
 '✖':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 '✕':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 '✓':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4 10-10"/></svg>',
 '🎤':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><rect x="9" y="3" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v4"/></svg>',
 '🧹':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M9 4l3 9M6 20l4-6 4 2 3-5"/></svg>',
 '🖊':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 9-9-3-3-9 9z"/><path d="M14 7l3 3"/></svg>',
 '➕':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 '➖':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14"/></svg>',
 '➜':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5"/><path d="M12 6l-6 6 6 6"/></svg>',
 '☀':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>',
 '🌙':'<svg class="ui-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14a8 8 0 01-10-10 9 9 0 109.9 10.9z"/></svg>',
 '▶':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.4l11 6.6-11 6.6z"/></svg>',
 '←':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/></svg>',
 '→':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>',
 '↑':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5"/><path d="M6 11l6-6 6 6"/></svg>',
 '⬆':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5"/><path d="M6 11l6-6 6 6"/></svg>',
 '⬇':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15"/><path d="M6 13l6 6 6-6"/></svg>',
 '🔗':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13.5a4 4 0 005.7 0l2.3-2.3a4 4 0 10-5.7-5.7L11 6.8"/><path d="M14 10.5a4 4 0 00-5.7 0L6 12.8a4 4 0 105.7 5.7l1.3-1.3"/></svg>',
 '↓':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15"/><path d="M6 13l6 6 6-6"/></svg>',
 '★':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z" fill="currentColor" stroke="none"/></svg>',
 '☆':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/></svg>',
 '⚙':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3.2v2.6M12 18.2v2.6M3.2 12h2.6M18.2 12h2.6M5.8 5.8l1.9 1.9M16.3 16.3l1.9 1.9M18.2 5.8l-1.9 1.9M7.7 16.3l-1.9 1.9"/></svg>',
 '☾':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.4A8.4 8.4 0 019.6 4 8.4 8.4 0 1020 14.4z"/></svg>',
 '🔇':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h3l5 4V5L7 9H4z"/><path d="M16 10l5 5M21 10l-5 5"/></svg>',
 '🔄':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 01-13.7 5.6"/><path d="M4 12a8 8 0 0113.7-5.6"/><path d="M17.5 3.2v4h-4M6.5 20.8v-4h4"/></svg>',
 '📲':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M12 18h.01"/><path d="M10.5 7.5h3M12 6v3"/></svg>',
 '↩':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h10a5 5 0 010 10H9"/><path d="M8 5.5L4 10l4 4.5"/></svg>',
 'ℹ':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.6"/><path d="M12 7.9h.01"/></svg>',
 '🎖':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.2"/><path d="M8.6 13.4L7 21l5-2.3 5 2.3-1.6-7.6"/></svg>',
 '🏛':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 4l9 5.5z"/><path d="M5.5 10v8M9.5 10v8M14.5 10v8M18.5 10v8"/><path d="M3.5 18.5h17"/></svg>',
 '💰':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="7" rx="6.5" ry="2.8"/><path d="M5.5 7v4.5c0 1.6 2.9 2.9 6.5 2.9s6.5-1.3 6.5-2.9V7"/><path d="M5.5 11.5V16c0 1.6 2.9 2.9 6.5 2.9s6.5-1.3 6.5-2.9v-4.5"/></svg>',
 '📥':'<svg class="ui-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="12" width="11" height="9" rx="2"/><path d="M12 4v6"/><path d="M9 7.5L12 4l3 3.5"/></svg>'
  };
function svgEmoji(root){
  if(!root) return;
  const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(function(n){
    var t=n.nodeValue||'', hit=false;
    for(var ch of t){ if(EMO_SVG[ch]||picFor(ch)){ hit=true; break; } }
    if(!hit) return;
    var span=document.createElement('span');
    span.className='emo-wrap';
    var html='';
    for(var c of t){
      if(EMO_SVG[c]) html+=EMO_SVG[c];
      else if(picFor(c)) html+=picFor(c);
      else html+= c.replace(/&/g,'&amp;').replace(/</g,'&lt;');
    }
    span.innerHTML=html;
    n.parentNode.replaceChild(span,n);
  });
}

function el(html){ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; }
const ICON_PATHS = {
 letters:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
 harakat:'<path d="M5 16.5h14"/><path d="M10.6 11.6l2.4-2.4"/>',
 madd:'<path d="M5 16.5h14"/><path d="M8 10.2h8"/>',
 shadda:'<path d="M5 16.5h14"/><path d="M9.4 11.6l2.6-2.6 2.6 2.6"/>',
 sukun:'<path d="M5 16.5h14"/><circle cx="12" cy="9.6" r="2.1"/>',
 tanween:'<path d="M5 16.5h14"/><path d="M10.2 11.4l1.7-2.1M13.4 11.4l1.7-2.1"/>',
 reading:'<path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V18c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v12.5"/>',
 shapes:'<circle cx="7.4" cy="16.4" r="3"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.6"/><path d="M12 3.6l3.4 5.9h-6.8z"/>',
 progress:'<path d="M4 20h16"/><path d="M7.5 20v-6M12 20V8M16.5 20v-9"/>',
 practice:'<path d="M4 20l.8-4.2L15.6 5a2.1 2.1 0 013 3L7.8 18.8 4 20z"/><path d="M14 6.6l3.4 3.4"/>',
 math:'<path d="M7 5.5v6M4 8.5h6"/><path d="M13.5 8.5h6.5"/><path d="M13.5 15.5h6.5M16.7 12.3v6.4"/>',
 exam:'<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="M9 12.5l2.5 2.5 4-4.5"/>',
 test:'<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
 finaltest:'<rect x="5" y="4.5" width="14" height="16" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
 books:'<rect x="4" y="5" width="16" height="3.6" rx="1.2"/><rect x="4" y="10.2" width="16" height="3.6" rx="1.2"/><rect x="4" y="15.4" width="16" height="3.6" rx="1.2"/>',
 badges:'<circle cx="12" cy="9" r="5.2"/><path d="M8.6 13.4L7 21l5-2.3 5 2.3-1.6-7.6"/>',
 arabic:'<path d="M20.5 12.4c0 3.6-3.8 6.6-8.5 6.6-1 0-2-.1-2.9-.4L4 21l1.2-3.6c-1.1-1.2-1.7-2.9-1.7-5C3.5 8.8 7.3 5.8 12 5.8s8.5 3 8.5 6.6z"/><path d="M8.6 12.4h.01M12 12.4h.01M15.4 12.4h.01"/>',
 about:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.6"/><path d="M12 7.9h.01"/>',
 word:'<path d="M4 4h7.2l8.8 8.8-7.2 7.2L4 11.2z"/><circle cx="8.4" cy="8.4" r="1.3"/>',
 videos:'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M10.2 9.6l4.6 2.4-4.6 2.4z"/>',
 sentence:'<path d="M4 7.5h16M4 12h16M4 16.5h8"/><circle cx="17" cy="16.5" r="1.3"/>',
 link:'<path d="M10.4 13.6l3.2-3.2"/><path d="M9.2 15.6l-1.5 1.5a3.6 3.6 0 01-5.1-5.1L4.1 10.5"/><path d="M14.8 8.4l1.5-1.5a3.6 3.6 0 015.1 5.1l-1.5 1.5"/>',
 cert:'<rect x="3.5" y="3.5" width="17" height="11" rx="2.5"/><path d="M7 7.5h7M7 10.5h4"/><circle cx="16.5" cy="17" r="3"/><path d="M14.9 19.3L14 22l2.5-1.2L19 22l-.9-2.7"/>',
 board:'<rect x="3.5" y="4" width="17" height="12.5" rx="2"/><path d="M7.5 8h6M7.5 11.5h9"/><path d="M9 16.5L7.5 20M15 16.5L16.5 20"/>',
 home:'<path d="M4 11l8-6.5 8 6.5"/><path d="M6.2 9.8V20h11.6V9.8"/>'
};
function icon(name,cls){
  var k=String(name||'').replace(/^ico-/,'').replace(/\.svg$/,'');
  var d=ICON_PATHS[k];
  if(!d) return '<img class="'+(cls||'')+'" src="icons/'+name+'" alt="">';
  return '<svg class="ico '+(cls||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
}
function twemoji(cp,cls){ return '<img class="'+(cls||'')+'" src="icons/'+cp+'.svg" alt="">'; }
let __emoT=null;
try{
  const __mo=new MutationObserver(function(){ scheduleEmoji(); });
  __mo.observe(view,{childList:true,subtree:true});
}catch(e){}
function scheduleEmoji(){ clearTimeout(__emoT); __emoT=setTimeout(function(){ try{ svgEmoji(view); svgEmoji($('#toast')); }catch(e){} }, 60); }
function toast(msg,ms){ const t=$('#toast'); t.innerHTML='<div class="t-in">'+msg+'</div>'; t.classList.add('show');
  clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'), ms||1600);
  scheduleEmoji(); }
function celebrate(text){
  // مفيش أنيميشن احتفالي. التهنئة بتتقال بعد ما الصوت اللي شغال يخلص.
  if(text) afterVoice(function(){ say(text); }, 3000);
}
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function stars(n,total){
  let h='<div class="stars">'; for(let i=0;i<total;i++) h+='<span class="star'+(i<n?' on':'')+'"></span>'; return h+'</div>';
}
let __a2hs=null;
window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); __a2hs=e; });
window.addEventListener('appinstalled',function(){ __a2hs=null; toast('تمت الإضافة على الشاشة'); });
let lastIns='';
function setIns(t){ lastIns=t; }
// شبكة أمان: أي زر/لينك بيتداس بيقول اسمه لو معندهوش صوت خاص بيه
document.addEventListener('click',function(e){
  const t=e.target && e.target.closest ? e.target.closest('button,a,.lcard,.tile,[role=button]') : null;
  if(!t || t.closest('[data-nosay]')) return;
  if(t.closest('.opt,.m-item,.d-tile,.d-slot,.opt-grid')) return;
  setTimeout(function(){
    if(Date.now()-sayT<450) return;
    if(voiceBusy()) return;
    const txt=(t.getAttribute('aria-label')||t.textContent||'').replace(/\s+/g,' ').replace(/^[^\u0600-\u06FF]+/,'').trim();
    if(!txt||txt.length>80||!/[\u0600-\u06FF]/.test(txt)) return;
    say(txt);
  },90);
},false);


function usedLetters(){
  const set={};
  D.words.forEach(function(w){ w.w.split('').forEach(function(c){ set[c]=1; }); });
  D.letters.forEach(function(l){ set[l.g]=1; });
  D.papers.forEach(function(p){
    p.build.forEach(function(b){ b[0].split('').forEach(function(c){ set[c]=1; }); });
    p.dictation.forEach(function(w){ w.split('').forEach(function(c){ set[c]=1; }); });
  });
  return set;
}
function countMap(str){ const m={}; for(let i=0;i<str.length;i++){ m[str[i]]=(m[str[i]]||0)+1; } return m; }
function canForm(target, avail){
  const need=countMap(target);
  for(const ch in need){ if((avail[ch]||0) < need[ch]) return false; }
  return true;
}
function distractors(word){
  const order=['ث','ظ','ض','غ','ذ','ط','ص','ح','خ','ز','ش','ق','ف','ج','ع','ل','ن','م','ب','ت'];
  const out=[];
  for(let i=0;i<order.length && out.length<2;i++){
    const c=order[i];
    if(word.indexOf(c)>=0) continue;
    const trial=word.split('').concat(out,[c]);
    const avail=countMap(trial.join(''));
    const bad=D.words.some(function(w){ return w.w!==word && canForm(w.w, avail); });
    if(!bad) out.push(c);
  }
  return out;
}

const routes = {};
function go(h){ if(location.hash===h) render(); else location.hash=h; }
window.addEventListener('hashchange', render);
function ensureNav(){
  var v=$('#view'); if(!v) return;
  var h=location.hash||'#/home';
  if(h==='#/home'||h==='#/'||h==='') return;
  if(v.querySelector('a[href="#/home"]')) return;
  if(!v.children.length) return;
  var row=el('<div class="row navrow"><a class="btn" href="#/home">🏠 '+UI.home+'</a><button class="btn" id="navBack">↩ رجوع</button></div>');
  var b=row.querySelector('#navBack');
  if(b) b.addEventListener('click',function(){
    var same=document.referrer && document.referrer.indexOf(location.origin)===0;
    if(history.length>1 && same) history.back(); else go('#/home');
  });
  v.appendChild(row);
}
var VIEW_SESSION=0;
function later(fn, ms){
  var mine=VIEW_SESSION;
  return setTimeout(function(){ if(mine!==VIEW_SESSION) return; try{ fn(); }catch(e){} }, ms);
}
function render(){
  VIEW_SESSION++;   // أي تنقل بيلغي أي مؤقت قديم
  const h=location.hash||'#/home';
  const parts=h.replace(/^#\//,'').split('/');
  const r=routes[parts[0]]||routes.home;
  view.innerHTML='';
  LAST_INS='';
  r(parts.slice(1));
  try{ ensureNav(); }catch(e){}
  try{ svgEmoji(view); }catch(e){}
  view.focus({preventScroll:true});
  window.scrollTo(0,0);
}

/* ================= المسار اليومي ================= */
function num(n){ return String(n).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
// صياغة الأعداد بالعربي: ١ يوم، يومين، ٣ أيام، ١١ يوم
function arNoun(n, one, two, few, many){
  if(n===1) return one;
  if(n===2) return two;
  return (n<=10? few : many);
}
function daysCap(n){
  if(n===0) return 'يوم أنهيته';
  if(n===1) return 'يوم أنهيته';
  if(n===2) return 'يومين أنهيتهم';
  return arNoun(n,'','','أيام','يوم')+' أنهيتهم';
}
function lettersCap(n){
  if(n===1) return 'حرف اتعلمته';
  if(n===2) return 'حرفين اتعلمتهم';
  return n<=10 ? 'حروف تعلمتها' : 'حرف اتعلمته';
}
function testsCap(n){
  if(n===1) return 'اختبار نجحت فيه';
  if(n===2) return 'اختبارين نجحت فيهم';
  return n<=10 ? 'اختبارات نجحت فيها' : 'اختبار نجحت فيه';
}

const STAGE_ORDER = ['letters','shapes','harakat','madd','sukun','tanween','shadda','link',
                     'sunmoon','hamza','tamarbuta','reading','dictation','fluency'];
const STAGE_LABEL = {};
STAGE_LABEL.letters = UI.letters; STAGE_LABEL.shapes = UI.shapes; STAGE_LABEL.harakat = UI.harakat;
STAGE_LABEL.madd = UI.madd; STAGE_LABEL.sukun = UI.sukun; STAGE_LABEL.tanween = UI.tanween;
STAGE_LABEL.shadda = UI.shadda; STAGE_LABEL.link = UI.link; STAGE_LABEL.reading = UI.reading;
STAGE_LABEL.sunmoon = D.sunmoon.label; STAGE_LABEL.hamza = D.hamza.label;
STAGE_LABEL.tamarbuta = D.tamarbuta.label; STAGE_LABEL.dictation = D.dictation.label;
STAGE_LABEL.fluency = D.fluency.label;
D.math.forEach(function(s){ STAGE_LABEL[s.id] = s.label; });

const VIDEO_OF = {
  letters:'4OzVbgjjIAg', shapes:'zwUYdUHLDko', harakat:'m-UhTzTacLA', madd:'f8t17-ewaHs',
  sukun:'z6jVWdMoZp8', tanween:'wW5yO_wKSjA', shadda:'wW5yO_wKSjA', link:'Tu2BCC8JtXY',
  sunmoon:'N0U-2V7S44g', reading:'gHci9IrTfn4', fluency:'_4rE3NSOrv8',
  m_num:'Wxjx74BJXOg', m_count:'tZ5clBWeVFM', m_add:'Ec-TaUlqsXw'
};

function pickOthers(arr, key, n, exclude){
  var out=[], tries=0;
  while(out.length<n && tries<80){
    tries++;
    var x=arr[Math.floor(Math.random()*arr.length)][key];
    if(x!==exclude && out.indexOf(x)<0) out.push(x);
  }
  return out;
}
function nameOf(ch){
  var base=String(ch||'').replace(/[\u0640\u064B-\u0652]/g,'');
  var hit=D.letters.filter(function(L){ return L.g===base || (L.forms||[]).indexOf(ch)>=0; })[0];
  if(hit) return hit.name;
  if(base==='ا'){ var al=D.letters.filter(function(L){ return L.name==='ألف'; })[0]; if(al) return al.name; }
  return String(ch||'');
}
function letterItem(L){
  var opts=[L.g];
  while(opts.length<4){
    var c=D.letters[Math.floor(Math.random()*D.letters.length)].g;
    if(opts.indexOf(c)<0) opts.push(c);
  }
  return {stage:'letters', kind:'text', say:L.name, q:'<div class="q-letter">؟</div>', opts:opts, a:0};
}
function buildArabicStream(){
  var out=[];
  D.letters.forEach(function(L){ out.push(letterItem(L)); });
  D.shapes.forEach(function(s){
    out.push({stage:'shapes', kind:'text', say:s.q, q:'<div class="q-letter">'+s.g+'</div>', opts:s.opts.slice(), a:s.a});
  });
  ['harakat','madd','sukun','tanween','shadda'].forEach(function(k){
    D[k].forEach(function(it){
      out.push({stage:k, kind:'text', say:it.q, q:'<div class="q-big">'+it.q+'</div>', opts:it.opts.slice(), a:it.a});
    });
  });
  D.link.items.forEach(function(it){
    out.push({stage:'link', kind:'text', say:it.say, q:it.q, opts:it.opts.slice(), a:it.a});
  });
  ['sunmoon','hamza','tamarbuta'].forEach(function(k){
    D[k].items.forEach(function(it){
      out.push({stage:k, kind:'text', say:it.say, q:it.q, opts:it.opts.slice(), a:it.a});
    });
  });
  D.words.forEach(function(w){
    var opts=[w.w].concat(pickOthers(D.words, 'w', 2, w.w));
    out.push({stage:'reading', kind:'wordpick', say:'اضغط على الكلمة الصح', icon:w.icon, opts:opts, a:0});
  });
  D.sentences.forEach(function(s){
    var opts=[s.icon].concat(pickOthers(D.sentences, 'icon', 2, s.icon));
    out.push({stage:'reading', kind:'pic', say:s.s, q:'<div class="q-say">🔊</div>', opts:opts, a:0});
  });
  D.dictation.items.forEach(function(it){
    out.push({stage:'dictation', kind:'build', say:it.say, word:it.word});
  });
  D.fluency.items.forEach(function(it){
    out.push({stage:'fluency', kind:'pic', say:it.say, q:it.q, opts:it.opts.slice(), a:it.a});
  });
  return out;
}
function buildMathStream(){
  var out=[];
  D.math.forEach(function(st){
    st.items.forEach(function(it){
      out.push({stage:st.id, kind:'text', say:it.say, q:it.q, opts:it.opts.slice(), a:it.a});
    });
  });
  return out;
}
function chunk(arr, size){
  var out=[];
  for(var i=0;i<arr.length;i+=size) out.push(arr.slice(i,i+size));
  return out;
}
const PLAN = (function(){
  var ar=buildArabicStream(), math=buildMathStream();
  var arDays=chunk(ar, Math.ceil(ar.length/23));
  var mathDays=chunk(math, Math.ceil(math.length/7));
  var days=[], ai=0, mi=0;
  for(var d=1; d<=30; d++){
    var isMath = (d%4===0);
    var items = isMath ? (mathDays[mi++]||[]) : (arDays[ai++]||[]);
    if(!items.length) items = isMath ? (arDays[ai++]||[]) : (mathDays[mi++]||[]);
    if(!items.length) break;
    var quiz = items.slice(Math.max(0, items.length-5));
    var practice = items.slice(0, Math.max(0, items.length-5));
    days.push({n:d, stage:items[0].stage, practice:practice, quiz:quiz, review:[], video:null, test:null});
  }
  // المسار لازم يبقى ٣٠ يوم بالظبط زي ما بنقول للمستخدم
  while(days.length && days.length<30){
    var last=days[days.length-1];
    days.push({n:days.length+1, stage:last.stage, practice:last.practice.slice(), quiz:last.quiz.slice(), review:[], video:null, test:null});
  }
  // آخر يوم لكل مرحلة = يوم اختبارها (نفحص كل عناصر اليوم مش أولها بس)
  var lastOf={};
  days.forEach(function(day){
    day.practice.concat(day.quiz).forEach(function(it){
      if(it.stage) lastOf[it.stage]=day.n;
    });
  });
  days.forEach(function(day){
    day.tests=[];
    for(var st in lastOf){ if(lastOf[st]===day.n) day.tests.push(st); }
    day.test = day.tests[0]||null;
  });
  days.forEach(function(day,i){
    if(i>0){
      var prev=days[i-1].practice.concat(days[i-1].quiz);
      day.review=[];
      for(var k=0;k<5 && prev.length;k++){
        day.review.push(prev[Math.floor(Math.random()*prev.length)]);
      }
    }
  });
  return days;
})();
// تمرين سحب وإفلات + توصيل موزّعين على المسار (يوم من كل ٣ أيام)
(function(){
  var spots=[3,6,9,12,15,18,21,24,27];
  spots.forEach(function(dn,i){
    var day=PLAN[dn-1]; if(!day) return;
    var bank=(i%2===0)?(D.drag&&D.drag.items):(D.match&&D.match.items);
    if(!bank||!bank.length) return;
    var it=JSON.parse(JSON.stringify(bank[Math.floor(i/2)%bank.length]));
    day.practice.push(it);
  });
})();
const TOTAL_DAYS = PLAN.length;
window.IQRA_PLAN = PLAN;
function dayOf(n){ return PLAN[n-1]||PLAN[PLAN.length-1]; }
function stageVideo(stage){
  var id=VIDEO_OF[stage];
  if(!id) return null;
  var v=VIDEOS.filter(function(x){ return x[0]===id; })[0];
  return v||null;
}
/* ---------- التشخيص ---------- */
function diagItems(){
  var items=[];
  // كل الحروف بالترتيب اللي في المنهج، سؤال ورا سؤال
  D.letters.forEach(function(L){ var it=letterItem(L); it.noRetry=true; items.push(it); });
  shuffle(D.shapes).slice(0,2).forEach(function(s){
    items.push({stage:'shapes', kind:'text', say:s.q, q:'<div class="q-letter">'+s.g+'</div>', opts:s.opts.slice(), a:s.a, noRetry:true});
  });
  shuffle(D.harakat).slice(0,2).forEach(function(it){
    items.push({stage:'harakat', kind:'text', say:it.q, q:'<div class="q-big">'+it.q+'</div>', opts:it.opts.slice(), a:it.a, noRetry:true});
  });
  shuffle(D.words).slice(0,2).forEach(function(w){
    items.push({stage:'reading', kind:'wordpick', say:'اضغط على الكلمة الصح', icon:w.icon,
                opts:[w.w].concat(pickOthers(D.words,'w',2,w.w)), a:0, noRetry:true});
  });
  var s=shuffle(D.sentences)[0];
  items.push({stage:'reading', kind:'pic', say:s.s, q:'<div class="q-say">🔊</div>',
              opts:[s.icon].concat(pickOthers(D.sentences,'icon',2,s.icon)), a:0, noRetry:true});
  shuffle(D.math[5].items).slice(0,1).forEach(function(it){
    items.push({stage:'m_add', kind:'text', say:it.say, q:it.q, opts:it.opts.slice(), a:it.a, noRetry:true});
  });
  shuffle(D.math[0].items).slice(0,1).forEach(function(it){
    items.push({stage:'m_num', kind:'text', say:it.say, q:it.q, opts:it.opts.slice(), a:it.a, noRetry:true});
  });
  return items;
}
function levelFromScore(score, total){
  var p = total? score/total : 0;
  if(p>=0.92) return 5;
  if(p>=0.75) return 4;
  if(p>=0.5) return 3;
  if(p>=0.25) return 2;
  return 1;
}
const LEVEL_STAGES = {
  1:['letters'], 2:['shapes'], 3:['madd','sukun','tanween','shadda'],
  4:['link','sunmoon','hamza','tamarbuta'], 5:['reading','dictation','fluency']
};
function startDayForLevel(level){
  var want = LEVEL_STAGES[level]||LEVEL_STAGES[1];
  for(var i=0;i<PLAN.length;i++){
    if(want.indexOf(PLAN[i].stage)>=0) return PLAN[i].n;
  }
  for(var j=0;j<PLAN.length;j++){
    if(STAGE_ORDER.indexOf(PLAN[j].stage)>=0 && STAGE_ORDER.indexOf(PLAN[j].stage)>=STAGE_ORDER.indexOf(want[0])) return PLAN[j].n;
  }
  return 1;
}
/* ---------- رندر خطوة ---------- */
function stepShell(title, idx, total){
  view.innerHTML='';
  window.__stepIns=title;
  view.appendChild(el('<div>'+
    '<div class="dbar"><span class="dday">'+title+'</span><span class="dprog">'+num(idx)+' من '+num(total)+'</span></div>'+
    (idx>0?'<div class="score-bar"><i style="width:'+Math.round(idx/Math.max(1,total)*100)+'%"></i></div>':'')+
    '<p class="quiz-ins" id="stepIns"></p>'+
    '<div class="row" style="margin:0 0 8px"><button class="btn" id="bIns">🔊 اسمع التعليمات</button>'+
    '<button class="btn" id="bReplay">🔊 '+UI.listen+'</button>'+
    '<a class="btn" href="#/home" data-say="الرئيسية">🏠 '+UI.home+'</a></div>'+
    '<div id="stepBody"></div></div>'));
  var insEl=view.querySelector('#stepIns');
  if(insEl){
    var key='ins_'+curDrillId;
    insEl.textContent=(UI[key]&&UI[key]!==key)?UI[key]:'استمع إلى السؤال ثم اختر الإجابة الصحيحة';
  }
  return view.querySelector('#stepBody');
}
var LAST_INS='';
function speakStep(it, insText){
  var q=it.say||'';
  if(insText && AUDIO[insText] && insText!==LAST_INS){
    LAST_INS=insText;
    sayThen(insText, q, 300);
    return;
  }
  say(q);
}
function insForStep(it, noVoice){
  /* كل تعليمة لازم يكون ليها مقطع صوتي مسجّل — مفيش نص تعليمي من غير صوت */
  var DRILL=UI.ins_drill||'اسمع، ودوس على اللي سمعته';
  var BUILD=UI.build||'كوّن الكلمة';
  if(it.kind==='card') return DRILL;
  if(it.kind==='build') return BUILD;
  if(it.kind==='drag') return BUILD;
  if(it.kind==='match') return BUILD;
  if(it.kind==='pic') return UI.ins_reading||DRILL;
  if(it.kind==='wordpick') return UI.ins_reading||DRILL;
  var st=it.stage||'';
  if(st==='dictation') return UI.ins_dictation||DRILL;
  return DRILL;
}
function renderStep(it, title, idx, total, onDone){
  window.IQRA_CURRENT = it;
  var body=stepShell(title, idx, total);
  var noVoice = !AUDIO[it.say||''];
  var insBox=view.querySelector('#stepIns');
  var insText=insForStep(it,noVoice);
  if(insBox) insBox.textContent=insText;
  var rep=view.querySelector('#bReplay');
  var insBtn=view.querySelector('#bIns');
  if(insBtn) insBtn.addEventListener('click',function(){ LAST_INS=''; sayThen(insText, it.say||'', 260); });
  if(noVoice){
    if(rep) rep.remove();
  } else if(rep){
    rep.addEventListener('click',function(){ say(it.say||''); });
  }
  var answered=false, advanced=false;
  function adv(okFlag){
    if(advanced) return; advanced=true;
    if(onDone) onDone(okFlag!==false);
  }
  function ok(){ if(answered) return; answered=true;
    toast('✔️ إجابة صحيحة',1200);
    afterVoice(function(){ adv(true); }, 3200);
  }
  function bad(btn){
    if(answered && !it.noRetry) return;
    btn.classList.add('bad');
    if(it.noRetry){
      answered=true;
      var okB=[].slice.call(body.querySelectorAll('.opt')).filter(function(x){ return x.dataset.c==='1'; })[0];
      if(okB) okB.classList.add('ok');
      var spoken=(it.kind==='wordpick')? String(it._correct) : (it.say||UI.wrong);
      toast('✖ الصح: '+(it._correctText||''),1700);
      say(AUDIO[spoken]?spoken:(it.say||UI.wrong));
      afterVoice(function(){ adv(false); }, 3200);
      return;
    }
    toast('✖ حاول مرة أخرى',1200); say(UI.wrong);
    later(function(){btn.classList.remove('bad');},700);
  }
  if(it.kind==='card'){
    var v=it.video;
    body.appendChild(el('<div class="card lesson-card">'+
      '<h3 class="lc-title">'+it.title+'</h3>'+
      '<div class="lc-say">'+it.q+'</div>'+
      (v?'<div class="vid-wrap"><iframe src="https://www.youtube.com/embed/'+v[0]+'?rel=0&playsinline=1" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>'+
          '<p class="vc">'+v[2]+'</p>':'')+
      '<div class="row"><button class="btn primary" id="bGo">'+UI.next+' ➜</button></div></div>'));
    body.querySelector('#bGo').addEventListener('click', ok);
    speakStep(it,insText);
    return;
  }
  if(it.kind==='build'){
    var letters=it.word.split('');
    var pool=shuffle(letters.concat(distractors(it.word)));
    var built='';
    body.appendChild(el('<div>'+
      '<div class="row"><button class="btn" id="bHearWord">🔊 استمع إلى الكلمة</button></div>'+
      '<div id="built" class="built"></div><div class="row" id="pool"></div></div>'));
    var hw=body.querySelector('#bHearWord');
    if(hw) hw.addEventListener('click',function(){ say(it.word); });
    var builtEl=body.querySelector('#built'), poolEl=body.querySelector('#pool');
    pool.forEach(function(ch){
      var b=el('<button class="btn">'+ch+'</button>');
      b.addEventListener('click',function(){
        say(nameOf(ch)); built+=ch; builtEl.textContent=built;
        if(built===it.word){ ok(); }
        else if(built.length>=it.word.length){ say(UI.wrong); setTimeout(function(){ built=''; builtEl.textContent=''; },700); }
      });
      poolEl.appendChild(b);
    });
    speakStep(it,insText);
    return;
  }
  if(it.kind==='drag'){
    var parts=it.parts||String(it.word).split('');
    body.appendChild(el('<div><p class="sub" style="text-align:center;margin:0 0 6px">اسحب الحروف وركّب الكلمة</p>'+
      '<div class="d-card"><div class="d-slots" id="slots"></div><div class="d-pool" id="dp"></div></div></div>'));
    var slotsEl=body.querySelector('#slots'), poolEl=body.querySelector('#dp');
    parts.forEach(function(ch,i){ slotsEl.appendChild(el('<div class="d-slot" data-i="'+i+'"></div>')); });
    var dragEl=null, dragOff={x:0,y:0};
    shuffle(parts.map(function(ch){ return ch; })).forEach(function(ch){
      var b=el('<button class="d-tile">'+ch+'</button>');
      b.dataset.ch=ch;
      poolEl.appendChild(b);
      b.addEventListener('pointerdown',function(e){
        if(b.dataset.used) return;
        var r=b.getBoundingClientRect();
        dragOff={x:e.clientX-r.left, y:e.clientY-r.top};
        dragEl=el('<div class="d-float">'+ch+'</div>');
        dragEl.style.width=r.width+'px'; dragEl.style.height=r.height+'px';
        dragEl.style.left=(e.clientX-dragOff.x)+'px'; dragEl.style.top=(e.clientY-dragOff.y)+'px';
        document.body.appendChild(dragEl);
        try{ b.setPointerCapture(e.pointerId); }catch(err){}
        b.style.opacity='.35';
        say(nameOf(ch));
      });
      b.addEventListener('pointermove',function(e){
        if(!dragEl) return;
        dragEl.style.left=(e.clientX-dragOff.x)+'px'; dragEl.style.top=(e.clientY-dragOff.y)+'px';
      });
      b.addEventListener('pointerup',function(e){
        if(!dragEl) return;
        dragEl.remove(); dragEl=null; b.style.opacity='';
        var under=document.elementFromPoint(e.clientX,e.clientY);
        var slot=under&&under.closest?under.closest('.d-slot'):null;
        if(slot) place(slot,b);
      });
      b.addEventListener('pointercancel',function(){ if(dragEl){ dragEl.remove(); dragEl=null; } b.style.opacity=''; });
      b.addEventListener('click',function(){
        if(b.dataset.used) return;
        var empty=Array.prototype.slice.call(slotsEl.children).filter(function(x){ return !x.dataset.filled; })[0];
        if(empty) place(empty,b);
      });
    });
    function place(slot,b){
      var i=+slot.getAttribute('data-i');
      if(slot.dataset.filled) return;
      if(b.dataset.ch===parts[i]){
        slot.textContent=b.dataset.ch; slot.dataset.filled='1'; slot.classList.add('on');
        b.dataset.used='1'; b.style.visibility='hidden';
        toast('✔️ حرف صح',900);
        var done=Array.prototype.every.call(slotsEl.children,function(x){ return x.dataset.filled; });
        if(done) ok();
      } else { toast('✖ حاول مرة أخرى',1200); bad(slot); }
    }
    speakStep(it,insText);
    return;
  }
  if(it.kind==='match'){
    var pairs=it.pairs.slice();
    body.appendChild(el('<div><p class="sub" style="text-align:center;margin:0 0 6px">وصّل كل حرف بكلمته</p>'+
      '<div class="d-card"><div class="m-wrap" id="mw"><svg class="m-lines" id="ml"></svg>'+
      '<div class="m-col" id="mcR"></div><div class="m-col" id="mcL"></div></div></div></div>'));
    var mw=body.querySelector('#mw'), svg=body.querySelector('#ml');
    var colR=body.querySelector('#mcR'), colL=body.querySelector('#mcL');
    var sel=null, left=0;
    shuffle(pairs.map(function(p){ return p[0]; })).forEach(function(ch){
      var b=el('<button class="m-item">'+ch+'</button>');
      b.dataset.ch=ch;
      b.addEventListener('click',function(){
        if(b.classList.contains('done')) return;
        Array.prototype.forEach.call(colR.children,function(x){ x.classList.remove('sel'); });
        b.classList.add('sel'); sel=b; say(nameOf(ch));
      });
      colR.appendChild(b);
    });
    shuffle(pairs.map(function(p){ return p[1]; })).forEach(function(w){
      var b=el('<button class="m-item">'+w+'</button>');
      b.dataset.w=w;
      b.addEventListener('click',function(){
        if(b.classList.contains('done')) return;
        if(!sel){ say('اضغط على الحرف الأول'); return; }
        var pair=pairs.filter(function(p){ return p[0]===sel.dataset.ch; })[0];
        if(pair && pair[1]===w){
          var a=sel.getBoundingClientRect(), c=b.getBoundingClientRect(), m=mw.getBoundingClientRect();
          var x1=a.left-m.left-2, y1=a.top-m.top+a.height/2;
          var x2=c.right-m.left+2, y2=c.top-m.top+c.height/2;
          var ln=document.createElementNS('http://www.w3.org/2000/svg','line');
          ln.setAttribute('x1',x1); ln.setAttribute('y1',y1); ln.setAttribute('x2',x2); ln.setAttribute('y2',y2);
          ln.setAttribute('stroke','#1F6B3A'); ln.setAttribute('stroke-width','7'); ln.setAttribute('stroke-linecap','round');
          svg.appendChild(ln);
          sel.classList.remove('sel'); sel.classList.add('done'); b.classList.add('done');
          sel=null; left++; toast('✔️ وصلة صح',900); say(w);
          if(left===pairs.length) ok();
        } else { toast('✖ حاول مرة أخرى',1200); bad(b); }
      });
      colL.appendChild(b);
    });
    speakStep(it,insText);
    return;
  }
  var opts = it.opts.slice();
  var correct = opts[it.a];
  it._correct = correct;
  it._correctText = (it.kind==='pic') ? '' : String(correct);
  var order = shuffle(opts);
  var head = it.q || '<div class="q-say">🔊</div>';
  if(/^<div class="math-/.test(String(head))) head='<div class="math-card">'+head+'</div>';
  var plainQ = String(it.q||'').replace(/<[^>]+>/g,'').trim();
  var isGlyphQ = !!(it.opts && plainQ && plainQ.length<=6 && it.opts.indexOf(plainQ)>=0);
  if(isGlyphQ) head = '<div class="q-say">🔊</div>';
  if(it.kind==='wordpick'){
    head = '<div class="word-card"><span class="w-ico">'+twemoji(it.icon)+'</span><span class="w-txt">؟</span></div>';
  }
  var preQ = (noVoice && it.say) ? ('<div class="q-written">'+it.say+'</div>') : '';
  var stg=String(it.stage||'');
  if(!noVoice && (it.kind==='pic' || (it.kind==='text' && !/^m_/.test(stg) && stg!=='letters' && stg!=='shapes' && stg!=='harakat'))){
    head='<div class="q-say">🔊</div>';
  }
  // نفس حماية itemDrill: مفيش إجابة ظاهرة قبل الاختيار في مسارات renderStep كمان
  var hideHead=false;
  if(stg==='m_place'){ head=String(head).replace(/class="place-col hot"/g,'class="place-col"'); }
  if(/^(m_num|m_teens|m_tens|m_big)$/.test(stg)) hideHead=true;
  function revealHead(){
    var hc=body.querySelector('.math-card');
    if(hc) hc.classList.remove('hide-target');
  }
  body.appendChild(el('<div>'+preQ+'<div class="math-card'+(hideHead?' hide-target':'')+'">'+head+'</div><div class="opt-grid" id="opts"></div></div>'));
  var grid=body.querySelector('#opts');
  order.forEach(function(o){
    var label = (it.kind==='pic') ? twemoji(o) : o;
    var b=el('<button class="opt'+(it.kind==='pic'?' pic':'')+(String(o).charAt(0)==='<'?' grp-opt':'')+'">'+label+'</button>');
    b.dataset.c=(o===correct)?'1':'0';
    b.addEventListener('click',function(){
      if(it.kind==='wordpick') say(String(o));
      if(o===correct){ b.classList.add('ok'); revealHead(); ok(); }
      else bad(b);
    });
    grid.appendChild(b);
  });
  speakStep(it,insText);
}
/* ---------- شاشة اليوم ---------- */
let TODAY=null;
routes.today=function(){
  var d=dayOf(P.day||1);
  if(!d){ go('#/home'); return; }
  if(!TODAY || TODAY.n!==d.n){
    var steps=[];
    d.review.forEach(function(it){ steps.push({it:it, phase:'review'}); });
    var v=stageVideo(d.stage);
    var card={kind:'card', title:STAGE_LABEL[d.stage]||'', say:UI.ins_home,
              q:'<div class="lc-emoji">'+(v?'🎬':'📖')+'</div>', video:v};
    steps.push({it:card, phase:'learn'});
    d.practice.forEach(function(it){ steps.push({it:it, phase:'practice'}); });
    d.quiz.forEach(function(it){ steps.push({it:it, phase:'quiz'}); });
    TODAY={n:d.n, steps:steps, i:0, correct:0, total:0, day:d};
  }
  runToday();
};
function runToday(){
  if(TODAY.i>=TODAY.steps.length){ finishToday(); return; }
  var st=TODAY.steps[TODAY.i];
  var label = st.phase==='review' ? 'مراجعة' : (st.phase==='learn' ? 'درس اليوم' : (st.phase==='quiz' ? 'اختبار قصير' : 'تمرين'));
  renderStep(st.it, 'اليوم '+num(TODAY.n)+' — '+label, TODAY.i+1, TODAY.steps.length, function(wasOk){
    if(st.it.kind!=='card'){
      TODAY.total++;
      if(wasOk!==false) TODAY.correct += 1;
      P.stats.total = (P.stats.total||0)+1;
      if(wasOk!==false) P.stats.correct = (P.stats.correct||0)+1;
      if(st.it.stage==='letters' && st.it.say){
        D.letters.forEach(function(L){ if(L.name===st.it.say) P.letters[L.id]=true; });
      }
      var sg = st.it.stage||'other';
      P.stages[sg] = P.stages[sg]||{t:0,c:0};
      P.stages[sg].t++; P.stages[sg].c++;
      save();
    }
    TODAY.i++;
    runToday();
  });
}
function finishToday(){
  var d=TODAY.day;
  P.days = P.days||[];
  if(P.days.indexOf(d.n)<0) P.days.push(d.n);
  P.day = Math.min((P.day||1)+1, TOTAL_DAYS);
  save(); grantBadges();
  view.innerHTML='';
  var todayAcc = TODAY.total? Math.round(TODAY.correct/TODAY.total*100) : 0;
  var lastDay = d.n>=TOTAL_DAYS;
  view.appendChild(el('<div class="card done-card">'+
    '<div class="done-emoji">'+(lastDay?'🏆':'🎉')+'</div>'+
    '<h2 class="title" style="justify-content:center">'+(lastDay?'أنهيت الـ'+num(TOTAL_DAYS)+' يوم!':'أنهيت يوم '+num(d.n))+'</h2>'+
    (lastDay?'<p class="lc-say" style="text-align:center">أصبحت تعرف تقرا وتكتب، وبقي الاختبار الشامل بس</p>':'')+
    '<div class="numrow">'+
      '<div class="numbox"><b>'+num(TODAY.correct)+'</b><span>إجابة صح النهاردة</span></div>'+
      '<div class="numbox"><b>'+num(todayAcc)+'٪</b><span>دقة النهاردة</span></div>'+
      '<div class="numbox"><b>'+num(P.days.length)+'</b><span>'+daysCap(P.days.length)+'</span></div>'+
    '</div>'+
    '<div class="row">'+(d.tests||[]).map(function(st){
        return '<a class="btn primary" href="#/test/'+st+'">🎯 اختبار '+STAGE_LABEL[st]+'</a>';
      }).join('')+
    (lastDay?'<a class="btn amber" href="#/finaltest">🏅 '+UI.finaltest+'</a>':'')+
    '<a class="btn primary" href="#/home">🏠 '+UI.home+'</a></div></div>'));
  if(lastDay && AUDIO['أنهيت الـ٣٠ يوم']) say('أنهيت الـ٣٠ يوم'); else say(UI.praise);
  TODAY=null;
}
/* ---------- اختبار مرحلة ---------- */
routes.test=function(p){
  var stage=p[0];
  var bank=[];
  if(stage==='letters'){ D.letters.forEach(function(L){ bank.push(letterItem(L)); }); }
  else if(stage==='shapes'){ D.shapes.forEach(function(s){
      bank.push({stage:'shapes',kind:'text',say:s.q,q:'<div class="q-letter">'+s.g+'</div>',opts:s.opts.slice(),a:s.a}); }); }
  else if(stage==='reading'){
    D.words.forEach(function(w){ bank.push({stage:'reading',kind:'wordpick',say:'اضغط على الكلمة الصح',icon:w.icon,opts:[w.w].concat(pickOthers(D.words,'w',2,w.w)),a:0}); });
    D.sentences.forEach(function(s){ bank.push({stage:'reading',kind:'pic',say:s.s,q:'<div class="q-say">🔊</div>',opts:[s.icon].concat(pickOthers(D.sentences,'icon',2,s.icon)),a:0}); });
  }
  else if(stage==='dictation'){
    (D.dictation.items||[]).forEach(function(it){ bank.push({stage:'dictation',kind:'build',say:it.say,word:it.word}); });
  }
  else if(stage==='fluency'){
    (D.fluency.items||[]).forEach(function(it){ bank.push({stage:'fluency',kind:'pic',say:it.say,q:it.q,opts:it.opts.slice(),a:it.a}); });
  }
  else if((D.math||[]).some(function(m){ return m.id===stage; })){
    (D.math||[]).forEach(function(m){ if(m.id!==stage) return;
      m.items.forEach(function(it){ bank.push({stage:stage,kind:'text',say:it.say||it.q,q:it.q,opts:(it.opts||[]).slice(),a:it.a||0}); });
    });
  }
  else if(D[stage] && D[stage].items){
    D[stage].items.forEach(function(it){ bank.push({stage:stage,kind:'text',say:it.say||it.q,q:it.q,opts:(it.opts||[]).slice(),a:it.a||0}); });
  }
  else if(D[stage]){
    D[stage].forEach(function(it){ bank.push({stage:stage,kind:'text',say:it.q,q:'<div class="q-big">'+it.q+'</div>',opts:it.opts.slice(),a:it.a}); });
  }
  if(!bank.length){ go('#/home'); return; }
  var items=shuffle(bank).slice(0,10);
  var i=0, score=0;
  function step(){
    if(i>=items.length){
      var pass = score>=7;
      P.stageTests = P.stageTests||{};
      if(pass) P.stageTests[stage]=true;
      save(); grantBadges();
      view.innerHTML='';
      view.appendChild(el('<div class="card done-card"><div class="done-emoji">'+(pass?'🏅':'💪')+'</div>'+
        '<h2 class="title" style="justify-content:center">'+(pass?'نجحت في اختبار '+STAGE_LABEL[stage]:'قربت جدًا')+'</h2>'+
        '<div class="numrow"><div class="numbox"><b>'+num(score)+'</b><span>من '+num(items.length)+'</span></div></div>'+
        '<div class="row"><a class="btn primary" href="#/home">🏠 '+UI.home+'</a>'+
        (pass?'':'<a class="btn" href="#/test/'+stage+'">🔁 '+UI.retry+'</a>')+'</div></div>'));
      say(pass?UI.praise:UI.wrong);
      return;
    }
    var it=items[i];
    it.noRetry=true;
    renderStep(it, 'اختبار '+STAGE_LABEL[stage], i+1, items.length, function(wasOk){
      P.stats.total=(P.stats.total||0)+1; if(wasOk) P.stats.correct=(P.stats.correct||0)+1; save();
      if(wasOk) score++; i++; step();
    });
  }
  step();
};
/* ---------- صفحة التقدّم ---------- */
routes.progress=function(){
  setIns(UI.ins_progress);
  var total=P.stats.total||0, correct=P.stats.correct||0;
  var acc= total? Math.round(correct/total*100):0;
  var days=(P.days||[]).length;
  var lettersDone = 0;
  D.letters.forEach(function(L){ if(P.letters[L.id]) lettersDone++; });
  var ts=testableStages(), stagesTotal=ts.length, stagesDone=0;
  ts.forEach(function(s){ if(P.stageTests && P.stageTests[s]) stagesDone++; });
  var rows=[
    [num(days), daysCap(days)+' من '+num(TOTAL_DAYS)],
    [num(correct), total? ('إجابة صح من '+num(total)) : 'لم تجب بعد'],
    [num(acc)+'٪', 'نسبة الدقة'],
    [num(lettersDone)+' من ٢٨', lettersCap(lettersDone)],
    [num(stagesDone)+' من '+num(stagesTotal), testsCap(stagesDone)]
  ];
  var h='<h2 class="title">'+icon('ico-progress.svg','t-ico')+' '+UI.progress+'</h2><div class="nums">';
  rows.forEach(function(r){ h+='<div class="numline"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>'; });
  h+='</div><div class="row"><a class="btn" href="#/home">🏠 '+UI.home+'</a>'+
     '<button class="btn" id="bProgBack">↩ رجوع</button></div>';
  view.appendChild(el('<div>'+h+'</div>'));
  view.querySelector('#bProgBack').addEventListener('click',function(){ if(history.length>1) history.back(); else go('#/home'); });
  say(UI.ins_progress);
};
/* ---------- التشخيص ---------- */
routes.diag=function(){
  setIns(UI.ins_diag);
  var items=diagItems();
  var i=0, score=0;
  view.innerHTML='';
  view.appendChild(el('<div class="card" style="text-align:center">'+
    '<h2 class="title" style="justify-content:center">التشخيص</h2>'+
    '<p class="sub" id="diagIns">'+UI.ins_diag+'</p>'+
    '<div class="row"><button class="btn primary" id="bDiagGo">▶️ ابدأ</button></div></div>'));
  view.querySelector('#bDiagGo').addEventListener('click',function(){ LAST_INS=UI.ins_diag; step(); });
  say(UI.ins_diag);
  return;
  function step(){
    if(i>=items.length){
      var level=levelFromScore(score, items.length);
      P.level=level; P.day=startDayForLevel(level); P.diagScore=score; save();
      view.innerHTML='';
      view.appendChild(el('<div class="card done-card"><div class="done-emoji">🧭</div>'+
        '<h2 class="title" style="justify-content:center">مستواك: '+num(level)+'</h2>'+
        '<div class="numrow"><div class="numbox"><b>'+num(score)+'</b><span>من '+num(items.length)+'</span></div></div>'+
        '<p class="sub" style="text-align:center">ستبدأ من يوم '+num(P.day)+' في المسار</p>'+
        '<div class="row"><a class="btn primary" href="#/today">▶️ ابدأ درس اليوم</a></div></div>'));
      say('انتهينا. هل تريد أن تبدأ درس اليوم؟');
      return;
    }
    var it=items[i];
    renderStep(it, 'التشخيص', i+1, items.length, function(wasOk){ if(wasOk) score++; i++; step(); });
  }
  step();
};

routes.home = function(){
  setIns(UI.ins_home);
  var day=P.day||1, d=dayOf(day);
  var done=(P.days||[]).length;
  var acc=P.stats.total? Math.round(P.stats.correct/P.stats.total*100):0;
  var dots='';
  for(var k=1;k<=TOTAL_DAYS;k++) dots+='<i class="'+(k<=done?'on':'')+'"></i>';
  var allDays = done>=TOTAL_DAYS;
  var todayCard = P.testPassed
    ? '<a class="today-card win" href="#/badges" data-say="مبروك، حصلت على وسام محو الأمية">'+
        '<span class="tc-top"><span class="tc-day">أنهيت الثلاثين يومًا والاختبار</span><span class="tc-play">🏅</span></span>'+
        '<span class="tc-lbl">مبروك! حصلت على وسامك</span>'+
        '<span class="tc-stage">اضغط لعرض الوسام</span></a>'
    : allDays
    ? '<a class="today-card" href="#/finaltest" data-say="الاختبار الشامل">'+
        '<span class="tc-top"><span class="tc-day">أنهيت الثلاثين يومًا</span><span class="tc-play">✅</span></span>'+
        '<span class="tc-lbl">بقي الاختبار الشامل</span>'+
        '<span class="tc-stage">اضغط لبدء الاختبار</span></a>'
    : P.level
    ? '<a class="today-card" href="#/today" data-say="درس اليوم">'+
        '<span class="tc-top"><span class="tc-day">اليوم '+num(day)+' من '+num(TOTAL_DAYS)+'</span>'+
        '<span class="tc-play">▶️</span></span>'+
        '<span class="tc-lbl">درس اليوم</span>'+
        '<span class="tc-stage">'+(STAGE_LABEL[d.stage]||'')+'</span></a>'
    : '<a class="today-card" href="#/diag" data-say="لنعرف مستواك">'+
        '<span class="tc-top"><span class="tc-day">أول خطوة</span><span class="tc-play">🧭</span></span>'+
        '<span class="tc-lbl">لنعرف مستواك</span>'+
        '<span class="tc-stage">٣٧ سؤالًا سريعًا بالصوت</span></a>';
  var nums = '<div class="numrow">'+
      '<div class="numbox"><b>'+num(done)+'</b><span>'+daysCap(done)+'</span></div>'+
      '<div class="numbox"><b>'+num(P.stats.correct||0)+'</b><span>إجابة صح</span></div>'+
      '<div class="numbox"><b>'+num(acc)+'٪</b><span>دقة</span></div></div>';
  var extra = [
    [UI.practice, 'ico-practice.svg', '#/practice'],
    [UI.exam, 'ico-exam.svg', '#/exam'],
    [UI.finaltest, 'ico-finaltest.svg', '#/finaltest'],
    [UI.progress, 'ico-progress.svg', '#/progress'],
    [UI.badges, 'ico-badges.svg', '#/badges'],
    [UI.cert, 'ico-cert.svg', '#/cert'],
    [UI.books, 'ico-books.svg', '#/books'],
    [UI.about, 'ico-about.svg', '#/about'],
    ['سبورة', 'ico-board.svg', '#/free']
  ].map(function(x){ return '<a class="tile" href="'+x[2]+'" data-say="'+x[0]+'">'+icon(x[1],'t-ico')+'<span class="t-lbl">'+x[0]+'</span></a>'; }).join('');
  view.appendChild(el('<div>'+todayCard+
    '<div class="daydots">'+dots+'</div>'+nums+
    '<div class="sect-row" style="margin-top:14px">'+
      '<a class="sect s-ar" href="#/ar" data-say="'+UI.ar+'">'+icon('ico-arabic.svg','sect-ico')+'<span class="sect-lbl">'+UI.ar+'</span></a>'+
      '<a class="sect s-math" href="#/math" data-say="'+UI.math+'">'+icon('ico-math.svg','sect-ico')+'<span class="sect-lbl">'+UI.math+'</span></a>'+
    '</div>'+
    '<div class="grid" style="margin-top:14px">'+extra+'</div></div>'));
  bindSay();
  say(UI.ins_home);
};
routes.ar = function(){
  setIns(UI.ins_home);
  const tiles = STAGES.map(s=>{
    const done = stageDone(s.id);
    return '<a class="tile '+s.cls+'" href="#/stage/'+s.id+'" data-say="'+s.label+'">'+
      '<span class="t-badge">'+(done?'⭐':'')+'</span>'+
      icon(s.ico,'t-ico')+'<span class="t-lbl">'+s.label+'</span></a>';
  }).join('');
  var EXTRA=['sunmoon','hamza','tamarbuta','dictation','fluency','drag','match'];
  var extraTiles=EXTRA.map(function(k){
    var b=D[k]||{}; var done=(P.drills[k]||0)>=(b.items||[]).length && (b.items||[]).length>0;
    return '<a class="tile s-extra" href="#/stage/'+k+'" data-say="'+(b.label||k)+'">'+
      '<span class="t-badge">'+(done?'⭐':'')+'</span>'+
      icon('ico-'+k+'.svg','t-ico')+'<span class="t-lbl">'+(b.label||k)+'</span></a>';
  }).join('');
  view.appendChild(el('<div><h2 class="title">'+icon('ico-arabic.svg','t-ico')+' '+UI.ar+'</h2>'+
    '<div class="grid">'+tiles+'</div>'+
    '<h2 class="title" style="margin-top:16px">تدريب إضافي</h2>'+
    '<div class="grid">'+extraTiles+'</div>'+
    '<div class="row"><a class="btn" href="#/home">← '+UI.home+'</a></div></div>'));
  bindSay();
  say(UI.ins_home);
};
routes.math = function(p){
  if(p[0]) return mathScreen(p[0]);
  setIns(UI.ins_math);
  const ICO = {m_num:'١٢٣', m_teens:'١٥', m_tens:'٤٠', m_count:'🍎', m_more:'⬆️⬇️',
               m_add:'+', m_sub:'−', m_mul:'×', m_div:'÷', m_word:'📖',
               m_big:'٩٩٩', m_add2:'+', m_sub2:'−', m_mul2:'×', m_div2:'÷',
               m_place:'١٠٠', m_dec:'٫', m_money:'💰'};
  const tiles = mathLive().map(s=>{
    const done = (P.drills[s.id]||0)>=s.items.length;
    return '<a class="tile s-math" href="#/math/'+s.id+'" data-say="'+s.label+'">'+
      '<span class="t-badge">'+(done?'⭐':'')+'</span>'+
      '<span class="m-ico">'+ICO[s.id]+'</span>'+
      '<span class="t-lbl">'+s.label+'</span></a>';
  }).join('');
  view.appendChild(el('<div><h2 class="title">'+icon('ico-math.svg','t-ico')+' '+UI.math+'</h2>'+
    '<div class="grid">'+tiles+'</div>'+
    '<div class="row"><a class="btn" href="#/home">← '+UI.home+'</a></div></div>'));
  bindSay();
  say(UI.ins_math);
};
function mathScreen(id){
  const st = mathLive().filter(x=>x.id===id)[0];
  if(!st){ go('#/math'); return; }
  itemDrill(st,'#/math',UI.math);
}
routes.link = function(){
  itemDrill(D.link,'#/ar',UI.ar);
};
function itemDrill(st,backHash,backLabel){
  curDrillId=st.id;
  P.drillPos=P.drillPos||{};
  var isMathStage=(D.math||[]).some(function(m){ return m.id===st.id; });
  var testBtn=isMathStage?('<a class="btn amber" href="#/test/'+st.id+'">🎯 اختبار '+st.label+'</a>'):'';
  setIns(UI[st.ins]||UI.ins_math);
  let idx=Math.min(P.drillPos[st.id]||0, Math.max(0,st.items.length-1));
  function step(){
    P.drillPos[st.id]=idx; save();
    if(idx>=st.items.length){
      P.drills[st.id]=st.items.length; delete P.drillPos[st.id]; save(); grantBadges();
      view.innerHTML='';
      view.appendChild(el('<div><h2 class="title">'+st.label+'</h2>'+
        '<p class="sub" style="text-align:center">أحسنت، أجبت '+num(st.items.length)+' من '+num(st.items.length)+' إجابة صحيحة</p>'+
        stars(st.items.length,st.items.length)+
        '<div class="row"><a class="btn primary" href="'+backHash+'">'+backLabel+'</a>'+
        '<button class="btn" id="again">'+UI.retry+'</button>'+testBtn+'</div></div>'));
      view.querySelector('#again').addEventListener('click',()=>{ idx=0; step(); });
      say(UI.praise);
      return;
    }
    const it=st.items[idx];
    const noVoice=!AUDIO[it.say||''];
    view.innerHTML='';
    view.appendChild(el('<div><div class="row" style="margin:0 0 10px">'+
      '<button class="btn" id="bDrillIns">🔊 اسمع التعليمات</button>'+
      (noVoice?'':'<button class="btn" id="bReplay">🔊 '+UI.listen+'</button>')+
      testBtn+
      '<a class="btn" href="'+backHash+'">← '+backLabel+'</a></div>'+
      (noVoice&&it.say?'<div class="q-written">'+it.say+'</div>':'')+
      '<p class="quiz-ins" id="drillIns">'+(UI[st.ins]||'')+'</p>'+
      '<div class="score-bar"><i style="width:'+Math.round(idx/Math.max(1,st.items.length)*100)+'%"></i></div>'+
      '<div class="math-card" id="drillCard">'+it.q+'</div>'+
      '<div class="opt-grid" id="opts"></div><div class="row" id="after"></div></div>'));
    // الإجابة ما تظهرش قبل الحل: تمارين التعرف السمعي تخفي الرقم، وتمارين الخانات تخفي التمييز
    const HIDEQ={m_num:1,m_teens:1,m_tens:1,m_big:1};
    const cardEl=view.querySelector('#drillCard');
    let hiddenQ=null;
    if(cardEl && HIDEQ[st.id]){ cardEl.classList.add('hide-target'); }
    if(cardEl && st.id==='m_place'){ cardEl.innerHTML=String(it.q).replace(/class="place-col hot"/g,'class="place-col"'); }
    function revealQ(){ if(cardEl) cardEl.classList.remove('hide-target'); }
    const grid=view.querySelector('#opts');
    shuffle(it.opts).forEach(o=>{
      const shown=/^[0-9a-f]{4,5}$/.test(String(o)) ? twemoji(o) : o;
      const b=el('<button class="opt'+(o.charAt(0)==='<'?' grp-opt':'')+'">'+shown+'</button>');
      b.addEventListener('click',()=>{
        if(o===it.opts[it.a]){
          b.classList.add('ok'); revealQ(); idx++;
          toast('✔️ إجابة صحيحة',1000);
          grid.querySelectorAll('.opt').forEach(x=>{x.disabled=true;});
          later(step,900);
        } else {
          b.classList.add('bad'); toast('✖ إجابة غير صحيحة — حاول مرة أخرى',1500); say(UI.wrong);
          later(()=>b.classList.remove('bad'),700);
        }
      });
      grid.appendChild(b);
    });
    const insB=view.querySelector('#bDrillIns');
    if(insB) insB.addEventListener('click',function(){ LAST_INS=''; sayThen(UI[st.ins]||'', it.say||'', 260); });
    const repB=view.querySelector('#bReplay');
    if(repB) repB.addEventListener('click',()=>say(it.say));
    if(UI[st.ins] && LAST_INS!==st.ins){ LAST_INS=st.ins; sayThen(UI[st.ins], it.say, 320); }
    else setTimeout(()=>say(it.say),200);
  }
  step();
}
function bindSay(){
  view.querySelectorAll('[data-say]').forEach(n=>{
    n.addEventListener('pointerdown',()=>{
      const t=n.getAttribute('data-say')||'';
      say(AUDIO[t]? t : (t.length<=4? nameOf(t) : t));
      n.classList.add('tap'); setTimeout(()=>n.classList.remove('tap'),180);
    });
  });
}

routes.stage = function(p){
  const id=p[0];
  if(id==='letters') return lettersGrid();
  if(id==='link'){ routes.link(); return; }
  if(id==='shapes'){ if(p[1]==='drill') return drillScreen('shapes'); return shapesGrid(); }
  if(id==='link') return (P.drills.link||0)>=D.link.items.length;
  if(id==='reading') return readingHome();
  return drillScreen(id);
};
function lettersGrid(){
  setIns(UI.ins_letters);
  let h='<h2 class="title">'+icon('ico-letters.svg','t-ico')+' '+UI.letters+'</h2>';
  h+='<p class="quiz-ins" id="lgIns">'+UI.ins_letters+'</p>';
  h+='<div class="row" style="margin:0 0 10px"><button class="btn" id="bLgIns">🔊 اسمع التعليمات</button></div>';
  h+='<div class="letters-grid">';
  D.letters.forEach((l,i)=>{
    const done=P.letters[l.id];
    h+='<div class="lcell"><button class="lcard'+(done?' done':'')+'" data-i="'+i+'" aria-label="'+l.name+'">'+l.g+
       (done?'<span class="st">★</span>':'')+'</button>'+
       '<button class="lopen" data-open="'+i+'" aria-label="افتح الدرس">'+icon('ico-books.svg','lopen-ico')+'</button></div>';
  });
  h+='</div>';
  view.appendChild(el('<div>'+h+'</div>'));
  view.querySelectorAll('.lcard').forEach(b=>b.addEventListener('click',()=>{
    const i=+b.dataset.i; say(D.letters[i].name);
  }));
  view.querySelectorAll('.lopen').forEach(b=>b.addEventListener('click',()=>{
    go('#/letter/'+b.dataset.open);
  }));
  var lgb=view.querySelector('#bLgIns');
  if(lgb) lgb.addEventListener('click',function(){ say(UI.ins_letters); });
  say(UI.ins_letters);
}
function shapesGrid(){
  setIns(UI.ins_shapes);
  let h='<h2 class="title">'+icon('ico-shapes.svg','t-ico')+' '+UI.shapes+'</h2><div class="letters-grid">';
  D.letters.forEach((l,i)=>{
    h+='<div class="lcell"><button class="lcard" data-i="'+i+'" aria-label="'+l.name+'">'+l.forms[0]+'</button>'+
       '<button class="lopen" data-open="'+i+'" aria-label="افتح الدرس">'+
        '<svg class="lo-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V18c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v12.5"/></svg>'+
      '</button></div>';
  });
  h+='</div><div class="row"><a class="btn primary" href="#/stage/shapes/drill">🎯 '+UI.ins_drill+'</a></div>';
  view.appendChild(el('<div>'+h+'</div>'));
  view.querySelectorAll('.lcard').forEach(b=>b.addEventListener('click',()=>{
    const i=+b.dataset.i; say(D.letters[i].name);
  }));
  view.querySelectorAll('.lopen').forEach(b=>b.addEventListener('click',()=>{ go('#/shapes/'+b.dataset.open); }));
  say(UI.ins_shapes);
}
routes.shapes = function(p){
  const i=+p[0], L=D.letters[i]; if(!L){ go('#/stage/shapes'); return; }
  setIns(UI.ins_shapes);
  const labels=[UI.pos_first,UI.pos_mid,UI.pos_last];
  const words=[L.ex.first,L.ex.mid,L.ex.last];
  let h='<h2 class="title">'+L.name+'</h2><div class="card" style="text-align:center">'+
    '<div class="big-letter">'+L.g+'</div></div>';
  L.forms.forEach((f,k)=>{
    const w=words[k];
    const marked=w? w.replace(L.g,'<b>'+L.g+'</b>') : '';
    h+='<div class="card" style="margin-top:10px;text-align:center">'+
       '<div class="sub" style="margin:0 0 4px">'+labels[k]+'</div>'+
       '<button class="form-chip" data-say="'+labels[k]+'" style="font-size:56px">'+f+'</button>'+
       (w? '<div class="word-card" style="margin-top:8px"><span class="w-txt">'+marked+'</span></div>' : '')+
       '</div>';
  });
  h+='<div class="row"><a class="btn primary" href="#/stage/shapes/drill">🎯 تمرين</a><a class="btn" href="#/stage/shapes">كل الحروف</a></div>';
  view.appendChild(el('<div>'+h+'</div>'));
  bindSay(); say(UI.ins_shapes);
};
routes.letters = function(){ lettersGrid(); };
routes.letter = function(p){
  const i=+p[0], L=D.letters[i];
  setIns(UI.ins_letter);
  const w=L.word;
  const marked = w.replace(L.g, '<b>'+L.g+'</b>');
  view.appendChild(el('<div>'+
    '<h2 class="title">'+L.name+'</h2>'+
    '<div class="big-letter" data-say="'+L.name+'">'+L.g+'</div>'+
    '<div class="forms">'+L.forms.map(f=>'<button class="form-chip" data-say="'+L.name+'">'+f+'</button>').join('')+'</div>'+
    '<div class="vrow">'+['َ','ِ','ُ'].map(v=>'<button class="vbtn" data-say="'+L.g+v+'">'+L.g+v+'</button>').join('')+'</div>'+
    '<div class="word-card"><span class="w-ico">'+twemoji(L.icon)+'</span><span class="w-txt">'+marked+'</span></div>'+
    '<div class="row">'+
      '<button class="btn primary" id="bListen" data-say="'+w+'">🔊 '+w+'</button>'+
      '<a class="btn amber" href="#/board/'+i+'">✍️ اكتب الحرف</a>'+
    '</div>'+
    '<div class="row">'+
      '<button class="btn" id="bDrill">🎯 تمرين</button>'+
      '<a class="btn" href="#/stage/letters">← كل الحروف</a>'+
    '</div>'+
  '</div>'));
  bindSay();
  view.querySelector('#bDrill').addEventListener('click',()=>startLetterQuiz(i));
  setTimeout(()=>sayThen(L.name, L.word),200);
};
function startLetterQuiz(i){
  const L=D.letters[i];
  const conf = ['ب','ت','ث','ن','ي','س','ش','ص','ض','د','ذ','ر','ز','ج','ح','خ','ع','غ','ف','ق','ك','ل','م','ه','و','ط','ظ'];
  const opts=[L.g];
  while(opts.length<4){ const c=conf[Math.floor(Math.random()*conf.length)]; if(!opts.includes(c)) opts.push(c); }
  renderQuiz({sayText:L.name, insText:'استمع إلى اسم الحرف ثم اختر شكله', options:shuffle(opts), answer:L.g, type:'text',
    onPass:()=>{ P.letters[L.id]=true; save(); grantBadges(); },
    next:()=>{ const n=i+1; if(n<D.letters.length) go('#/letter/'+n); else go('#/letters'); }});
}
function renderQuiz(cfg){
  setIns(UI.ins_drill);
  view.innerHTML='';
  const insText=cfg.insText||UI['ins_'+curDrillId]||UI.ins_drill||'';
  const wrap=el('<div><p class="quiz-ins" id="qIns">'+insText+'</p>'+(cfg.sayText?'<div class="quiz-prompt hide-target">'+cfg.sayText+'</div>':'')+
    '<div class="row" style="margin:0 0 10px"><button class="btn" id="bQIns">🔊 اسمع التعليمات</button>'+
    '<button class="btn" id="bReplay">🔊 '+UI.listen+'</button></div>'+
    '<div class="opt-grid" id="opts"></div><div class="row" id="after"></div></div>');
  view.appendChild(wrap);
  const grid=wrap.querySelector('#opts');
  cfg.options.forEach(o=>{
    const b=el('<button class="opt'+(cfg.type==='pic'?' pic':'')+'">'+(cfg.type==='pic'?twemoji(o):o)+'</button>');
    b.addEventListener('click',()=>{
      if(cfg.type!=='pic') say(AUDIO[o]? o : nameOf(o));
      if(o===cfg.answer){
        b.classList.add('ok'); toast('✔️ إجابة صحيحة',1200);
        const pr=wrap.querySelector('.quiz-prompt'); if(pr) pr.classList.remove('hide-target');
        if(cfg.onPass) cfg.onPass();
        const after=wrap.querySelector('#after');
        after.innerHTML='';
        const nb=el('<button class="btn primary">'+UI.next+' ➜</button>');
        nb.addEventListener('click',cfg.next); after.appendChild(nb);
        grid.querySelectorAll('.opt').forEach(x=>x.disabled=true);
      } else {
        b.classList.add('bad'); toast('✖ حاول مرة أخرى',1200); say(UI.wrong);
        later(()=>b.classList.remove('bad'),700);
        if(cfg.onFail) cfg.onFail();
      }
    });
    grid.appendChild(b);
  });
  wrap.querySelector('#bReplay').addEventListener('click',()=>say(cfg.sayText));
  var qi=wrap.querySelector('#bQIns');
  if(qi) qi.addEventListener('click',function(){ LAST_INS=''; sayThen(insText, cfg.sayText||'', 260); });
  if(insText && AUDIO[insText] && LAST_INS!==insText){ LAST_INS=insText; sayThen(insText, cfg.sayText||'', 300); }
  else setTimeout(()=>say(cfg.sayText),150);
}
function drillScreen(id){
  curDrillId=id;
  const bank=D[id];
  const items = Array.isArray(bank) ? bank : ((bank&&bank.items)||[]);
  const s = STAGES.find(x=>x.id===id) || {label:(bank&&bank.label)||id, ins:UI['ins_'+id]||UI.ins_drill};
  if(!items.length){ go('#/ar'); return; }
  setIns(s.ins||UI.ins_drill);
  let idx=0;
  function step(){
    if(idx>=items.length){
      P.drills[id]=items.length; save(); grantBadges();
      view.innerHTML='';
      view.appendChild(el('<div><h2 class="title">'+s.label+'</h2>'+stars(items.length,items.length)+
        '<div class="row"><a class="btn primary" href="#/home">'+UI.home_btn+'</a>'+
        '<button class="btn" id="again">'+UI.retry+'</button></div></div>'));
      view.querySelector('#again').addEventListener('click',()=>{idx=0;step();});
      say('أحسنت، أنهيت هذا التدريب');
      return;
    }
    const it=items[idx];
    if(it.kind==='drag'||it.kind==='match'){
      renderStep(it, s.label, idx+1, items.length, function(){ idx++; step(); });
      return;
    }
    if(it.word && !it.opts){
      renderStep({kind:'build', say:it.say, word:it.word, stage:id}, s.label, idx+1, items.length,
        function(){ idx++; step(); });
      return;
    }
    if(it.opts && it.opts.every(function(o){ return /^[0-9a-f]{4,5}$/.test(String(o)); })){
      renderStep({kind:'pic', say:it.say, q:it.q, opts:it.opts.slice(), a:it.a, stage:id},
        s.label, idx+1, items.length, function(){ idx++; step(); });
      return;
    }
    renderQuiz({sayText:it.q, insText:(UI[s.ins]||insForStep({stage:id})), options:shuffle(it.opts),
      answer:it.opts[it.a], type:'text', next:()=>{ idx++; step(); }});
    const bar=el('<div class="score-bar"><i style="width:'+Math.round(idx/items.length*100)+'%"></i></div>');
    view.appendChild(bar);
  }
  step();
}
function readingHome(){
  setIns(UI.ins_reading);
  view.appendChild(el('<div><h2 class="title">'+icon('ico-reading.svg','t-ico')+' '+UI.reading+'</h2>'+
    '<div class="grid"><a class="tile s-reading" href="#/words" data-say="كلمات">'+icon('ico-word.svg','t-ico')+'<span class="t-lbl">كلمات</span></a>'+
    '<a class="tile s-reading" href="#/sentences" data-say="جمل">'+icon('ico-sentence.svg','t-ico')+'<span class="t-lbl">جمل</span></a>'+
    '<a class="tile s-reading" href="#/passages" data-say="قصص للقراءة">'+icon('ico-reading.svg','t-ico')+'<span class="t-lbl">قصص</span></a></div></div>'));
  bindSay(); say(UI.ins_reading);
}
// قصص القراءة: نص طويل متدرج + أسئلة فهم
routes.passages=function(){
  var PINS='استمع إلى القصة ثم أجب';
  setIns(PINS);
  view.innerHTML='';
  var h='<h2 class="title">📖 قصص للقراءة</h2><p class="quiz-ins" id="pIns">'+PINS+'</p>'+
        '<div class="row" style="margin:0 0 8px"><button class="btn" id="bPIns">🔊 اسمع التعليمات</button></div>'+
        '<div class="list">';
  D.passages.forEach(function(ps,i){
    var done=P.drills['passage'+i]?' · ✔':'';
    h+='<a class="item" href="#/passage/'+i+'" data-say="'+ps.title+'">'+
       '<span class="it-t">'+ps.title+'</span><span class="it-s">'+num(ps.n)+' جمل'+done+'</span></a>';
  });
  h+='</div><div class="row"><a class="btn" href="#/reading">← رجوع</a></div>';
  view.appendChild(el('<div>'+h+'</div>'));
  view.querySelector('#bPIns').addEventListener('click',function(){ say(PINS); });
  bindSay(); say(PINS);
};
routes.passage=function(pp){
  var i=+(pp&&pp[0])||0, ps=D.passages[i];
  if(!ps){ go('#/passages'); return; }
  var P1INS='استمع إلى القصة، ويمكنك القراءة بصوت عالٍ إن أردت';
  setIns(P1INS);
  var qi=0;
  view.innerHTML='';
  var wrap=el('<div><h2 class="title">📖 '+ps.title+'</h2>'+
    '<p class="quiz-ins" id="p1Ins">'+P1INS+'</p>'+
    '<div class="row" style="margin:0 0 8px"><button class="btn" id="bP1Ins">🔊 اسمع التعليمات</button></div>'+
    '<div class="card"><div class="passage">'+ps.text+'</div>'+
    '<div class="row"><button class="btn primary" id="bRead">🔊 استمع إلى القصة</button></div></div>'+
    '<div id="qbox"></div></div>');
  view.appendChild(wrap);
  wrap.querySelector('#bP1Ins').addEventListener('click',function(){ sayChain([P1INS, ps.text]); });
  wrap.querySelector('#bRead').addEventListener('click',function(){ say(ps.text); });
  sayChain([P1INS, ps.text, (ps.qs[0]&&ps.qs[0].say)||'']);
  function askQ(){
    var box=wrap.querySelector('#qbox');
    if(qi>=ps.qs.length){
      P.drills['passage'+i]=1; save(); grantBadges();
      box.innerHTML='';
      box.appendChild(el('<div class="card done-card">'+
        '<h3 class="title" style="justify-content:center">أنهيت القصة</h3>'+
        '<div class="row"><button class="btn primary" id="bNextP">القصة التالية ➜</button>'+
        '<a class="btn" href="#/passages">كل القصص</a></div></div>'));
      setTimeout(function(){ say(UI.praise); }, 1150);
      var nb=box.querySelector('#bNextP');
      if(i+1<D.passages.length) nb.addEventListener('click',function(){ go('#/passage/'+(i+1)); });
      else nb.remove();
      return;
    }
    var q=ps.qs[qi];
    box.innerHTML='';
    var card=el('<div class="card"><div class="pq">'+q.say+'</div><div class="opt-grid" id="qo"></div></div>');
    box.appendChild(card);
    var grid=card.querySelector('#qo');
    shuffle(q.opts.slice()).forEach(function(o){
      var b=el('<button class="opt">'+o+'</button>');
      b.addEventListener('click',function(){
        say(o);
        if(o===q.opts[q.a]){ b.classList.add('ok'); toast('✔️ إجابة صحيحة',1000); qi++; later(askQ,900); }
        else { b.classList.add('bad'); toast('✖ حاول مرة أخرى',1200); say(UI.wrong); later(function(){ b.classList.remove('bad'); },700); }
      });
      grid.appendChild(b);
    });
    if(qi>0) say(q.say);
  }
  askQ();
};
routes.stage2=function(){};
routes.words=function(){
  let idx=0;
  function step(){
    if(idx>=D.words.length){ P.drills.reading_words=D.words.length; save(); grantBadges(); go('#/stage/reading'); return; }
    const w=D.words[idx];
    const others=shuffle(D.words.filter(x=>x.w!==w.w)).slice(0,2).map(x=>x.w);
    view.innerHTML='';
    view.appendChild(el('<div><p class="quiz-ins">استمع إلى الكلمة، ثم اضغط على الكلمة الصحيحة</p>'+
      '<div class="word-card"><span class="w-ico">'+twemoji(w.icon)+'</span>'+
      '<span class="w-txt">؟</span></div><div class="opt-grid" id="opts"></div>'+
      '<div class="row"><button class="btn" id="bWIns">🔊 اسمع التعليمات</button>'+
      '<button class="btn" id="bWReplay">🔊 استمع مرة أخرى</button></div></div>'));
    view.querySelector('#bWIns').addEventListener('click',function(){ say('استمع إلى الكلمة، ثم اضغط على الكلمة الصحيحة'); });
    view.querySelector('#bWReplay').addEventListener('click',function(){ say(w.w); });
    const grid=view.querySelector('#opts');
    shuffle([w.w].concat(others)).forEach(o=>{
      const b=el('<button class="opt">'+o+'</button>');
      b.addEventListener('click',()=>{
        say(o);
        if(o===w.w){ b.classList.add('ok'); toast('✔️ إجابة صحيحة',1100); idx++; later(step,900); }
        else { b.classList.add('bad'); toast('✖ حاول مرة أخرى',1200); say(UI.wrong); later(()=>b.classList.remove('bad'),700); }
      });
      grid.appendChild(b);
    });
    say('اضغط على الكلمة الصح');
  }
  step();
};
routes.sentences=function(){
  let idx=0;
  function step(){
    if(idx>=D.sentences.length){ P.drills.reading_sent=D.sentences.length; save(); grantBadges(); go('#/stage/reading'); return; }
    const s=D.sentences[idx];
    const others=shuffle(D.sentences.filter(x=>x.s!==s.s)).slice(0,2).map(x=>x.icon);
    view.innerHTML='';
    var SINS='استمع إلى الجملة، ثم اضغط على الصورة المناسبة';
    view.appendChild(el('<div><p class="quiz-ins" id="sIns">'+SINS+'</p>'+
      '<div class="row" style="margin:0 0 8px"><button class="btn" id="bSIns">🔊 اسمع التعليمات</button></div>'+
      '<div class="card" style="text-align:center"><div style="font-size:30px;font-weight:800;line-height:1.6">'+s.s+'</div>'+
      '<div class="row"><button class="btn" id="bR">🔊 '+UI.read_sentence+'</button></div></div>'+
      '<div class="opt-grid" id="opts"></div></div>'));
    view.querySelector('#bSIns').addEventListener('click',function(){ sayThen(SINS, s.s, 260); });
    const grid=view.querySelector('#opts');
    shuffle([s.icon].concat(others)).forEach(ic=>{
      const b=el('<button class="opt pic" aria-label="اختيار صورة">'+twemoji(ic)+'</button>');
      b.addEventListener('click',()=>{
        if(ic===s.icon){ b.classList.add('ok'); toast('✔️ إجابة صحيحة',1100); idx++; later(step,900); }
        else { b.classList.add('bad'); toast('✖ حاول مرة أخرى',1200); say(UI.wrong); later(()=>b.classList.remove('bad'),700); }
      });
      grid.appendChild(b);
    });
    view.querySelector('#bR').addEventListener('click',()=>say(s.s));
    if(LAST_INS!==SINS && AUDIO[SINS]){ LAST_INS=SINS; sayThen(SINS, s.s, 300); }
    else setTimeout(()=>say(s.s),200);
  }
  step();
};
routes.badges=function(){
  setIns(UI.ins_badges);
  const list=BADGE_STAGES.map(s=>[s.badge, s.label, s.id]).concat([['math',UI.math,'__math'],['literacy','وسام محو الأمية','__literacy']]);
  let h='<h2 class="title">'+icon('ico-badges.svg','t-ico')+' '+UI.badges+'</h2><div class="badges-grid">';
  list.forEach(function(pair){
    const b=pair[0], label=pair[1], sid=pair[2];
    const on=!!P.badges[b] || (sid==='__math' ? mathAllDone() : (sid==='__literacy' ? !!P.testPassed : stageComplete(sid)));
    var bsay=(on?'مبروك، حصلت على وسام '+label:'لم يزل مقفولًا، أكمل '+label);
    var sayAttr=AUDIO[bsay]?(' data-say="'+bsay+'"'):'';
    h+='<div class="badge'+(on?' on':'')+'"'+sayAttr+'>'+
       icon('badge-'+b+'.svg','b-ico')+'<div class="b-lbl">'+label+'</div><div class="b-state">'+(on?'✔ '+UI.done:UI.locked)+'</div></div>';
  });
  h+='</div>';
  if(P.badges.literacy || P.testPassed) h+='<div class="row"><a class="btn amber" href="#/cert">🏅 '+UI.cert+'</a></div>';
  view.appendChild(el('<div>'+h+'</div>'));
  bindSay(); say(UI.ins_badges);
};
routes.board=function(p){
  const i=+p[0], L=D.letters[i];
  const mode = p[1]==='hw' ? 'hw' : 'free';
  setIns('اكتب الحرف بإيدك فوق الشبح');
  view.innerHTML='';
  const wrap=el('<div><h2 class="title">✍️ '+L.g+' — '+L.name+'</h2>'+
    '<div class="board-wrap"><canvas id="cv" width="512" height="512"></canvas></div>'+
    '<div class="score-bar"><i id="sb"></i></div>'+
    '<div class="board-tools">'+
      '<button class="btn" id="bClear">🧽 امسح</button>'+
      '<button class="btn amber" id="bShow">👁️ اعرض الحرف</button>'+
      '<button class="btn primary" id="bCheck">✔️ صحّح</button>'+
    '</div>'+
    '<div class="row" id="after"></div>'+
    (mode==='hw'?'<p class="muted" style="text-align:center">الواجب: اكتب الحرف ٣ مرات</p>':'')+
    '</div>');
  view.appendChild(wrap);
  const cv=wrap.querySelector('#cv'), g=cv.getContext('2d');
  const W=512,H=512;
  const mask=document.createElement('canvas'); mask.width=W; mask.height=H;
  const mg=mask.getContext('2d');
  mg.fillStyle='#000'; mg.textAlign='center'; mg.textBaseline='middle';
  mg.font='700 380px "IBM Plex Sans Arabic",Tahoma,sans-serif';
  mg.fillText(L.g, W/2, H/2+10);
  const mdata=mg.getImageData(0,0,W,H).data;
  const ghost=[];
  for(let y=0;y<H;y+=3) for(let x=0;x<W;x+=3){ if(mdata[(y*W+x)*4+3]>128) ghost.push([x,y]); }
  function paintGhost(){
    g.clearRect(0,0,W,H);
    g.fillStyle='#EDE7D8';
    g.textAlign='center'; g.textBaseline='middle';
    g.font='700 380px "IBM Plex Sans Arabic",Tahoma,sans-serif';
    g.fillText(L.g, W/2, H/2+10);
    g.strokeStyle='#D9D2C2'; g.lineWidth=2;
    g.beginPath(); g.moveTo(40,H/2+150); g.lineTo(W-40,H/2+150); g.stroke();
  }
  paintGhost();
  // الخط لازم يكون محمّل قبل الرسم، وإلا المتصفح بيرسم شكل غريب
  try{
    if(document.fonts && document.fonts.load){
      document.fonts.load('700 380px "IBM Plex Sans Arabic"').then(function(){ paintGhost(); }).catch(function(){});
      if(document.fonts.ready) document.fonts.ready.then(function(){ paintGhost(); }).catch(function(){});
    }
  }catch(e){}
  const ink=document.createElement('canvas'); ink.width=W; ink.height=H;
  const ig=ink.getContext('2d');
  ig.strokeStyle='#14201C'; ig.lineWidth=16; ig.lineCap='round'; ig.lineJoin='round';
  let drawing=false, last=null, strokes=0;
  function pos(e){
    const r=cv.getBoundingClientRect();
    return [ (e.clientX-r.left)*(W/r.width), (e.clientY-r.top)*(H/r.height) ];
  }
  cv.addEventListener('pointerdown',e=>{ cv.setPointerCapture(e.pointerId); drawing=true; strokes++; last=pos(e);
    ig.beginPath(); ig.arc(last[0],last[1],8,0,7); ig.fillStyle='#14201C'; ig.fill(); });
  cv.addEventListener('pointermove',e=>{ if(!drawing) return; const p=pos(e);
    ig.beginPath(); ig.moveTo(last[0],last[1]); ig.lineTo(p[0],p[1]); ig.stroke(); last=p; paint(); });
  cv.addEventListener('pointerup',()=>{ drawing=false; });
  cv.addEventListener('pointercancel',()=>{ drawing=false; });
  function paint(){ g.clearRect(0,0,W,H); paintGhost(); g.drawImage(ink,0,0); }
  function score(){
    const d=ig.getImageData(0,0,W,H).data;
    const inked=[];
    for(let y=0;y<H;y+=3) for(let x=0;x<W;x+=3){ if(d[(y*W+x)*4+3]>60) inked.push([x,y]); }
    if(!inked.length) return {cov:0,out:1,strokes:0};
    let covered=0;
    ghost.forEach(function(pt){
      const x=pt[0], y=pt[1]; let hit=false;
      for(let dy=-10;dy<=10&&!hit;dy+=5) for(let dx=-10;dx<=10&&!hit;dx+=5){
        const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue;
        if(d[(yy*W+xx)*4+3]>60) hit=true;
      }
      if(hit) covered++;
    });
    let outside=0;
    inked.forEach(function(pt){
      const x=pt[0], y=pt[1]; let near=false;
      for(let dy=-14;dy<=14&&!near;dy+=7) for(let dx=-14;dx<=14&&!near;dx+=7){
        const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue;
        if(mdata[(yy*W+xx)*4+3]>128) near=true;
      }
      if(!near) outside++;
    });
    return {cov:covered/ghost.length, out:outside/inked.length, strokes:strokes};
  }
  function showMissing(){
    const d=ig.getImageData(0,0,W,H).data;
    g.fillStyle='#E9A200';
    ghost.forEach(function(pt){
      const x=pt[0], y=pt[1]; let hit=false;
      for(let dy=-10;dy<=10&&!hit;dy+=5) for(let dx=-10;dx<=10&&!hit;dx+=5){
        const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue;
        if(d[(yy*W+xx)*4+3]>60) hit=true;
      }
      if(!hit) g.fillRect(x-2,y-2,5,5);
    });
  }
  wrap.querySelector('#bClear').addEventListener('click',()=>{ ig.clearRect(0,0,W,H); strokes=0; paint(); wrap.querySelector('#sb').style.width='0%'; wrap.querySelector('#after').innerHTML=''; });
  wrap.querySelector('#bCheck').addEventListener('click',()=>{
    const s=score();
    const ok = s.cov>=0.5 && s.out<=0.35;
    wrap.querySelector('#sb').style.width=Math.round(s.cov*100)+'%';
    const after=wrap.querySelector('#after'); after.innerHTML='';
    if(ok){
      g.save(); g.fillStyle='#0B6B57'; g.textAlign='center'; g.textBaseline='middle';
      g.font='700 380px "IBM Plex Sans Arabic",Tahoma,sans-serif'; g.fillText(L.g, W/2, H/2+10); g.restore();
      sayThen(UI.praise, L.name);
      toast('✔️ إجابة صحيحة',1400);
      const key=L.id; P.board[key]=(P.board[key]||0)+1; save();
      after.appendChild(el('<div class="card" style="text-align:center"><h3>✔️ حسنًا!</h3><p>تغطية '+Math.round(s.cov*100)+'%</p></div>'));
      if(mode==='hw' && P.board[key]>=3){ after.appendChild(el('<div class="card" style="text-align:center"><h3>الواجب خلص 🎉</h3></div>')); }
    } else {
      say(UI.wrong); toast('✖ حاول مرة أخرى — انظر الشبح',1400); paintGhost();
      after.appendChild(el('<div class="card" style="text-align:center"><h3>قرّب أكتر من الشبح</h3><p>تغطية '+Math.round(s.cov*100)+'% — حاول مرة أخرى</p></div>'));
    }
  });
  let showT=null;
  // «وريني»: يعرض شكل الحرف نفسه من الخط العربي، كبير وواضح، مش مسار نقاط
  wrap.querySelector('#bShow').addEventListener('click',function(){
    say(L.name);
    clearTimeout(showT);
    g.clearRect(0,0,W,H);
    g.fillStyle='#0B6B57';
    g.textAlign='center'; g.textBaseline='middle';
    g.font='700 380px "IBM Plex Sans Arabic",Tahoma,sans-serif';
    g.fillText(L.g, W/2, H/2+10);
    g.strokeStyle='#D9D2C2'; g.lineWidth=2;
    g.beginPath(); g.moveTo(40,H/2+150); g.lineTo(W-40,H/2+150); g.stroke();
    showT=setTimeout(function(){ paint(); }, 3000);
  });
  setTimeout(()=>say('اكتب الحرف بإيدك فوق الشبح'),300);
};
// سبورة: كتابة حرة بالإيد أو الماوس، بحفظ تلقائي وأصوات للحروف
routes.free=function(){
  setIns('اكتب أي حرف أو كلمة بإيدك');
  var COLORS=['#14201C','#B3261E','#1B4B8F','#1F6B3A'];
  var BG='#FFFFFF';
  view.innerHTML='';
  var letters=D.letters.map(function(L,i){
    return '<button class="lbtn" data-i="'+i+'" aria-label="حرف '+L.name+'">'+L.g+'</button>';
  }).join('');
  var wrap=el('<div><h2 class="title">🖊️ سبورة</h2>'+
    '<p class="sub">اكتب أي حرف أو كلمة بإيدك</p>'+
    '<div class="board-wrap"><canvas id="cv" width="512" height="560"></canvas></div>'+
    '<div class="pen-row">'+COLORS.map(function(c,i){
      return '<button class="pen'+(i===0?' on':'')+'" data-c="'+c+'" data-say="قلم" aria-label="قلم" style="background:'+c+'"></button>';
    }).join('')+'<button class="pen er" id="bEr" data-say="مساحة" aria-label="ممحاة">⌫</button></div>'+
    '<div class="board-tools">'+
      '<button class="btn" id="bUndo">↩️ تراجع</button>'+
      '<button class="btn" id="bClear">🧽 امسح الكل</button>'+
      '<button class="btn primary" id="bHear">🔊 استمع حرفك</button>'+
    '</div>'+
    '<div class="row"><a class="btn amber" href="#/imla" data-say="إملاء">✍️ إملاء — استمع إلى الكلمة واكتبها</a></div>'+
    '<div class="lstrip" id="strip" hidden>'+letters+'</div>'+
    '<p class="muted" id="note" style="text-align:center">الرسم يُحفظ لوحده</p></div>');
  view.appendChild(wrap);
  var cv=wrap.querySelector('#cv'), g=cv.getContext('2d');
  var W=512,H=560;
  var color=COLORS[0], erasing=false, drawing=false, last=null, cur=null;
  var strokes=[]; try{ strokes=JSON.parse(localStorage.getItem('iqra_free_v1')||'[]')||[]; }catch(e){ strokes=[]; }
  function bgFill(){ g.fillStyle=BG; g.fillRect(0,0,W,H); }
  function drawStroke(st){
    g.strokeStyle=st.c; g.fillStyle=st.c; g.lineWidth=st.w; g.lineCap='round'; g.lineJoin='round';
    if(st.p.length===1){ g.beginPath(); g.arc(st.p[0][0],st.p[0][1],st.w/2,0,7); g.fill(); return; }
    g.beginPath(); g.moveTo(st.p[0][0],st.p[0][1]);
    for(var k=1;k<st.p.length;k++) g.lineTo(st.p[k][0],st.p[k][1]);
    g.stroke();
  }
  function repaint(){ bgFill(); for(var i=0;i<strokes.length;i++) drawStroke(strokes[i]); }
  function saveInk(){ try{ localStorage.setItem('iqra_free_v1', JSON.stringify(strokes.slice(-40))); }catch(e){} }
  function pos(e){ var r=cv.getBoundingClientRect(); return [ (e.clientX-r.left)*(W/r.width), (e.clientY-r.top)*(H/r.height) ]; }
  repaint();
  cv.addEventListener('pointerdown',function(e){
    cv.setPointerCapture(e.pointerId); drawing=true;
    var p=pos(e); last=p;
    cur={c: erasing?BG:color, w: erasing?46:14, p:[p]};
    strokes.push(cur); drawStroke(cur);
  });
  cv.addEventListener('pointermove',function(e){
    if(!drawing||!cur) return;
    var p=pos(e);
    cur.p.push(p);
    g.strokeStyle=cur.c; g.fillStyle=cur.c; g.lineWidth=cur.w; g.lineCap='round'; g.lineJoin='round';
    g.beginPath(); g.moveTo(last[0],last[1]); g.lineTo(p[0],p[1]); g.stroke();
    last=p;
  });
  function endStroke(){ if(drawing){ drawing=false; cur=null; saveInk(); } }
  cv.addEventListener('pointerup',endStroke);
  cv.addEventListener('pointercancel',endStroke);
  wrap.querySelectorAll('.pen[data-c]').forEach(function(b){
    b.addEventListener('click',function(){
      color=b.getAttribute('data-c'); erasing=false;
      wrap.querySelectorAll('.pen').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
    });
  });
  wrap.querySelector('#bEr').addEventListener('click',function(){
    erasing=true;
    wrap.querySelectorAll('.pen').forEach(function(x){ x.classList.remove('on'); });
    this.classList.add('on');
  });
  wrap.querySelector('#bUndo').addEventListener('click',function(){
    if(!strokes.length){ say('تراجع'); return; }
    strokes.pop(); repaint(); saveInk();
  });
  wrap.querySelector('#bClear').addEventListener('click',function(){
    strokes=[]; repaint(); saveInk(); chime('ok'); say('امسح الكل');
  });
  var strip=wrap.querySelector('#strip');
  wrap.querySelector('#bHear').addEventListener('click',function(){
    strip.hidden=!strip.hidden;
    if(!strip.hidden) say('اضغط على الحرف الذي كتبته تسمع صوته');
  });
  strip.querySelectorAll('.lbtn').forEach(function(b){
    b.addEventListener('click',function(){
      var L=D.letters[+b.getAttribute('data-i')];
      say(L.name);
      var n=wrap.querySelector('#note');
      n.textContent='كتبت حرف '+L.g+' — هذا صوته';
      n.style.fontSize='28px'; n.style.fontWeight='900'; n.style.color='#14201C';
    });
  });
  setTimeout(function(){
    if(strokes.length) say('رسمك رجع مرة أخرى');
    else say('اكتب أي حرف أو كلمة بإيدك');
  },300);
};
// وضع الإملاء: المنصة تنطق كلمة، المتعلم يكتبها على السبورة، وتتصحح بمطابقة الشكل
routes.imla=function(){
  setIns(UI.ins_dictation);
  var WORDS=(function(){
    var src=(D.dictation&&D.dictation.items||[]).map(function(x){ return x.word||x.say; });
    if(!src.length) src=(D.words||[]).map(function(x){ return x.w; });
    src=src.filter(function(w){ return w && w.length>=2 && w.length<=7; });
    src.sort(function(a,b){ return a.length-b.length; });
    return src;
  })();
  var COLORS=['#14201C','#B3261E','#1B4B8F','#1F6B3A'];
  var BG='#FFFFFF';
  var session=[], si=0, stars=0, tries=0;
  function pick5(){
    var pool=WORDS.slice(), out=[];
    var easy=pool.slice(0,Math.ceil(pool.length/2)), hard=pool.slice(Math.ceil(pool.length/2));
    for(var i=0;i<2 && easy.length;i++) out.push(easy.splice(Math.floor(Math.random()*easy.length),1)[0]);
    for(var j=0;j<3 && hard.length;j++) out.push(hard.splice(Math.floor(Math.random()*hard.length),1)[0]);
    return out;
  }
  session=pick5();
  view.innerHTML='';
  var wrap=el('<div><h2 class="title">✍️ إملاء <span class="imla-star" id="imlaStars">⭐ ٠</span></h2>'+
    '<p class="quiz-ins" id="imlaIns">'+UI.ins_dictation+'</p>'+
    '<div class="row" style="margin:0 0 8px"><button class="btn" id="bImlaIns">🔊 اسمع التعليمات</button></div>'+
    '<div class="dbar"><span class="dday" id="imlaStep">١ من ٥</span></div>'+
    '<div class="score-bar"><i id="imlaBar" style="width:0%"></i></div>'+
    '<div class="row"><button class="btn primary" id="bSayWord">🔊 استمع إلى الكلمة</button>'+
    '<button class="btn" id="bShowWord">👁️ اعرض الكلمة</button></div>'+
    '<div id="imlaVerdict" class="imla-verdict" aria-live="polite"></div>'+
    '<div class="board-wrap"><canvas id="cv" width="512" height="520"></canvas></div>'+
    '<div class="pen-row">'+COLORS.map(function(c,i){
      return '<button class="pen'+(i===0?' on':'')+'" data-c="'+c+'" data-say="قلم" aria-label="قلم" style="background:'+c+'"></button>';
    }).join('')+'<button class="pen er" id="bEr" data-say="مساحة" aria-label="ممحاة">⌫</button></div>'+
    '<div class="board-tools">'+
      '<button class="btn" id="bUndo">↩️ تراجع</button>'+
      '<button class="btn" id="bClear">🧽 امسح</button>'+
    '</div>'+
    '<div id="imlaAfter"></div></div>');
  view.appendChild(wrap);
  var cv=wrap.querySelector('#cv'), g=cv.getContext('2d');
  var W=512,H=520;
  var color=COLORS[0], erasing=false, drawing=false, last=null, cur=null, strokes=[], ghostOn=false;
  var evaluated=false, autoT=null;
  // التقييم بيحصل لوحده: أول ما يرفع صباعه ويقف لحظة، من غير أي زرار
  function scheduleCheck(){
    clearTimeout(autoT);
    autoT=setTimeout(function(){ if(!drawing && strokes.length) check(); }, 650);
  }
  function bgFill(){ g.fillStyle=BG; g.fillRect(0,0,W,H); }
  function drawStroke(st){
    g.strokeStyle=st.c; g.fillStyle=st.c; g.lineWidth=st.w; g.lineCap='round'; g.lineJoin='round';
    if(st.p.length===1){ g.beginPath(); g.arc(st.p[0][0],st.p[0][1],st.w/2,0,7); g.fill(); return; }
    g.beginPath(); g.moveTo(st.p[0][0],st.p[0][1]);
    for(var k=1;k<st.p.length;k++) g.lineTo(st.p[k][0],st.p[k][1]);
    g.stroke();
  }
  function maskFor(word){
    var m=document.createElement('canvas'); m.width=W; m.height=H;
    var mg=m.getContext('2d');
    mg.fillStyle='#000'; mg.textAlign='center'; mg.textBaseline='middle';
    var size=300;
    mg.font='700 '+size+'px "IBM Plex Sans Arabic",Tahoma,sans-serif';
    var wd=mg.measureText(word).width;
    if(wd>W-60){ size=Math.floor(size*(W-60)/wd); mg.font='700 '+size+'px "IBM Plex Sans Arabic",Tahoma,sans-serif'; }
    mg.fillText(word, W/2, H/2);
    var d=mg.getImageData(0,0,W,H).data, pts=[];
    for(var y=0;y<H;y+=4) for(var x=0;x<W;x+=4) if(d[(y*W+x)*4+3]>128) pts.push([x,y]);
    return {pts:pts,size:size};
  }
  try{
    if(document.fonts && document.fonts.load){
      document.fonts.load('700 300px "IBM Plex Sans Arabic"').then(function(){ repaint(); }).catch(function(){});
      if(document.fonts.ready) document.fonts.ready.then(function(){ repaint(); }).catch(function(){});
    }
  }catch(e){}
  function paintGhost(word, strong){
    var m=maskFor(word);
    g.save();
    g.fillStyle=strong?'#C9C2B2':'#E8E2D2';
    g.textAlign='center'; g.textBaseline='middle';
    g.font='700 '+m.size+'px "IBM Plex Sans Arabic",Tahoma,sans-serif';
    g.fillText(word, W/2, H/2);
    g.restore();
    return m;
  }
  function repaint(){ bgFill(); if(ghostOn) paintGhost(session[si], true); for(var i=0;i<strokes.length;i++) drawStroke(strokes[i]); }
  function pos(e){ var r=cv.getBoundingClientRect(); return [ (e.clientX-r.left)*(W/r.width), (e.clientY-r.top)*(H/r.height) ]; }
  cv.addEventListener('pointerdown',function(e){ cv.setPointerCapture(e.pointerId); drawing=true; evaluated=false; clearTimeout(autoT); var p=pos(e); last=p; cur={c: erasing?BG:color,w: erasing?46:14,p:[p]}; strokes.push(cur); drawStroke(cur); });
  cv.addEventListener('pointermove',function(e){ if(!drawing||!cur) return; var p=pos(e); cur.p.push(p);
    g.strokeStyle=cur.c; g.lineWidth=cur.w; g.lineCap='round'; g.lineJoin='round';
    g.beginPath(); g.moveTo(last[0],last[1]); g.lineTo(p[0],p[1]); g.stroke(); last=p; });
  function endStroke(){ drawing=false; cur=null; scheduleCheck(); }
  cv.addEventListener('pointerup',endStroke);
  cv.addEventListener('pointercancel',endStroke);
  wrap.querySelectorAll('.pen[data-c]').forEach(function(b){ b.addEventListener('click',function(){
    color=b.getAttribute('data-c'); erasing=false;
    wrap.querySelectorAll('.pen').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); }); });
  wrap.querySelector('#bEr').addEventListener('click',function(){ erasing=true;
    wrap.querySelectorAll('.pen').forEach(function(x){ x.classList.remove('on'); }); this.classList.add('on'); });
  wrap.querySelector('#bUndo').addEventListener('click',function(){ if(!strokes.length) return; strokes.pop(); evaluated=false; repaint(); scheduleCheck(); });
  wrap.querySelector('#bClear').addEventListener('click',function(){ strokes=[]; ghostOn=false; evaluated=false; clearTimeout(autoT); repaint(); wrap.querySelector('#imlaAfter').innerHTML=''; });
  wrap.querySelector('#bShowWord').addEventListener('click',function(){ ghostOn=true; repaint(); say('هذه هي الكلمة الصحيحة'); });
  wrap.querySelector('#bSayWord').addEventListener('click',function(){ say(session[si]); });
  var iib=wrap.querySelector('#bImlaIns');
  if(iib) iib.addEventListener('click',function(){ sayThen(UI.ins_dictation, session[si], 260); });
  function score(){
    var m=maskFor(session[si]);
    var ink=document.createElement('canvas'); ink.width=W; ink.height=H;
    var ig=ink.getContext('2d');
    strokes.forEach(function(st){ ig.strokeStyle=st.c; ig.fillStyle=st.c; ig.lineWidth=st.w; ig.lineCap='round'; ig.lineJoin='round';
      if(st.p.length===1){ ig.beginPath(); ig.arc(st.p[0][0],st.p[0][1],st.w/2,0,7); ig.fill(); return; }
      ig.beginPath(); ig.moveTo(st.p[0][0],st.p[0][1]); for(var k=1;k<st.p.length;k++) ig.lineTo(st.p[k][0],st.p[k][1]); ig.stroke(); });
    var d=ig.getImageData(0,0,W,H).data;
    if(!m.pts.length) return {cov:0,out:1};
    var covered=0;
    m.pts.forEach(function(pt){
      var hit=false;
      for(var dy=-12;dy<=12&&!hit;dy+=6) for(var dx=-12;dx<=12&&!hit;dx+=6){
        var xx=pt[0]+dx, yy=pt[1]+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue;
        if(d[(yy*W+xx)*4+3]>60) hit=true; }
      if(hit) covered++;
    });
    // لازم يكون كتب على طول الكلمة: نقسم عرض الكلمة لتلات ويطلب حبر في التلاتة
    var xs=m.pts.map(function(p){return p[0];}), ys=m.pts.map(function(p){return p[1];});
    var x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys);
    var bandW=Math.max(8,(x1-x0)/3), bands=0;
    for(var bi=0;bi<3;bi++){
      var bx0=x0+bi*bandW, bx1=bx0+bandW, tot=0, cov2=0;
      m.pts.forEach(function(pt){
        if(pt[0]<bx0||pt[0]>=bx1) return;
        tot++;
        var hit=false;
        for(var dy=-12;dy<=12&&!hit;dy+=6) for(var dx=-12;dx<=12&&!hit;dx+=6){
          var xx=pt[0]+dx, yy=pt[1]+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue;
          if(d[(yy*W+xx)*4+3]>60) hit=true; }
        if(hit) cov2++;
      });
      if(tot>4 && cov2/tot>=0.25) bands++;
    }
    // اتجاه الكتابة: العربي بيتكتب من اليمين للشمال. الشخبطة بتروح وتيجي، فبنقيس
    // كل خط: قد إيه مشي شمال وقد إيه رجع يمين، وكمان ترتيب الخطوط على حروف الكلمة.
    var bandsN=Math.max(2, String(session[si]).replace(/\s/g,'').length);
    var bw=Math.max(6,(x1-x0)/bandsN);
    function bandOf(x){ var bi=Math.floor((x-x0)/bw); return Math.max(0,Math.min(bandsN-1,bi)); }
    var leftDist=0, rightDist=0, seq=[];
    strokes.forEach(function(st){
      if(!st.p.length) return;
      seq.push(bandOf(st.p[0][0]));
      var run=0;
      for(var k=1;k<st.p.length;k++){
        var dx=st.p[k][0]-st.p[k-1][0];
        if(dx<0) leftDist+=-dx; else rightDist+=dx;
      }
    });
    var jumps=0;
    for(var q=1;q<seq.length;q++){ if(seq[q] > seq[q-1]+1) jumps++; }
    var dirOk=(leftDist>60) && (rightDist <= leftDist*0.55);
    var orderOk=(jumps <= Math.max(1, Math.floor(seq.length*0.34)));
    var inked=[];
    for(var y=0;y<H;y+=6) for(var x=0;x<W;x+=6) if(d[(y*W+x)*4+3]>60) inked.push([x,y]);
    var outside=0;
    inked.forEach(function(pt){
      var near=false;
      for(var dy=-16;dy<=16&&!near;dy+=8) for(var dx=-16;dx<=16&&!near;dx+=8){
        var xx=pt[0]+dx, yy=pt[1]+dy; if(xx<0||yy<0||xx>=W||yy>=H) continue;
        // check against mask quickly via maskFor data cached
        if(maskAlpha[(yy*W+xx)*4+3]>128) near=true; }
      if(!near) outside++;
    });
    return {cov:covered/m.pts.length, out: inked.length? outside/inked.length : 1, bands:bands,
            dir:dirOk, order:orderOk, jumps:jumps, strokes:strokes.length};
  }
  var maskAlpha=null;
  function buildMaskAlpha(word){
    var m=document.createElement('canvas'); m.width=W; m.height=H;
    var mg=m.getContext('2d');
    mg.fillStyle='#000'; mg.textAlign='center'; mg.textBaseline='middle';
    var size=300; mg.font='700 '+size+'px "IBM Plex Sans Arabic",Tahoma,sans-serif';
    var wd=mg.measureText(word).width;
    if(wd>W-60){ size=Math.floor(size*(W-60)/wd); mg.font='700 '+size+'px "IBM Plex Sans Arabic",Tahoma,sans-serif'; }
    mg.fillText(word, W/2, H/2);
    maskAlpha=mg.getImageData(0,0,W,H).data;
  }
  function step(){
    if(si>=session.length){ finish(); return; }
    wrap.querySelector('#imlaStep').textContent=num(si+1)+' من '+num(session.length);
    wrap.querySelector('#imlaBar').style.width=Math.round(si/session.length*100)+'%';
    buildMaskAlpha(session[si]);
    strokes=[]; ghostOn=false; evaluated=false; clearTimeout(autoT); repaint();
    verdict('','');
    wrap.querySelector('#imlaAfter').innerHTML='';
    if(LAST_INS!==UI.ins_dictation){ LAST_INS=UI.ins_dictation; sayThen(UI.ins_dictation, session[si], 300); }
    else setTimeout(function(){ say(session[si]); }, 300);
  }
  var ckBtn=wrap.querySelector('#bCheck');
  if(ckBtn) ckBtn.addEventListener('click',function(){
    if(!strokes.length){ say('اكتب الكلمة أولًا'); return; }
    check();
  });
  function verdict(kind, text){
    var vd=wrap.querySelector('#imlaVerdict');
    if(!vd) return;
    vd.className='imla-verdict on '+(kind||'');
    vd.textContent=text||'';
  }
  function check(){
    if(!strokes.length || evaluated) return;
    evaluated=true;
    clearTimeout(autoT);
    var sc=score();
    // معايير متسامحة: المتعلم بيكتب بإيده، مش بخط مطبعي
    // الحكم: الحبر لازم يغطي الحرف، وأغلبه على الحرف نفسه (مش شخبطة في الفراغ).
    // مش بنشترط اتجاه ولا ترتيب، لأن المتعلم ممكن يكتب حرف حرف.
    var ok=(sc.cov>=0.25 && sc.out<=0.75 && sc.bands>=2);
    var after=wrap.querySelector('#imlaAfter'); after.innerHTML='';
    if(ok){
      stars++; tries=0;
      toast('✔️ صح',1500);
      verdict('ok','✔️ صح');
      wrap.querySelector('#imlaStars').textContent='⭐ '+num(stars);
      after.appendChild(el('<div class="card" style="text-align:center"><h3>✔️ حسنًا!</h3><p>كتبت «'+session[si]+'» صح</p></div>'));
      afterVoice(function(){ si++; step(); }, 3400);
    } else {
      tries++;
      ghostOn=(tries>=2); repaint();
      after.innerHTML='';
      if(tries>=2){
        toast('✖ الصحيحة: '+session[si],1900);
        verdict('bad','✖ الصحيحة: '+session[si]);
        after.appendChild(el('<div class="card" style="text-align:center"><h3>الصحيحة هي «'+session[si]+'»</h3><p>سننتقل إلى الكلمة التالية</p></div>'));
        say(session[si]);
        afterVoice(function(){ tries=0; si++; step(); }, 3400);
      } else {
        toast('✖ غلط، حاول مرة أخرى',1800);
        verdict('bad','✖ غلط، حاول مرة أخرى');
        after.appendChild(el('<div class="card" style="text-align:center"><h3>غلط، حاول مرة أخرى</h3>'+
          '<p>الكلمة الصحيحة: <b style="font-size:30px">'+session[si]+'</b></p></div>'));
        say(UI.wrong);
        afterVoice(function(){
          strokes=[]; evaluated=false; ghostOn=true; repaint();
          say(session[si]);
        }, 3400);
      }
    }
  }
  function finish(){
    view.innerHTML='';
    const box=el('<div></div>');
    view.appendChild(box);
    wrap=box;
    wrap.appendChild(el('<div id="imlaAfter"></div>'));
    var after=wrap.querySelector('#imlaAfter');
    after.innerHTML='';
    var starStr=''; for(var i=0;i<session.length;i++) starStr+=(i<stars?'⭐':'☆');
    after.appendChild(el('<div class="card done-card">'+
      '<h3 class="title" style="justify-content:center">انتهيت من الإملاء</h3>'+
      '<div style="font-size:34px;text-align:center;letter-spacing:4px">'+starStr+'</div>'+
      '<p style="text-align:center">أجبت '+num(stars)+' من '+num(session.length)+' إجابة صحيحة</p>'+
      '<div class="row"><button class="btn primary" id="bAgain">حاول خمس كلمات أخرى</button>'+
      '<a class="btn" href="#/free">السبورة</a></div></div>'));
    setTimeout(function(){ if(Date.now()-sayT>1400) say('أنهيت الإملاء'); }, 1150);
    var ag=after.querySelector('#bAgain');
    if(ag) ag.addEventListener('click',function(){ go('#/imla'); });
  }
  step();
};
routes.exam=function(){
  setIns(UI.ins_exam);
  let h='<h2 class="title">'+icon('ico-exam.svg','t-ico')+' '+UI.exam+'</h2>';
  h+='<div class="list">';
  D.steps.forEach((s,i)=>{ h+='<div class="card step" data-say="'+s+'"><span class="n">'+num(i+1)+'</span><div>'+s+'</div></div>'; });
  h+='</div>';
  h+='<div class="card" style="margin-top:12px"><h3>مواعيد الدورات الامتحانية ٢٠٢٦</h3><table class="tb">'+
     '<tr><td>الدورة الأولى — يوليو</td><td>من ٥ يوليو إلى ٢٧ أغسطس</td></tr>'+
     '<tr><td>الدورة الثانية — أكتوبر</td><td>من ١١ أكتوبر إلى ١٢ نوفمبر</td></tr>'+
     '<tr><td>الدورة الثالثة — يناير</td><td>من ١١ يناير إلى ١٢ فبراير</td></tr>'+
     '<tr><td>الدورة الرابعة — أبريل</td><td>من ٢٩ مارس إلى ١٤ مايو</td></tr></table>'+
     '</table><h3 style="margin-top:14px">ملاحظات</h3>'+
     '<p class="muted">كل دورة نافذة أسابيع، وليست يومًا واحدًا.</p>'+
     '<p class="muted">المواعيد المذكورة هي الدورات الرسمية على مستوى الجمهورية. جداول الهيئة مقسّمة حسب المحافظة، ولكل محافظة تواريخها، فراجع جدول محافظتك على موقع الهيئة قبل ما تروح الفرع.</p></div>';
  h+='<div class="card" style="margin-top:12px"><h3>شكل الامتحان</h3><table class="tb">'+
     '<tr><td>الورقة الأولى</td><td>لغة عربية — مدة الامتحان ساعة</td></tr>'+
     '<tr><td>الورقة الثانية</td><td>حساب — مدة الامتحان ساعة</td></tr>'+
     '<tr><td>التصحيح</td><td>كل ورقة تُصحح من ١٠٠ درجة</td></tr>'+
     '<tr><td>المطلوب</td><td>بطاقة الرقم القومي فقط، ولا يُشترط مؤهل دراسي</td></tr></table>'+
     '<h3 style="margin-top:14px">ملاحظات</h3>'+
     '<p class="muted">درجة النجاح لا تُنشر رسميًا — اسأل الفرع.</p></div>';
  h+='<div class="card" style="margin-top:12px"><h3>المصادر الرسمية</h3>'+
     '<p><a href="https://eaea.gov.eg/n/" target="_blank" rel="noopener" data-ext="https://eaea.gov.eg/n/" data-ext-title="الهيئة العامة لتعليم الكبار">الموقع الرسمي للهيئة العامة لتعليم الكبار</a></p>'+
     '<p><a href="https://eaea.gov.eg/n/?p=173" target="_blank" rel="noopener" data-ext="https://eaea.gov.eg/n/?p=173" data-ext-title="استعلام عن النتيجة">استعلام عن النتيجة من موقع الهيئة</a></p>'+
     '<p><a href="https://eaea.gov.eg/n/?p=7689" target="_blank" rel="noopener" data-ext="https://eaea.gov.eg/n/?p=7689" data-ext-title="المناهج التعليمية">المناهج التعليمية</a></p>'+
     '<p><a href="https://eaea.gov.eg/n/?page_id=549" target="_blank" rel="noopener" data-ext="https://eaea.gov.eg/n/?page_id=549" data-ext-title="المواعيد الرسمية للدورات الامتحانية">المواعيد الرسمية للدورات الامتحانية</a></p>'+
     '<p class="muted">المواعيد وشكل الامتحان من الصفحات الرسمية للهيئة العامة لتعليم الكبار (مراجعة ديسمبر ٢٠٢٦). الجداول تصدر عن الإدارة العامة لتقييم الأداء. المستندات الإضافية ليست معلنة على الموقع — اسأل الفرع. الخدمة مجانية بحسب صفحات المحافظات الرسمية، ولا تُنشر رسوم على موقع الهيئة.</p></div>';
  h+='<div class="row"><a class="btn amber" href="#/practice">'+UI.practice+'</a></div>';
  view.appendChild(el('<div>'+h+'</div>'));
  bindSay(); say(UI.ins_exam);
};
routes.practice=function(){
  setIns(UI.ins_practice);
  let h='<h2 class="title">'+icon('ico-practice.svg','t-ico')+' '+UI.practice+'</h2><div class="list">';
  D.papers.forEach(p=>{
    h+='<a class="card" href="#/paper/'+p.id+'" style="text-decoration:none;display:block" data-say="'+p.title+'">'+
       '<h3>'+p.title+'</h3><p>٩ خطوات مثل ورقة الهيئة: كوّن كلمة، رتّب جملة، اكتب ما تسمعه، موضوع تعبير.</p></a>';
  });
  h+='</div>';
  view.appendChild(el('<div>'+h+'</div>'));
  bindSay(); say(UI.ins_practice);
};
routes.paper=function(p){
  const paper=D.papers.find(x=>x.id===p[0])||D.papers[0];
  let qi=0;
  const steps=[];
  paper.build.forEach(b=>steps.push({kind:'build',word:b[0],icon:b[1]}));
  paper.order.forEach(arr=>steps.push({kind:'order',tokens:arr}));
  paper.dictation.forEach(w=>steps.push({kind:'dictation',word:w}));
  steps.push({kind:'topic',topic:paper.topic,model:paper.model});
  function step(){
    if(qi>=steps.length){ view.innerHTML=''; view.appendChild(el('<div><h2 class="title">'+paper.title+'</h2><div class="card" style="text-align:center"><h3>أنهيت النموذج</h3></div><div class="row"><a class="btn primary" href="#/practice">نماذج أخرى</a></div></div>')); return; }
    const st=steps[qi];
    const PINS={build:'ركّب الكلمة من الحروف', order:'رتّب الكلمات', dictation:UI.ins_dictation, topic:'استمع إلى النموذج، ثم اكتب موضوعًا في ثلاثة أسطر'};
    const insT=PINS[st.kind]||'';
    let spokeIns=false;
    function stepSpeak(thenText){
      if(!spokeIns && insT && AUDIO[insT]){ spokeIns=true; sayThen(insT, thenText||'', 300); }
      else if(thenText) setTimeout(function(){ say(thenText); },200);
      else if(insT) say(insT);
    }
    view.innerHTML='';
    view.appendChild(el('<div><p class="quiz-ins">'+insT+'</p>'+
      '<div class="row" style="margin:0 0 8px"><button class="btn" id="bPapIns">🔊 اسمع التعليمات</button></div></div>'));
    view.querySelector('#bPapIns').addEventListener('click',function(){ spokeIns=false; stepSpeak(null); });
    if(st.kind==='build'||st.kind==='dictation'){
      const word=st.word, letters=word.split('');
      let built='';
      const blanks = letters.map(function(){return '<span class="blk"></span>';}).join('');
      const head = st.kind==='build'
        ? '<div class="word-card"><span class="w-ico">'+twemoji(st.icon)+'</span><span class="w-txt">'+blanks+'</span></div>'
        : '<div class="card" style="text-align:center"><h3>'+UI.dictation+'</h3><div class="blanks">'+blanks+'</div></div>';
      const pool=shuffle(letters.concat(distractors(word)));
      view.appendChild(el('<div><h2 class="title">'+(st.kind==='build'?'كوّن الكلمة':'إملاء')+'</h2>'+head+
        '<div id="built" style="font-size:46px;font-weight:800;text-align:center;min-height:64px;color:var(--ink)"></div>'+
        '<div class="row" id="pool"></div><div class="row" id="after"></div></div>'));
      const poolEl=view.querySelector('#pool'), builtEl=view.querySelector('#built');
      pool.forEach(ch=>{
        const b=el('<button class="btn">'+ch+'</button>');
        b.addEventListener('click',()=>{
          say(nameOf(ch)); built+=ch; builtEl.textContent=built;
          if(built===word){ toast('✔️ إجابة صحيحة',1100); qi++; later(step,900); }
          else if(built.length>=word.length){ say(UI.wrong); setTimeout(()=>{built='';builtEl.textContent='';},700); }
        });
        poolEl.appendChild(b);
      });
      stepSpeak(st.kind==='dictation'?word:'كوّن كلمة');
    } else if(st.kind==='order'){
      const answer=st.tokens.join(' ');
      let built=[];
      view.appendChild(el('<div><h2 class="title">رتّب الكلمات</h2><div id="line" style="font-size:30px;font-weight:800;min-height:80px;text-align:center;color:var(--ink)"></div>'+
        '<div class="row" id="pool"></div><div class="row" id="after"></div></div>'));
      const poolEl=view.querySelector('#pool'), lineEl=view.querySelector('#line');
      shuffle(st.tokens).forEach(t=>{
        const b=el('<button class="btn">'+t+'</button>');
        b.addEventListener('click',()=>{ say(t); built.push(t); lineEl.textContent=built.join(' '); b.disabled=true; b.style.opacity='.45';
          if(built.length===st.tokens.length){
            if(built.join(' ')===answer){ toast('✔️ إجابة صحيحة',1100); say(answer); qi++; later(step,1400); }
            else { say(UI.wrong); setTimeout(()=>{built=[];lineEl.textContent='';poolEl.querySelectorAll('button').forEach(x=>{x.disabled=false;x.style.opacity='1';});},900); }
          }
        });
        poolEl.appendChild(b);
      });
      setTimeout(()=>say('رتّب الكلمات'),200);
    } else {
      view.appendChild(el('<div><h2 class="title">موضوع التعبير</h2>'+
        '<div class="card"><h3>'+st.topic+'</h3><p>هذا شيء يُكتب بالقلم على الورقة في الامتحان. استمع إلى النموذج:</p>'+
        '<div class="row"><button class="btn primary" id="bM">🔊 استمع إلى النموذج</button></div>'+
        '<p class="muted">'+st.model+'</p></div><div class="row"><button class="btn amber" id="bNext">'+UI.next+' ➜</button></div></div>'));
      view.querySelector('#bM').addEventListener('click',()=>say(st.model));
      view.querySelector('#bNext').addEventListener('click',()=>{ qi++; step(); });
      stepSpeak(st.topic);
    }
  }
  step();
};
routes.finaltest=function(){
  setIns(UI.ins_finaltest);
  var ar=buildArabicStream(), math=buildMathStream();
  var items=[], byStage={};
  ar.forEach(function(it){ (byStage[it.stage]=byStage[it.stage]||[]).push(it); });
  ['letters','shapes','harakat','madd','sukun','tanween','shadda','link','sunmoon','hamza','tamarbuta','reading','dictation','fluency'].forEach(function(st){
    var pool=shuffle(byStage[st]||[]);
    var take=(st==='letters'||st==='shapes'||st==='reading')?4:2;
    pool.slice(0,take).forEach(function(it){ items.push(it); });
  });
  shuffle(math).slice(0,10).forEach(function(it){ items.push(it); });
  items=shuffle(items).slice(0,40);
  var i=0, score=0;
  function step(){
    if(i>=items.length){
      var pass = score>=32;
      P.testPassed = pass || P.testPassed; save(); grantBadges();
      view.innerHTML='';
      view.appendChild(el('<div class="card done-card"><div class="done-emoji">'+(pass?'🏅':'💪')+'</div>'+
        '<h2 class="title" style="justify-content:center">'+(pass?'نجحت في الاختبار الشامل':(score>=24?'أنت قريب من النجاح':'تحتاج مراجعة قبل الإعادة'))+'</h2>'+
        '<p class="sub" style="text-align:center">'+(pass?'أصبحت جاهزًا لامتحان الهيئة':(score>=24?'راجع الدروس التي أخطأت فيها ثم أعد الاختبار':'ابدأ بمراجعة الحروف والحركات، ثم الكلمات، ثم أعد الاختبار'))+'</p>'+
        '<div class="numrow"><div class="numbox"><b>'+num(score)+'</b><span>من '+num(items.length)+'</span></div></div>'+
        '<div class="row"><a class="btn primary" href="#/cert">🏅 '+UI.cert+'</a>'+
        '<a class="btn" href="#/finaltest">🔁 '+UI.retry+'</a></div></div>'));
      say(pass?UI.test_pass:UI.test_fail);
      return;
    }
    var it=items[i];
    it.noRetry=true;
    renderStep(it, 'الاختبار الشامل', i+1, items.length, function(wasOk){
      P.stats.total=(P.stats.total||0)+1; if(wasOk) P.stats.correct=(P.stats.correct||0)+1; save();
      if(wasOk) score++; i++; step();
    });
  }
  step();
};
routes.cert=function(){
  setIns(UI.ins_cert);
  view.innerHTML='';
  if(!P.testPassed){
    view.appendChild(el('<div><h2 class="title">🏅 '+UI.cert+'</h2><div class="card" style="text-align:center"><h3>🔒 '+UI.cert_need+'</h3>'+
      '<div class="row"><a class="btn primary" href="#/finaltest">'+UI.finaltest+'</a></div></div></div>'));
    say(UI.cert_need); return;
  }
  view.appendChild(el('<div><h2 class="title">🏅 '+UI.cert+'</h2>'+
    '<div class="card"><label for="nm" style="font-weight:800">اسم الدارس</label>'+
    '<input id="nm" class="btn" style="width:100%;margin-top:8px;font-size:24px;text-align:center" value="'+(P.name||'')+'" placeholder="'+UI.name_ph+'">'+
    '<div class="row"><button class="btn primary" id="bMake">'+UI.make_cert+'</button>'+
    '<button class="btn" id="bVoice">🎤 بالصوت</button></div></div>'+
    '<div id="certOut"></div></div>'));
  view.querySelector('#bMake').addEventListener('click',()=>{
    const nm=(view.querySelector('#nm').value||'').trim();
    if(!nm){ toast('اكتب الاسم الأول'); say('اكتب الاسم'); return; }
    P.name=nm; save(); makeCert(nm);
  });
  view.querySelector('#bVoice').addEventListener('click',()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){ toast('الصوت غير متاح — اكتب الاسم'); return; }
    const r=new SR(); r.lang='ar-EG'; r.onresult=e=>{ view.querySelector('#nm').value=e.results[0][0].transcript; };
    r.start(); say('قول اسمك');
  });
  say(UI.ins_cert);
};
function makeCert(name){
  const c=document.createElement('canvas'); c.width=1080; c.height=1350;
  const g=c.getContext('2d');
  g.fillStyle='#FAF7F0'; g.fillRect(0,0,1080,1350);
  g.strokeStyle='#22406B'; g.lineWidth=18; g.strokeRect(40,40,1000,1270);
  g.strokeStyle='#B8863B'; g.lineWidth=6; g.strokeRect(70,70,940,1210);
  g.fillStyle='#22406B'; g.textAlign='center';
  g.font='700 54px "IBM Plex Sans Arabic",Tahoma,sans-serif'; g.fillText('منصة اقرأ', 540, 200);
  g.fillStyle='#8A5A1E'; g.font='700 72px "IBM Plex Sans Arabic",Tahoma,sans-serif'; g.fillText('وسام محو الأمية', 540, 330);
  g.fillStyle='#1C2434'; g.font='700 46px "IBM Plex Sans Arabic",Tahoma,sans-serif'; g.fillText('هذا وسام محو الأمية للدارس', 540, 470);
  // الاسم الطويل بيتقسم على سطرين ويصغر لحد ما يدخل جوه الإطار
  (function(){
    var maxW=800, size=86, lines=[];
    function wrap(txt,sz){
      g.font='700 '+sz+'px "IBM Plex Sans Arabic",Tahoma,sans-serif';
      var words=String(txt||'').trim().split(/\s+/), out=[], cur='';
      words.forEach(function(w){
        var t=cur?cur+' '+w:w;
        if(g.measureText(t).width<=maxW) cur=t;
        else { if(cur) out.push(cur); cur=w; }
      });
      if(cur) out.push(cur);
      return out;
    }
    do{
      lines=wrap(name,size);
      var tooWide=lines.some(function(l){ g.font='700 '+size+'px "IBM Plex Sans Arabic",Tahoma,sans-serif'; return g.measureText(l).width>maxW; });
      if(!tooWide && lines.length<=2) break;
      size-=4;
    } while(size>38);
    g.fillStyle='#22406B';
    g.font='700 '+size+'px "IBM Plex Sans Arabic",Tahoma,sans-serif';
    if(lines.length===1) g.fillText(lines[0], 540, 610);
    else {
      g.fillText(lines[0], 540, 575);
      g.fillText(lines[1], 540, 575+size+8);
    }
  })();
  g.fillStyle='#1C2434'; g.font='400 38px "IBM Plex Sans Arabic",Tahoma,sans-serif';
  g.fillText('لإتمام مسار تعلم القراءة والكتابة', 540, 710);
  g.fillText('الحروف والحركات والمدود والسكون والتنوين والشدة', 540, 770);
  g.fillText('والنجاح في الاختبار الشامل', 540, 830);
  const d=new Date();
  const dateStr = d.toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'});
  g.fillStyle='#4C5668'; g.font='400 34px "IBM Plex Sans Arabic",Tahoma,sans-serif';
  g.fillText(dateStr, 540, 1000);
  g.font='700 34px "IBM Plex Sans Arabic",Tahoma,sans-serif'; g.fillStyle='#8A5A1E';
  g.fillText('جاهز للتقدم لامتحان الهيئة العامة لتعليم الكبار', 540, 1080);
  g.fillStyle='#1C2434'; g.font='400 28px "IBM Plex Sans Arabic",Tahoma,sans-serif';
  g.fillText('هذا وسام من المنصة، ليس امتحان رسمي.', 540, 1160);
  g.fillText('امتحان الهيئة العامة لتعليم الكبار بتقدمه بنفسك في الفرع.', 540, 1210);
  const out=view.querySelector('#certOut');
  out.innerHTML='';
  const img=new Image(); img.src=c.toDataURL('image/png'); img.style.width='100%'; img.style.border='4px solid #1C2434'; img.style.borderRadius='16px';
  out.appendChild(img);
  const a=el('<a class="btn amber" style="margin-top:12px" download="wasam-iqra.png">⬇️ '+UI.save_cert+'</a>');
  a.href=c.toDataURL('image/png');
  const row=el('<div class="row"></div>'); row.appendChild(a); out.appendChild(row);
  say(UI.cert_ready);
}
const VIDEOS=[
 ['Wxjx74BJXOg','تعليم حرفي: ت - م','قناة الهيئة العامة لتعليم الكبار'],
 ['m-UhTzTacLA','تعليم حروف: ت - خ - ر - ص','قناة الهيئة العامة لتعليم الكبار'],
 ['f8t17-ewaHs','تعليم حروف: ع - ل - هـ','قناة الهيئة العامة لتعليم الكبار'],
 ['zwUYdUHLDko','تعليم حروف: أ - ج - د - ي','قناة الهيئة العامة لتعليم الكبار'],
 ['tZ5clBWeVFM','تعليم حروف: س - ح - ر - ب','قناة الهيئة العامة لتعليم الكبار'],
 ['Tu2BCC8JtXY','تعليم حروف: خ - ط - ك','قناة الهيئة العامة لتعليم الكبار'],
 ['N0U-2V7S44g','اللام الشمسية واللام القمرية','قناة الهيئة العامة لتعليم الكبار'],
 ['_4rE3NSOrv8','درس ورقة الميلاد','قناة الهيئة العامة لتعليم الكبار'],
 ['Ec-TaUlqsXw','درس أسرة كامل','قناة الهيئة العامة لتعليم الكبار'],
 ['Y-CwuPEcdT0','درس حق العلاج','قناة الهيئة العامة لتعليم الكبار'],
 ['tjiI6wFbMYk','درس عقد الزواج','قناة الهيئة العامة لتعليم الكبار'],
 ['TbWbwxVaxwU','درس نهر النيل','قناة الهيئة العامة لتعليم الكبار'],
 ['VvZFrsWI32Q','درس تعالوا ننتخب','قناة الهيئة العامة لتعليم الكبار'],
 ['4OzVbgjjIAg','دورة نور البيان — الحلقة الأولى: حروف الهجاء','مركز الفرقان — د/ محمود الرفاعي'],
 ['z6jVWdMoZp8','تدريب على السكون — نور البيان صفحة ٤٣','طليق اللغة العربية'],
 ['gHci9IrTfn4','قراءة كلمة من خمسة حروف','بسيوني عياد لتعليم القراءة والكتابة'],
 ['wW5yO_wKSjA','درس الشدة والتنوين','أكاديمية بابا أحمد للتأسيس']
];
routes.videos=function(){
  setIns(UI.ins_videos);
  let h='<h2 class="title">'+icon('ico-videos.svg','t-ico')+' '+UI.videos+'</h2>'+
    '<p class="sub">دروس فيديو لدارسي محو الأمية: فيديوهات الهيئة العامة لتعليم الكبار، ودروس مختارة من قنوات تعليم القراءة والكتابة.</p>'+
    '<div id="player" style="display:none;margin-bottom:12px"><div style="position:relative;padding-top:56.25%;border:4px solid var(--ink);border-radius:16px;overflow:hidden;background:#000">'+
    '<iframe id="frame" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div></div>'+
    '<div class="list vidlist">';
  VIDEOS.forEach(function(v,i){
    h+='<button class="card vid" data-i="'+i+'" style="width:100%;text-align:right;background:var(--card)">'+
      '<span class="vthumb ph'+(i%5)+'">'+
        '<span class="vph"><b>'+(v[1].trim().slice(0,2))+'</b><i>\u25b6</i></span>'+
        '<img src="thumbs/'+v[0]+'.jpg" alt="" loading="lazy">'+
      '</span>'+
      '<span class="vtxt"><span class="vt">'+v[1]+'</span><span class="vc">'+(v[2]||'')+'</span></span></button>';
  });
  h+='</div>';
  view.appendChild(el('<div>'+h+'</div>'));
  view.querySelectorAll('.vthumb').forEach(function(t){
    var im=t.querySelector('img');
    var fail=function(){ t.classList.remove('loaded'); };
    if(im.complete && im.naturalWidth){ t.classList.add('loaded'); }
    im.addEventListener('load',function(){ t.classList.add('loaded'); });
    im.addEventListener('error',fail);
    setTimeout(function(){ if(!(im.complete && im.naturalWidth)) fail(); },1000);
  });
  view.querySelectorAll('.vid').forEach(function(b){
    b.addEventListener('click',function(){
      const v=VIDEOS[+b.dataset.i];
      say(v[1]);
      const pl=view.querySelector('#player');
      pl.style.display='block';
      view.querySelector('#frame').src='https://www.youtube.com/embed/'+v[0]+'?rel=0&playsinline=1';
      pl.scrollIntoView({behavior:'smooth',block:'start'});
    });
  });
  say(UI.ins_videos);
};
const BOOKS=[
 {t:'نور البيان في تعليم القراءة وترتيل القرآن', a:'نور محمد حقاني', cov:'book-nb.svg',
  open:'https://islamicbulletin.org/en/ebooks/Nour-Albayan/toc/', note:'حقوق الكتاب محفوظة — بنفتحه من موقعه ليس من لدينا'},
 {t:'أتعلم أتنور — لغة عربية', a:'الهيئة العامة لتعليم الكبار (٢٠٢١)', cov:'cover-atanawar.png',
  open:'https://drive.google.com/file/d/11e3Bck3lxZu-HoaHm7TFvlMlaoZGmHV1/preview',
  dl:'https://drive.google.com/uc?export=download&id=11e3Bck3lxZu-HoaHm7TFvlMlaoZGmHV1', note:'منشور رسميًا من الهيئة'},
 {t:'حساب — أتعلم أتنور', a:'الهيئة العامة لتعليم الكبار (٢٠٢١)', cov:'cover-hessab.png',
  open:'https://drive.google.com/file/d/1qoG0xBlnU5oCWVMar0tms-uUGLs9spVl/preview',
  dl:'https://drive.google.com/uc?export=download&id=1qoG0xBlnU5oCWVMar0tms-uUGLs9spVl', note:'منشور رسميًا من الهيئة'},
 {t:'نماذج امتحانات استرشادية', a:'الهيئة العامة لتعليم الكبار', cov:'book-exams.svg',
  open:'https://drive.google.com/drive/folders/1WYAlOtw4vK0TWbecIChzcc_PEizM7-ZD', note:'٤ نماذج رسمية بشكل ورقة الامتحان'}
];
routes.books=function(){
  setIns(UI.ins_books);
  let h='<h2 class="title">'+icon('ico-books.svg','t-ico')+' '+UI.books+'</h2><div class="list">';
  BOOKS.forEach(b=>{
    h+='<div class="card"><div class="book"><img class="cover" src="covers/'+b.cov+'" alt="">'+
      '<div style="flex:1"><h3>'+b.t+'</h3><p>'+b.a+'</p><p class="muted">'+b.note+'</p>'+
      '<div class="row" style="justify-content:flex-start">'+
      '<a class="btn primary" href="#" data-ext="'+b.open+'" data-ext-title="'+(b.title||UI.books)+'">'+UI.open_book+'</a>'+
      (b.dl?'<a class="btn" href="#" data-ext="'+b.dl+'" data-ext-title="'+(b.title||UI.books)+'">'+UI.download+'</a>':'')+
      '</div></div></div></div>';
  });
  h+='</div>';
  view.appendChild(el('<div>'+h+'</div>'));
  say(UI.ins_books);
};
routes.about=function(){
  setIns(UI.ins_about);
  view.appendChild(el('<div><h2 class="title">'+icon('ico-about.svg','t-ico')+' '+UI.about+'</h2>'+
   '<div class="card"><h3>المنهج</h3>'+
   '<p>المسار مبني على ترتيب منهج «نور البيان في تعليم القراءة وترتيل القرآن» (نور محمد حقاني): الحروف بأصواتها، ثم الحركات، ثم المدود، ثم السكون، ثم التنوين، ثم الشدة، ثم القراءة المتصلة.</p>'+
   '<p>الأمثلة والتدريبات من إعداد المنصة على نفس ترتيب المنهج وبمفردات من الحياة اليومية.</p></div>'+
   '<div class="card" style="margin-top:12px"><h3>لمين المنصة</h3>'+
   '<p>لكل من لا يعرف القراءة والكتابة، وخصوصًا الذي ليس لديه وقت يروح فصل محو أمية. كل شيء بالصوت والصورة، وكل تعليمة تُسمع وتُكتب معًا.</p></div>'+
   '<div class="card" style="margin-top:12px"><h3>الصوت</h3>'+
   '<p>كل الأصوات مسجّلة بصوت مصري. لو الصوت ليس شغال، المنصة كانت تحاول القراءة بصوت الجهاز.</p></div>'+
   '<div class="card" style="margin-top:12px"><h3>صور الكلمات</h3>'+
   '<p>الرسوم من مكتبة Twemoji برخصة CC-BY 4.0.</p></div>'+
   '<div class="card" style="margin-top:12px"><h3>على شاشة الموبايل</h3>'+
   '<p>تقدر تحط المنصة أيقونة على شاشة جهازك وتفتحها مثل أي تطبيق.</p>'+
   '<div class="row"><button class="btn primary" id="bInstall">📲 أضف على الشاشة</button></div>'+
   '<p class="muted" id="instNote" style="margin:8px 0 0"></p></div>'+
   '<div class="card" style="margin-top:12px"><h3>من غير نت</h3>'+
   '<p>نزّل الأصوات والصور مرة واحدة على جهازك، وبعد هكذا المنصة تشتغل من غير إنترنت.</p>'+
   '<div class="row"><button class="btn primary" id="bOffline">⬇️ نزّل للاستخدام من غير نت</button></div>'+
   '<div class="score-bar" style="margin-top:10px"><i id="offBar" style="width:0"></i></div>'+
   '<p class="muted" id="offNote" style="margin:6px 0 0">لم يزل ما نزّلتش شيء.</p></div>'+
   '<div class="card" style="margin-top:12px"><h3>مهم</h3>'+
   '<p>المنصة للتدريب. الوسام الذي بتحصل علىه من المنصة ليس امتحان رسمي، وامتحان الهيئة العامة لتعليم الكبار بتقدمه بنفسك في الفرع.</p></div></div>'));
  const bIn=view.querySelector('#bInstall'), nIn=view.querySelector('#instNote');
  if(__a2hs){ bIn.addEventListener('click',async function(){ __a2hs.prompt(); try{ await __a2hs.userChoice; }catch(e){} __a2hs=null; }); }
  else if(bIn){ bIn.addEventListener('click',function(){
    if(nIn) nIn.textContent='المتصفح ده مش بيعرض الإضافة لوحده. افتح قائمة المتصفح واختر «إضافة إلى الشاشة الرئيسية».';
    toast('افتح قائمة المتصفح واختر «إضافة إلى الشاشة الرئيسية»',3200);
  }); }
  else {
    const ua=navigator.userAgent||'';
    nIn.textContent = /iPhone|iPad|iPod/i.test(ua)
      ? 'على الآيفون: اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية».'
      : 'لو الزر ليس شغال: من قايمة المتصفح اختر «إضافة إلى الشاشة» أو «تثبيت التطبيق».';
  }
  const bOff=view.querySelector('#bOffline'), offBar=view.querySelector('#offBar'), offNote=view.querySelector('#offNote');
  let offDone=false; try{ offDone=localStorage.getItem('iqra_offline_v1')==='1'; }catch(e){}
  if(offDone){ offBar.style.width='100%'; offNote.textContent='الأصوات والصور متنزّلة، المنصة تشتغل من غير نت ✓'; bOff.textContent='🔄 حدّث التحميل'; }
  bOff.addEventListener('click',function(){
    if(!('serviceWorker' in navigator) || !navigator.serviceWorker.controller){
      offNote.textContent='يجب فتح المنصة من المتصفح في أول مرة (لا من ملف) لكي يعمل التحميل.';
      say('افتح المنصة من المتصفح الأول'); return;
    }
    bOff.disabled=true; offNote.textContent='بدأنا التحميل… سيب الصفحة مفتوحة';
    navigator.serviceWorker.controller.postMessage({type:'precache'});
  });
  navigator.serviceWorker && navigator.serviceWorker.addEventListener('message',function(ev){
    const m=ev.data||{};
    if(m.type==='precache-progress'){
      const pc=Math.round(m.done/Math.max(1,m.total)*100);
      offBar.style.width=pc+'%'; offNote.textContent='بننزّل… '+num(pc)+'٪ ('+num(m.done)+' من '+num(m.total)+')';
    } else if(m.type==='precache-done'){
      offBar.style.width='100%';
      try{ localStorage.setItem('iqra_offline_v1','1'); }catch(e){}
      offNote.textContent='خلص التحميل ('+num(m.total)+' ملف'+(m.failed?(' — '+num(m.failed)+' فشل'):'')+'). المنصة تشتغل من غير نت ✓';
      bOff.disabled=false; bOff.textContent='🔄 حدّث التحميل'; setTimeout(function(){ say('خلص التحميل، المنصة تشتغل من غير نت'); }, 1150);
    }
  });
  say(UI.ins_about);
};
/* ===== الوضع الليلي ===== */
const THEME_KEY='iqra_theme_v1';
function applyTheme(t){
  const dark=(t==='dark');
  document.documentElement.classList.toggle('dark',dark);
  const m=document.querySelector('meta[name=theme-color]'); if(m) m.setAttribute('content',dark?'#14181F':'#FAF7F0');
}
function getTheme(){ try{ return localStorage.getItem(THEME_KEY)||'light'; }catch(e){ return 'light'; } }
applyTheme(getTheme());
function paintMute(){
  const bt=$('#btnSay');
  if(bt){ bt.classList.toggle('is-muted', MUTED); bt.setAttribute('aria-label', MUTED?'الصوت مقفول — اضغط للتشغيل':'الصوت شغال — اضغط للكتم'); }
}
paintMute();
(function(){ const b=$('#btnSay'); if(!b) return;
  b.addEventListener('click',()=>{
    MUTED=!MUTED;
    try{ localStorage.setItem('iqra_muted_v1',MUTED?'1':'0'); }catch(e){}
    if(MUTED){ CHAIN=null; stopVoice(); }
    paintMute();
    if(!MUTED){ chime('ok'); }
  });
})();
(function(){ const b=$('#bSet'); if(!b) return;
  b.addEventListener('click',()=>{ go('#/settings'); });
})();
/* ===== الإعدادات ===== */
const FS_KEY='iqra_fs_v1', RATE_KEY='iqra_rate_v1';
let FS=1, RATE=1;
try{ FS=+(localStorage.getItem(FS_KEY)||1)||1; }catch(e){}
try{ RATE=+(localStorage.getItem(RATE_KEY)||1)||1; }catch(e){}
function applyFS(v){
  FS=v;
  document.documentElement.classList.remove('fs1','fs2','fs3');
  document.documentElement.classList.add('fs'+v);
  try{ localStorage.setItem(FS_KEY,String(v)); }catch(e){}
}
function applyRate(v){
  RATE=v;
  try{ localStorage.setItem(RATE_KEY,String(v)); }catch(e){}
}
applyFS(FS); applyRate(RATE);
routes.settings=function(){
  setIns('الإعدادات');
  const dark=document.documentElement.classList.contains('dark');
  const seg=function(id,opts,cur){
    return '<div class="seg" id="'+id+'">'+opts.map(function(o){
      return '<button class="seg-b'+(o.v===cur?' on':'')+'" data-v="'+o.v+'">'+o.t+'</button>';
    }).join('')+'</div>';
  };
  view.innerHTML='';
  view.appendChild(el('<div><h2 class="title">⚙️ الإعدادات</h2>'+
    '<div class="card"><h3>الوضع</h3>'+seg('sTheme',[{v:'light',t:'☀ نهاري'},{v:'dark',t:'☾ ليلي'}],dark?'dark':'light')+'</div>'+
    '<div class="card"><h3>حجم الخط</h3>'+seg('sFS',[{v:1,t:'صغير'},{v:2,t:'وسط'},{v:3,t:'كبير'}],FS)+
      '<p class="muted" style="margin:8px 0 0">الكبير أوضح لكبار السن.</p></div>'+
    '<div class="card"><h3>الصوت</h3>'+seg('sSnd',[{v:'on',t:'🔊 مفتوح'},{v:'off',t:'🔇 مقفول'}],MUTED?'off':'on')+'</div>'+
    '<div class="card"><h3>سرعة الصوت</h3>'+seg('sRate',[{v:0.8,t:'بطيء'},{v:1,t:'عادي'},{v:1.2,t:'سريع'}],RATE)+'</div>'+
    '<div class="card"><h3>التقدم</h3><p class="muted">بيتصفّر كل شيء: الأيام، الإجابات، الأوسمة.</p>'+
      '<div class="row"><button class="btn" id="bReset">🔄 إعادة ضبط التقدم</button></div></div>'+
    '<div class="card"><h3>التنزيلات</h3><p class="muted" id="offState"></p>'+
      '<div class="row"><button class="btn" id="bClearCache">🧹 امسح الذاكرة المؤقتة والتنزيلات</button></div></div>'+
    '<div class="card"><h3>عن النسخة</h3><p class="muted" id="verLine"></p></div>'+
    '</div>'));
  // ---- wiring
  function pick(id, cb){
    const box=view.querySelector('#'+id);
    box.querySelectorAll('.seg-b').forEach(function(b){
      b.addEventListener('click',function(){
        box.querySelectorAll('.seg-b').forEach(function(x){ x.classList.remove('on'); });
        b.classList.add('on'); cb(b.getAttribute('data-v'));
      });
    });
  }
  pick('sTheme',function(v){ try{ localStorage.setItem(THEME_KEY,v); }catch(e){} applyTheme(v); chime('ok'); say(v==='dark'?'الوضع الليلي':'الوضع النهاري'); });
  pick('sFS',function(v){ applyFS(+v); chime('ok'); say('حجم الخط اتغير'); });
  pick('sSnd',function(v){ MUTED=(v==='off'); try{ localStorage.setItem('iqra_muted_v1',MUTED?'1':'0'); }catch(e){} if(MUTED){ CHAIN=null; stopVoice(); } paintMute(); if(!MUTED) chime('ok'); });
  pick('sRate',function(v){ applyRate(+v); chime('ok'); say('سرعة الصوت اتغيرت'); });
  view.querySelector('#bReset').addEventListener('click',function(){
    const b=this;
    if(b.getAttribute('data-armed')!=='1'){ b.setAttribute('data-armed','1'); b.textContent='متأكد؟ اضغط مرة أخرى'; return; }
    try{
      var keep={}; keep[THEME_KEY]=1; keep[FS_KEY]=1; keep[RATE_KEY]=1; keep['iqra_muted_v1']=1; keep['iqra_seen_splash']=1;
      Object.keys(localStorage).forEach(function(k){ if(k.indexOf('iqra_')===0 && !keep[k]) localStorage.removeItem(k); });
    }catch(e){}
    toast('التقدم اتصفّر'); location.reload();
  });
  view.querySelector('#bClearCache').addEventListener('click',function(){
    const b=this;
    if(b.getAttribute('data-armed')!=='1'){ b.setAttribute('data-armed','1'); b.textContent='متأكد؟ اضغط مرة أخرى'; return; }
    if(!('caches' in window)){ toast('المتصفح ليس بيدعم'); return; }
    caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ return caches.delete(k); })); }).then(function(){
      try{ localStorage.setItem('iqra_offline_v1','0'); }catch(e){}
      toast('اتمسح'); paintOfflineState();
    });
  });
  function paintOfflineState(){
    let done=false; try{ done=localStorage.getItem('iqra_offline_v1')==='1'; }catch(e){}
    view.querySelector('#offState').textContent = done ? 'الأصوات والصور متنزّلة على الجهاز ✓' : 'لم يزل ما نزّلتش شيء. التنزيل موجود في «عن المنصة».';
  }
  paintOfflineState();
  var appV='?', cssV='?';
  try{
    var as=document.querySelector('script[src*="app.js?v="]'); if(as) appV=as.getAttribute('src').split('v=')[1];
    var cs=document.querySelector('link[href*="styles.css?v="]'); if(cs) cssV=cs.getAttribute('href').split('v=')[1];
  }catch(e){}
  function verText(appV,cssV,cacheV){
    return 'اقرأ — نسخة التطبيق '+num(appV)+'، نسخة التصميم '+num(cssV)+'، نسخة الكاش '+num(cacheV)+'.';
  }
  view.querySelector('#verLine').textContent=verText(appV,cssV,'؟');
  (async function(){
    var cacheV='';
    try{
      var ks=await caches.keys();
      var nums=ks.filter(function(k){ return /^iqra-v\d+$/.test(k); }).map(function(k){ return +k.replace('iqra-v',''); });
      if(nums.length) cacheV=String(Math.max.apply(null,nums));
    }catch(e){}
    if(!cacheV){
      try{
        var txt=await (await fetch('sw.js',{cache:'no-store'})).text();
        var mm=txt.match(/CACHE='iqra-v(\d+)'/);
        if(mm) cacheV=mm[1];
      }catch(e){}
    }
    var el2=view.querySelector('#verLine');
    if(el2 && cacheV) el2.textContent=verText(appV,cssV,cacheV);
  })();
  say('الإعدادات');
};
/* ===== رجوع جوه المنصة ===== */
(function(){
  try{
    const h=location.hash;
    if(h&&h!=='#/'&&h!=='#/home'){
      history.replaceState(Object.assign({},history.state||{},{iqra:1}),'');
      history.pushState({iqra:1,pad:1},'',h);
    }
  }catch(e){}
  const b=$('#bBack');
  if(b) b.addEventListener('click',()=>{ if(history.length>1){ history.back(); } else { go('#/home'); } });
})();
/* ===== لينك بره يفتح جوه المنصة ===== */
function closeExt(){ const ov=$('#ovl'); if(ov){ ov.style.display='none'; const f=$('#ovlFrame'); if(f) f.src='about:blank'; } }
function openExt(url,title){
  let ov=$('#ovl');
  if(!ov){
    ov=el('<div id="ovl" class="ovl"><div class="ovl-bar"><button id="ovlClose" class="ico-btn" aria-label="اقفل"><span aria-hidden="true">✕</span></button><span id="ovlTitle" class="ovl-t"></span><a id="ovlOut" class="btn" target="_blank" rel="noopener">'+UI.open_inside+'</a></div><div class="ovl-body"><iframe id="ovlFrame" referrerpolicy="no-referrer" allow="fullscreen"></iframe></div></div>');
    document.body.appendChild(ov);
    $('#ovlClose').addEventListener('click',()=>{ history.back(); });
    window.addEventListener('popstate',()=>{ if($('#ovl')) closeExt(); });
  }
  $('#ovlTitle').textContent=title||'';
  $('#ovlOut').href=url;
  $('#ovlFrame').src=url;
  ov.style.display='flex';
  try{ history.pushState({iqra:1,ovl:1},''); }catch(e){}
}

/* ================= البحث ================= */
function normAr(x){
  return String(x||'')
    .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/[^\w\u0600-\u06FF ]+/g,' ')
    .replace(/\s+/g,' ').trim().toLowerCase();
}
var SEARCH_IDX=null, SEARCH_HITS=[];
function addS(o){ o.n=normAr(o.t+' '+(o.sub||'')); return o; }
function searchIndex(){
  if(SEARCH_IDX) return SEARCH_IDX;
  var out=[];
  [['الرئيسية','الصفحه الرئيسيه','#/home','🏠'],
   ['درس اليوم','خطة اليوم','#/today','▶️'],
   ['تقدّمي','الاحصائيات وارقامي','#/progress','📊'],
   ['الأوسمة','الاوسمه والانجازات','#/badges','🏅'],
   ['وسامي','الوسام النهائي','#/cert','🎖️'],
   ['الاختبار الشامل','اختبار نهائي كبير','#/finaltest','✅'],
   ['امتحانات تجريبية','نماذج امتحان مثل ورقة الهيئة','#/practice','📝'],
   ['امتحان الحكومة','هيئة تعليم الكبار والمستندات','#/exam','🏛️'],
   ['كتب','منهج وكتب القراءة','#/books','📚'],
   ['فيديوهات','دروس فيديو','#/videos','🎬'],
   ['عن المنصة','المنهج ولمين المنصة','#/about','ℹ️'],
   ['اللغة العربية','الحروف والحركات والمدود','#/ar','✍️'],
   ['الحساب','الارقام والجمع والطرح','#/math','🔢'],
   ['التشخيص','اختبار تحديد المستوى','#/diag','🧭'],
   ['الإعدادات','الوضع الليلي وحجم الخط وسرعة الصوت','#/settings','⚙️'],
   ['السبورة','اكتب أي حرف أو كلمة بإيدك','#/free','✍️']
  ].forEach(function(x){ out.push(addS({t:x[0],sub:x[1],h:x[2],em:x[3]})); });

  STAGES.forEach(function(st){ out.push(addS({t:st.label, sub:'مرحلة في اللغة العربية', h:'#/stage/'+st.id, img:st.ico})); });
  ['sunmoon','hamza','tamarbuta','dictation','fluency'].forEach(function(k){
    var b=D[k]; if(!b) return;
    out.push(addS({t:b.label||k, sub:'تدريب زيادة', h:'#/stage/'+k, img:'ico-'+k+'.svg'}));
  });
  mathLive().forEach(function(m){ out.push(addS({t:m.label, sub:'مرحلة في الحساب', h:'#/math/'+m.id, em:'🔢'})); });
  D.letters.forEach(function(L,i){
    out.push(addS({t:'حرف '+L.name, sub:'صوته في كلمة: '+L.word, h:'#/letter/'+i, ch:L.g}));
  });
  D.words.forEach(function(w){ out.push(addS({t:w.w, sub:'كلمة', h:'#/words', ch:w.w.charAt(0)})); });
  (D.dictation.items||[]).forEach(function(it){ out.push(addS({t:it.word, sub:'كلمة في الإملاء', h:'#/stage/dictation', ch:it.word.charAt(0)})); });
  D.papers.forEach(function(pp){ out.push(addS({t:pp.title, sub:'نموذج امتحان', h:'#/paper/'+pp.id, em:'📝'})); });
  BOOKS.forEach(function(b){ out.push(addS({t:b.t, sub:'كتاب — '+b.a, ext:b.open, extTitle:b.title, em:'📚'})); });
  VIDEOS.forEach(function(v){ out.push(addS({t:v[1], sub:'فيديو — '+v[2], vid:v[0], em:'🎬'})); });
  BADGE_STAGES.forEach(function(bs){ out.push(addS({t:bs.label, sub:'وسام', h:'#/badges', em:'🏅'})); });
  out.push(addS({t:UI.math, sub:'وسام', h:'#/badges', em:'🏅'}));
  out.push(addS({t:'وسام محو الأمية', sub:'وسام', h:'#/badges', em:'🏅'}));
  SEARCH_IDX=out;
  return out;
}
function searchRow(e,i){
  var ic = e.img ? '<img src="icons/'+e.img+'" alt="">' : (e.ch ? '<span>'+e.ch+'</span>' : (e.em||'•'));
  return '<button class="sr" data-i="'+i+'"><span class="sr-ico">'+ic+'</span>'+
         '<span class="sr-tx"><span class="sr-t">'+e.t+'</span><span class="sr-s">'+(e.sub||'')+'</span></span></button>';
}
function runSearch(q){
  var res=$('#sRes'); if(!res) return;
  var nq=normAr(q);
  if(!nq){ res.innerHTML='<div class="sr-none">اكتب كلمة، أو اضغط الميكروفون وتحدّث</div>'; SEARCH_HITS=[]; return; }
  var all=searchIndex(), hits=[];
  for(var i=0;i<all.length;i++){ if(all[i].n.indexOf(nq)>=0) hits.push(all[i]); }
  hits.sort(function(a,b){
    var ai=a.n.indexOf(nq), bi=b.n.indexOf(nq);
    if(ai!==bi) return ai-bi;
    return a.t.length-b.t.length;
  });
  hits=hits.slice(0,24);
  SEARCH_HITS=hits;
  if(!hits.length){ res.innerHTML='<div class="sr-none">لا يوجد شيء بالاسم هذا</div>'; return; }
  res.innerHTML=hits.map(searchRow).join('');
  res.querySelectorAll('.sr').forEach(function(b){
    b.addEventListener('click',function(){ openHit(SEARCH_HITS[+b.getAttribute('data-i')]); });
  });
}
function openHit(e){
  if(!e) return;
  if(e.vid){ openVideoBox(e.vid, e.t); return; }
  closeSearch();
  if(e.ext){ openExt(e.ext, e.extTitle||e.t); return; }
  if(e.h){ go(e.h); }
}
function openVideoBox(id,title){
  closeSearch();
  var w=el('<div class="sov"><div class="sov-box"><div class="sov-top">'+
    '<h3 style="flex:1;margin:0;font-size:20px">'+(title||'')+'</h3>'+
    '<button class="ico-btn" id="vx" aria-label="اقفل"><span aria-hidden="true">✕</span></button></div>'+
    '<div class="vid-wrap"><iframe src="https://www.youtube.com/embed/'+id+'?rel=0&playsinline=1&autoplay=1" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div></div></div>');
  document.body.appendChild(w);
  w.querySelector('#vx').addEventListener('click',function(){ w.remove(); });
  w.addEventListener('click',function(ev){ if(ev.target===w) w.remove(); });
}
var MIC=null;
function startMic(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  var mic=$('#sMic');
  if(!SR){ toast('الصوت غير متاح — اكتب بالكيبورد'); say('الصوت غير متاح'); return; }
  if(MIC){ try{ MIC.stop(); }catch(e){} MIC=null; mic.classList.remove('on'); return; }
  var r=new SR(); r.lang='ar-EG'; r.interimResults=false; r.maxAlternatives=1;
  MIC=r; mic.classList.add('on');
  r.onresult=function(ev){
    var t=(ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript)||'';
    if(t){ $('#sInput').value=t; runSearch(t); var c=$('#sClear'); if(c) c.hidden=false; }
  };
  r.onerror=function(){ toast('مسعتش — حاول مرة أخرى أو اكتب'); };
  r.onend=function(){ mic.classList.remove('on'); MIC=null; };
  try{ r.start(); }catch(e){ mic.classList.remove('on'); MIC=null; }
}
function openSearch(){
  var ov=$('#search'); if(!ov) return;
  ov.hidden=false;
  try{ history.pushState({search:1},'',location.hash); }catch(e){}
  var inp=$('#sInput');
  setTimeout(function(){ try{ inp.focus(); }catch(e){} },60);
  runSearch(inp.value||'');
  var c=$('#sClear'); if(c) c.hidden=!inp.value;
}
function closeSearch(){
  var ov=$('#search'); if(!ov) return;
  ov.hidden=true;
  if(MIC){ try{ MIC.stop(); }catch(e){} MIC=null; }
  var mic=$('#sMic'); if(mic) mic.classList.remove('on');
}
$('#bSearch').addEventListener('click',openSearch);
$('#sClose').addEventListener('click',closeSearch);
$('#sMic').addEventListener('click',startMic);
$('#sClear').addEventListener('click',function(){
  var i=$('#sInput'); i.value=''; i.focus(); runSearch(''); $('#sClear').hidden=true;
});
$('#sInput').addEventListener('input',function(){
  runSearch(this.value);
  $('#sClear').hidden = !this.value;
});
$('#sInput').addEventListener('keydown',function(e){
  if(e.key==='Enter'){ e.preventDefault(); if(SEARCH_HITS[0]) openHit(SEARCH_HITS[0]); }
  if(e.key==='Escape'){ closeSearch(); }
});
$('#search').addEventListener('click',function(e){ if(e.target===this) closeSearch(); });
window.addEventListener('hashchange',function(){ if(!$('#search').hidden) closeSearch(); });
window.addEventListener('popstate',function(){ var ov=$('#search'); if(ov && !ov.hidden) closeSearch(); });

document.addEventListener('click',function(e){
  const a=e.target && e.target.closest ? e.target.closest('[data-ext]') : null;
  if(!a) return;
  e.preventDefault();
  openExt(a.getAttribute('data-ext'),a.getAttribute('data-ext-title')||'');
});
/* شاشة البداية اتشالت: التطبيق بيفتح على الرئيسية على طول */
try{ var sp=document.getElementById('splash'); if(sp) sp.remove(); }catch(e){}
render();
setTimeout(function(){ try{ grantBadges(); }catch(e){} }, 400);
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').then(function(reg){
    function inProgress(){
      return /^#\/(finaltest|test|diag|stage|today|imla|letter|words|passages|passage|math)/.test(location.hash||'');
    }
    function bar(worker){
      var b=document.getElementById('swUpd');
      if(!b){ return; }
      b.style.display='block';
      b.textContent = inProgress() ? 'فيه نسخة جديدة — اضغط للتحديث بعد ما تخلص' : 'فيه نسخة جديدة — اضغط للتحديث';
      b.onclick=function(){ try{ worker.postMessage({type:'SKIP_WAITING'}); }catch(e){} b.textContent='جاري التحديث…'; };
    }
    if(reg.waiting) bar(reg.waiting);
    reg.addEventListener('updatefound',function(){
      var w=reg.installing;
      if(!w) return;
      w.addEventListener('statechange',function(){ if(w.state==='installed' && navigator.serviceWorker.controller) bar(w); });
    });
    var reloaded=false;
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      if(reloaded) return;
      if(inProgress()){ var b=document.getElementById('swUpd'); if(b){ b.style.display='block'; b.textContent='فيه نسخة جديدة — اضغط للتحديث بعد ما تخلص'; } return; }
      reloaded=true; location.reload();
    });
    setInterval(function(){ try{ reg.update(); }catch(e){} }, 60000);
  }).catch(function(){});
}
})();
