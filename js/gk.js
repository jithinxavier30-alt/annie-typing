'use strict';
/* ================= GK: content merge, packs, spaced repetition, quizzes, stories, mock tests, photos ================= */
const PACKKEY='annieTyping_packs',PHOTOKEY='annieTyping_photos';
let GKX=null,QMAP={};
function loadPacks(){try{return JSON.parse(localStorage.getItem(PACKKEY))||{}}catch(e){return{}}}
function savePacks(p){try{localStorage.setItem(PACKKEY,JSON.stringify(p))}catch(e){toast('Storage is full; some packs could not be saved.')}}
function buildGK(){const base=window.GK;GKX={topics:Object.assign({},base.topics),series:JSON.parse(JSON.stringify(base.series)),questions:base.questions.slice(),lines:base.lines.slice(),words:base.words.slice(),papers:[],extra:[]};
  const packs=Object.values(loadPacks()).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  for(const pk of packs){Object.assign(GKX.topics,pk.topics||{});
    const have=new Set(GKX.questions.map(q=>q.id).concat(GKX.extra.map(q=>q.id)));(pk.questions||[]).forEach(q=>{if(q&&q.id&&!have.has(q.id)&&Array.isArray(q.o)&&q.o.length===4){q.pack=pk.id;(q.paperOnly?GKX.extra:GKX.questions).push(q);have.add(q.id)}});
    (pk.lines||[]).forEach(l=>{if(!GKX.lines.includes(l))GKX.lines.push(l)});(pk.words||[]).forEach(w=>{if(/^[a-z]+$/.test(w)&&!GKX.words.includes(w))GKX.words.push(w)});
    (pk.series||[]).forEach(s=>{let ex=GKX.series.find(x=>x.id===s.id);if(!ex){ex=Object.assign({},s,{chapters:[]});GKX.series.push(ex)}
      (s.chapters||[]).forEach(c=>{if(!ex.chapters.some(x=>x.id===c.id))ex.chapters.push(c)})});
    if(pk.paper&&Array.isArray(pk.paper.order))GKX.papers.push(Object.assign({id:pk.id},pk.paper));
    if(pk.repeats)for(const[id,n] of Object.entries(pk.repeats)){const q=GKX.questions.find(x=>x.id===id)||GKX.extra.find(x=>x.id===id);if(q)q.rep=Math.max(q.rep||0,n)}}
  GKX.series.forEach(s=>s.chapters.sort((a,b)=>(a.level||1)-(b.level||1)));
  QMAP={};GKX.questions.concat(GKX.extra).forEach(q=>QMAP[q.id]=q);GKX.papers.sort((a,b)=>String(b.year).localeCompare(String(a.year)))}
/* ---------- exam sections (High Court: English 50, GK 40, Maths & Reasoning 10) ---------- */
const SEC={en:{name:'English',icon:'🔤',w:50,quota:9},gk:{name:'General Knowledge',icon:'🌏',w:40,quota:8},ma:{name:'Maths & Reasoning',icon:'➗',w:10,quota:3}};
const hcMode=()=>(D&&D.prefs&&D.prefs.exam)!=='psc';
function secOf(q){return q.sec||((GKX.topics[q.t]||{}).sec)||'gk'}
function topicSec(t){return (GKX.topics[t]||{}).sec||'gk'}
function secQs(sec){return GKX.questions.filter(q=>secOf(q)===sec)}
function poolQs(){return hcMode()?GKX.questions:GKX.questions.filter(q=>secOf(q)==='gk')}
function secReady(sec){const qs=secQs(sec);if(!qs.length)return null;const score=sum(qs.map(q=>Math.min((D.srs[q.id]||{}).b||0,4)/4));
  return{pct:Math.round(score/qs.length*100),total:qs.length,learned:qs.filter(q=>((D.srs[q.id]||{}).b||0)>=3).length}}
function readyBarsHTML(){return`<div class="secbars">${Object.entries(SEC).map(([k,S])=>{const r=secReady(k)||{pct:0,total:0};
  return`<div class="secbar"><span>${S.icon} ${S.name} <small class="muted">(${S.w} marks)</small></span><div class="bar line40"><i style="width:${r.pct}%"></i><em title="40% line"></em></div><small>${r.pct}%${r.total?'':' · questions coming'}</small></div>`}).join('')}
  <p class="muted" style="font-size:12px;margin:4px 0 0">The orange line is 40%, the mark needed to reach the next stage.</p></div>`}
buildGK();
const packBase=()=>location.protocol.startsWith('http')?'':SITE;
async function checkPacks(manual){
  try{const r=await fetch(packBase()+'packs/index.json?'+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const idx=await r.json();const have=loadPacks();let added=[];
    for(const p of idx.packs||[]){if(have[p.id])continue;try{const pr=await fetch(packBase()+'packs/'+p.file+'?'+Date.now(),{cache:'no-store'});if(!pr.ok)continue;const pk=await pr.json();pk.id=pk.id||p.id;pk.title=pk.title||p.title;pk.date=pk.date||p.date;have[pk.id]=pk;added.push(pk)}catch(e){}}
    if(added.length){savePacks(have);buildGK();{const d=D.daily[todayKey()];if(d&&!Object.keys(d.ans).length){delete D.daily[todayKey()];save(true)}}if(added.length>2)toast(`📦 ${added.length} new question packs added!`,5000);else added.forEach((pk,i)=>setTimeout(()=>toast('📦 New: '+pk.title,5000),i*1500));if(CUR.screen==='home'||CUR.screen==='gk')render()}
    else if(manual)toast('You already have all the latest content ✔')}
  catch(e){if(manual)toast('Could not check for new content. Are you online?')}}
function loadPackFile(){const inp=$('#fileIn');inp.value='';inp.onchange=()=>{const f=inp.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const pk=JSON.parse(r.result);if(!pk.id||!(pk.questions||pk.series||pk.lines))throw 0;const have=loadPacks();have[pk.id]=pk;savePacks(have);buildGK();toast('📦 Pack loaded: '+(pk.title||pk.id));render()}catch(e){toast('This is not a content pack file.')}};r.readAsText(f)};inp.click()}

/* ---------- spaced repetition ---------- */
const BOX_DAYS=[0,1,3,7,14,30];
function srsAnswer(id,ok){const tk=todayKey();const s=D.srs[id]||{b:0,r:0,w:0};
  if(ok){s.b=Math.min((s.b||0)+1,5);s.r=(s.r||0)+1}else{s.b=1;s.w=(s.w||0)+1}
  s.due=addDays(tk,ok?BOX_DAYS[s.b]:1);s.last=Date.now();D.srs[id]=s}
function dueIds(sec){const tk=todayKey();return Object.entries(D.srs).filter(([id,s])=>QMAP[id]&&!QMAP[id].paperOnly&&s.due&&s.due<=tk&&s.b<5&&(sec?secOf(QMAP[id])===sec:hcMode()||secOf(QMAP[id])==='gk')).sort((a,b)=>a[1].b-b[1].b).map(([id])=>id)}
const dueCount=()=>dueIds().length;
function topicReady(t){const qs=GKX.questions.filter(q=>q.t===t);if(!qs.length)return null;const score=sum(qs.map(q=>Math.min((D.srs[q.id]||{}).b||0,4)/4));
  const learned=qs.filter(q=>((D.srs[q.id]||{}).b||0)>=3).length;return{pct:Math.round(score/qs.length*100),learned,total:qs.length}}
function weakestTopic(){let best=null;for(const t of Object.keys(GKX.topics)){const r=topicReady(t);if(!r)continue;if(!best||r.pct<best.pct)best={t,pct:r.pct}}return best?best.t:'kerala'}
function overallReady(){if(hcMode()){let t=0,w=0;for(const[k,S] of Object.entries(SEC)){const r=secReady(k);if(r){t+=r.pct*S.w;w+=S.w}}return w?Math.round(t/w):0}const all=poolQs();if(!all.length)return 0;return Math.round(sum(all.map(q=>Math.min((D.srs[q.id]||{}).b||0,4)/4))/all.length*100)}
function pickNew(n,topic,sec){const unseen=GKX.questions.filter(q=>!D.srs[q.id]&&(!topic||q.t===topic)&&(sec?secOf(q)===sec:hcMode()||secOf(q)==='gk'));
  const weak=Object.keys(GKX.topics).map(t=>({t,p:(topicReady(t)||{pct:100}).pct})).sort((a,b)=>a.p-b.p).map(x=>x.t);
  unseen.sort((a,b)=>((b.rep||0)-(a.rep||0))||(weak.indexOf(a.t)-weak.indexOf(b.t))||(Math.random()-.5));return unseen.slice(0,n).map(q=>q.id)}
/* High Court mode: rounds of 20 (9 English, 8 GK, 3 Maths). Round 1 is the daily minimum; up to 6 rounds a day. */
const MAX_ROUNDS=6,ROUND=20;
function addRound(d){const used=new Set(d.ids);const got=[];let spare=0;
  for(const[k,S] of Object.entries(SEC)){let need=S.quota+(k==='en'?spare:0);if(k==='en')spare=0;const pick=[];
    dueIds(k).filter(id=>!used.has(id)).slice(0,Math.ceil(need*.4)).forEach(id=>pick.push(id));
    pickNew(need-pick.length,null,k).filter(id=>!used.has(id)&&!pick.includes(id)).forEach(id=>pick.push(id));
    if(pick.length<need){const seen=Object.keys(D.srs).filter(id=>QMAP[id]&&secOf(QMAP[id])===k&&!used.has(id)&&!pick.includes(id)).sort((a,b)=>(D.srs[a].b-D.srs[b].b)||(D.srs[a].last-D.srs[b].last));seen.slice(0,need-pick.length).forEach(id=>pick.push(id))}
    if(pick.length<need)spare+=need-pick.length;pick.forEach(id=>{used.add(id);got.push(id)})}
  if(spare){const extra=pickNew(spare*2,null,'gk').concat(pickNew(spare*2,null,'en')).filter(id=>!used.has(id)).slice(0,spare);extra.forEach(id=>{used.add(id);got.push(id)})}
  if(!got.length)return false;d.ids=d.ids.concat(shuffle(got));d.rounds=(d.rounds||0)+1;save(true);return true}
function roundInfo(d){d=d||dailySet();const n=Object.keys(d.ans).length;const r=d.rounds||1;const per=Math.ceil(d.ids.length/r)||ROUND;
  const cur=Math.min(r,Math.floor(n/per)+1);const inRound=n-(cur-1)*per;return{rounds:r,done:n,cur,inRound:Math.min(inRound,per),per,full:n>=d.ids.length,first:n>=Math.min(ROUND,d.ids.length)}}
function dailySet(){const tk=todayKey();const ex=D.daily[tk];
  if(hcMode()){if(ex&&ex.hc)return ex;const d=ex?Object.assign(ex,{hc:true,rounds:1}):{hc:true,ids:[],ans:{},rounds:0};
    if(ex){const have=new Set(d.ids);const need=ROUND-d.ids.length;if(need>0){d.rounds=0;const tmp={ids:d.ids.slice(),ans:{},rounds:0};addRound(tmp);tmp.ids.filter(id=>!have.has(id)).slice(0,need).forEach(id=>d.ids.push(id));d.rounds=1}}
    else addRound(d);
    D.daily[tk]=d;const keys=Object.keys(D.daily).sort();while(keys.length>14)delete D.daily[keys.shift()];save(true);return d}
  if(ex)return ex;let ids=dueIds().slice(0,5);ids=ids.concat(pickNew(10-ids.length).filter(i=>!ids.includes(i)));
  if(ids.length<10){const seen=Object.keys(D.srs).filter(id=>QMAP[id]&&!ids.includes(id)).sort((a,b)=>(D.srs[a].b-D.srs[b].b));ids=ids.concat(seen.slice(0,10-ids.length))}
  D.daily[tk]={ids:shuffle(ids),ans:{}};const keys=Object.keys(D.daily).sort();while(keys.length>14)delete D.daily[keys.shift()];save(true);return D.daily[tk]}

/* ---------- quiz engine ---------- */
let QZ=null;
function runQuiz(o){QZ=Object.assign({i:0,ans:{},start:Date.now(),shown:false},o);if(!QZ.ids.length){toast('No questions here yet. New ones arrive automatically!');return}go('quiz')}
function startDaily(){const d=dailySet();let left=d.ids.filter(id=>d.ans[id]===undefined);
  if(hcMode()){if(!left.length){if((d.rounds||1)>=MAX_ROUNDS){toast('All 6 rounds done today! 🏆 Amazing. Come back tomorrow.');go('gk');return}
      if(!addRound(d)){toast('No more questions right now. New ones arrive every day!');return}left=d.ids.filter(id=>d.ans[id]===undefined)}
    const ri=roundInfo(d);runQuiz({title:`🎯 Round ${ri.cur}${ri.cur>1?' (bonus)':''}`,ids:left.slice(0,ri.per-ri.inRound||ROUND),mode:'daily'});return}
  if(!left.length){toast('Daily 10 done for today ✅ Come back tomorrow, or try a topic quiz!');go('gk');return}
  runQuiz({title:'🔟 Daily 10',ids:left,mode:'daily'})}
function nextRound(){closeModal(true);const d=dailySet();if((d.rounds||1)>=MAX_ROUNDS){toast('That was round 6, the last one for today. 🏆');return}if(d.ids.every(id=>d.ans[id]!==undefined)&&!addRound(d)){toast('No more questions right now. New ones arrive every day!');return}startDaily()}
const dailyLabel=()=>hcMode()?'🎯 Daily round':'🔟 Daily 10';
function startReview(){const ids=dueIds().slice(0,15);if(!ids.length){toast('Nothing to review right now. 🎉');return}runQuiz({title:'🔁 Review',ids,mode:'review'})}
function startTopicQuiz(t){const qs=GKX.questions.filter(q=>q.t===t);if(!qs.length){toast('Questions for this topic arrive soon.');return}const due=qs.filter(q=>(D.srs[q.id]||{}).due<=todayKey()).map(q=>q.id);
  const ids=due.concat(shuffle(qs.map(q=>q.id).filter(id=>!due.includes(id)))).slice(0,10);runQuiz({title:`${GKX.topics[t].icon} ${GKX.topics[t].name}`,ids,mode:'topic'})}
function photoHTML(title,cls){return title?`<div class="photo ${cls||''}" data-wiki="${esc(title)}"></div>`:''}
SCR.quiz=()=>{const q=QMAP[QZ.ids[QZ.i]];const n=QZ.ids.length;const a=QZ.ans[q.id];const shown=a!==undefined;const T=GKX.topics[q.t]||{icon:'❓',name:q.t};
  return`<div class="quizwrap"><div class="qtop"><b>${esc(QZ.title)}</b><span class="chip">${QZ.i+1} / ${n}</span></div>
  <div class="prog"><div style="width:${(QZ.i+(shown?1:0))/n*100}%"></div></div>
  <div class="card qcard"><div class="qmeta">${hcMode()?SEC[secOf(q)].icon+' ':''}${T.icon} ${esc(T.name)}${q.src?` <span class="srctag">${esc(q.src)}</span>`:''}${q.rep?` · <span class="rep">🔁 asked ${q.rep}× in exams</span>`:''}</div>
   ${photoHTML(q.img)}<h2 class="qtext">${esc(q.q)}</h2>
   <div class="opts">${q.o.map((o,i)=>{let cls='';if(shown){if(i===q.a)cls='right';else if(i===a)cls='wrong';else cls='dim'}
     return`<button class="opt ${cls}" ${shown?'disabled':''} onclick="quizAnswer(${i})"><span class="ol">${shown?(i===q.a?'✅':'❌'):'ABCD'[i]}</span><span><span class="otxt">${esc(o)}</span>${shown?`<small class="oex">${esc((q.ex||[])[i]||'')}</small>`:''}</span></button>`}).join('')}</div>
   ${shown?`<div class="explain"><b>${a===q.a?'🎉 Correct!':'💡 The answer is '+'ABCD'[q.a]+'.'}</b> <span class="muted">Each option above teaches you a fact.</span>
     ${q.tip?`<div class="trick">🧠 ${esc(q.tip)}</div>`:''}</div>`:''}
  </div>${shown?`<div class="qnext"><button class="primary big" onclick="quizNext()">${QZ.i+1<n?'Next ➜':'Finish 🎉'}</button></div>`:''}${isPhone()?'':'<p class="muted" style="text-align:center">Tip: press 1-4 to answer, Enter for next.</p>'}</div>`};
SCR.quizAfter=()=>loadPhotos();
function quizAnswer(i){const q=QMAP[QZ.ids[QZ.i]];if(QZ.ans[q.id]!==undefined)return;QZ.ans[q.id]=i;const ok=i===q.a;srsAnswer(q.id,ok);
  if(QZ.mode==='daily'){const d=dailySet();d.ans[q.id]=ok?1:0}ok?SND.ok():SND.err();save(true);render();
  const ex=$('.explain');if(ex)ex.scrollIntoView({behavior:'smooth',block:'nearest'})}
function quizNext(){if(QZ.i+1<QZ.ids.length){QZ.i++;render();window.scrollTo(0,0);return}finishQuiz()}
function quizKey(e){if(MODAL)return;const q=QMAP[QZ.ids[QZ.i]];if(QZ.ans[q.id]===undefined){const m={'1':0,'2':1,'3':2,'4':3,a:0,b:1,c:2,d:3}[e.key.toLowerCase()];if(m!==undefined){e.preventDefault();quizAnswer(m)}}
  else if(e.key==='Enter'){e.preventDefault();quizNext()}}
function finishQuiz(){const ids=QZ.ids;const right=ids.filter(id=>QZ.ans[id]===QMAP[id].a).length;const secs=Math.round((Date.now()-QZ.start)/1000);
  const topics={};ids.forEach(id=>{const t=QMAP[id].t;topics[t]=topics[t]||[0,0];topics[t][QZ.ans[id]===QMAP[id].a?0:1]++});
  let bonus=0,rinfo=null;if(QZ.mode==='daily'&&hcMode()){rinfo=roundInfo();if(rinfo.cur>1)bonus=15}
  recordSession({type:'quiz',sub:QZ.mode,n:ids.length,right,secs:Math.min(secs,ids.length*120),xp:right*3+(right===ids.length?10:0)+bonus,spd:false,topics});
  const pct=Math.round(right/ids.length*100);const wrong=ids.filter(id=>QZ.ans[id]!==QMAP[id].a);
  if(pct>=80){SND.win();confetti()}
  if(QZ.mode==='chapter')chapterQuizDone(QZ.chapter,right,ids.length);
  showModal(`<div class="result">${avatarSVG(D.profile.avatar,pct>=60?'happy':'normal',90)}<h2>${pct>=80?'Brilliant! 🌟':pct>=60?'Good work! 👏':'Every mistake is a lesson learned 💪'}</h2>
   <div class="resgrid" style="grid-template-columns:1fr 1fr"><div><b>${right}/${ids.length}</b>correct</div><div><b>+${right*3+(right===ids.length?10:0)+bonus}</b>XP${bonus?' (bonus!)':''}</div></div>
   ${rinfo?`<p>${rinfo.rounds<=1?'✅ Today\'s round is done! Your daily minimum is met.':`🏅 ${rinfo.rounds} rounds today!`}</p>`:''}
   ${wrong.length?`<p class="muted">The ${wrong.length} you missed will come back for review, so they stick for the exam.</p>`:'<p>Perfect score! 💯</p>'}
   <div class="mbtns">${rinfo&&rinfo.rounds<MAX_ROUNDS?`<button class="green" onclick="nextRound()">▶ Bonus round ${rinfo.rounds+1} (+15 XP)</button>`:''}${QZ.mode==='chapter'?`<button class="primary" onclick="showCard('${QZ.chapter}')">🗂️ See your fact card</button>`:`<button class="primary" onclick="go('gk')">More GK ➜</button>`}<button onclick="go('home')">🏠 Home</button></div></div>`)}

/* ---------- stories ---------- */
function findChapter(id){for(const s of GKX.series)for(const c of s.chapters)if(c.id===id)return Object.assign({series:s},c);return null}
function chapterOpen(s,c){const idx=s.chapters.indexOf(c);if(idx<=0)return true;const prev=s.chapters[idx-1];return!!(D.stories[prev.id]&&D.stories[prev.id].done)}
function nextChapter(){for(const lv of [1,2,3])for(const s of GKX.series)for(const c of s.chapters)if((c.level||1)===lv&&chapterOpen(s,c)&&!(D.stories[c.id]&&D.stories[c.id].done))return c;return null}
function openChapter(id){go('chapter',{id})}
SCR.chapter=a=>{const c=findChapter(a.id);if(!c)return'<p>Chapter not found.</p>';const st=D.stories[c.id]||{};const ph=isPhone();
  return`<div class="story">${ph?'':`<p><button onclick="go('gk',{tab:'stories'})">◀ Stories</button></p>`}
  <div class="card"><div class="qmeta">${c.series.icon} ${esc(c.series.title)} · Level ${c.level||1}</div><h1>${esc(c.title)}</h1>${photoHTML(c.photo,'wide')}
  ${ph?`<p class="spage">${esc(c.pages[a.p||0])}</p><div class="pager">${c.pages.map((_,i)=>`<i class="${i===(a.p||0)?'on':''}"></i>`).join('')}</div>
     ${(a.p||0)<c.pages.length-1?`<div class="mbtns"><button ${(a.p||0)===0?'disabled':''} onclick="go('chapter',{id:'${c.id}',p:${(a.p||0)-1}})">◀</button><button class="primary big" onclick="go('chapter',{id:'${c.id}',p:${(a.p||0)+1}})">Next page ➜</button></div>`:''}`
   :c.pages.map((p,i)=>`<p class="spage">${esc(p)}</p>`).join('')}
  <div class="mbtns">${ph?'':`<button class="primary big" onclick="startStoryPage('${c.id}',${Math.min(st.pages||0,c.pages.length-1)})">⌨️ ${st.pages?'Continue typing':'Type this chapter'} (${Math.min(st.pages||0,c.pages.length)}/${c.pages.length} pages)</button>`}
   ${!ph||(a.p||0)>=c.pages.length-1?`<button class="${ph?'primary big':'green big'}" onclick="startChapterQuiz('${c.id}')">🧠 Chapter quiz</button>`:''}</div>
  ${st.done?`<p style="text-align:center">✅ Done · best quiz ${st.quiz||0}/${c.qs.length} · <a href="#" onclick="showCard('${c.id}');return false">see fact card</a></p>`:''}</div></div>`};
SCR.chapterAfter=()=>loadPhotos();
function startStoryPage(id,p){const c=findChapter(id);const text=typeable(c.pages[p],numbersOK());
  go('type',{kind:'story',chapter:id,page:p,title:`📖 ${c.title} · page ${p+1} of ${c.pages.length}`,tip:'Read as you type. The quiz at the end uses these facts!',text,hideKb:currentLetterSet().length>=26,regen:()=>text})}
function storyPageDone(id,p){const st=D.stories[id]||{};st.pages=Math.max(st.pages||0,p+1);D.stories[id]=st}
function startChapterQuiz(id){const c=findChapter(id);const st=D.stories[id]||{};st.read=true;D.stories[id]=st;save(true);runQuiz({title:`🧠 ${c.title}`,ids:c.qs.filter(q=>QMAP[q]),mode:'chapter',chapter:id})}
function chapterQuizDone(id,right,n){const st=D.stories[id]||{};st.quiz=Math.max(st.quiz||0,right);st.done=true;D.stories[id]=st;if(!D.cards[id])D.cards[id]=nowMs();save();checkAwards()}
function cardHTML(c,owned){return`<div class="fcard${owned?'':' locked'}"><div class="fchead">${c.series.icon} ${esc(c.card?c.card.title:c.title)}</div>
  ${owned?`<ul>${(c.card?c.card.facts:[]).map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:`<p class="muted">🔒 Finish "${esc(c.title)}" to collect</p>`}</div>`}
function showCard(id){const c=findChapter(id);closeModal(true);showModal(`<div class="result"><h2>🗂️ New fact card!</h2>${cardHTML(c,true)}<div class="mbtns"><button class="primary" onclick="closeModal();go('gk',{tab:'cards'})">My album</button><button onclick="closeModal();go('gk',{tab:'stories'})">More stories</button></div></div>`)}

/* ---------- mock tests ----------
   High Court mode: 100 questions (50 English, 40 GK, 10 Maths), 75 minutes, +1 / −¼ / 0. Shortlist line 40%.
   Kerala PSC mode: +1 / −⅓ / 0. Past papers run in their original order. */
let MK=null;
function pickFor(pool,n){const ids=shuffle(pool.slice()).sort((a,b)=>(b.rep||0)-(a.rep||0)).slice(0,Math.ceil(n*.3)).map(q=>q.id);
  shuffle(pool.map(q=>q.id).filter(id=>!ids.includes(id))).slice(0,n-ids.length).forEach(id=>ids.push(id));return ids}
function mockPlan(){if(!hcMode()){const all=poolQs();if(all.length<25)return null;const n=all.length>=150?100:25;return{n,mins:n===100?75:19,neg:1/3,parts:{gk:n}}}
  const c={en:secQs('en').length,gk:secQs('gk').length,ma:secQs('ma').length};
  if(c.en>=50&&c.gk>=40&&c.ma>=10)return{n:100,mins:75,neg:.25,parts:{gk:40,en:50,ma:10}};
  if(c.en>=20&&c.gk>=16&&c.ma>=4)return{n:40,mins:30,neg:.25,parts:{gk:16,en:20,ma:4}};return null}
function startMock(){const pl=mockPlan();if(!pl){toast('Mock tests unlock when there are enough questions. New ones arrive every day!');return}
  let ids=[];if(hcMode()){for(const[k,n] of Object.entries(pl.parts))ids=ids.concat(pickFor(secQs(k),n))}else ids=shuffle(pickFor(poolQs(),pl.n));
  const negT=pl.neg===.25?'−¼':'−⅓';
  showModal(`<div class="result"><div style="font-size:50px">📝</div><h2>${hcMode()?'High Court mock':'Mock test'}: ${pl.n} questions, ${pl.mins} minutes</h2>
   ${hcMode()?`<p>${pl.parts.gk} GK, then ${pl.parts.en} English, then ${pl.parts.ma} Maths & Reasoning, in the same order as the 2024 paper.</p>`:''}
   <p>Marking: <b>+1</b> for correct, <b>${negT}</b> for wrong, <b>0</b> if you skip.</p><p class="muted">Tip: if you are not sure at all, skipping is safer than guessing.</p>
   <div class="mbtns"><button class="primary big" onclick="closeModal(true);beginMock()">Start</button><button onclick="closeModal()">Later</button></div></div>`);
  MK={ids,ans:{},i:0,start:0,mins:pl.mins,neg:pl.neg,timer:null,done:false,title:hcMode()?'📝 High Court mock':'📝 Mock test',kind:'mock'}}
function startPaper(id){const p=GKX.papers.find(x=>x.id===id);if(!p)return;const ids=p.order.filter(q=>QMAP[q]);
  showModal(`<div class="result"><div style="font-size:50px">📜</div><h2>${esc(p.title)}</h2><p>${ids.length} questions · ${p.mins||75} minutes · <b>+1</b> correct, <b>${(p.neg||.25)===.25?'−¼':'−⅓'}</b> wrong, <b>0</b> skipped.</p>
   <p class="muted">These are the real questions from that exam. Answers and explanations appear at the end.</p>
   <div class="mbtns"><button class="primary big" onclick="closeModal(true);beginMock()">Start</button><button onclick="closeModal()">Later</button></div></div>`);
  MK={ids,ans:{},i:0,start:0,mins:p.mins||75,neg:p.neg||.25,timer:null,done:false,title:'📜 '+p.title,kind:'paper',paper:id}}
function beginMock(){MK.start=Date.now();go('mock')}
SCR.mock=()=>{if(MK.done)return mockResultHTML();const q=QMAP[MK.ids[MK.i]];const left=MK.mins*60-(Date.now()-MK.start)/1000;
  return`<div class="quizwrap"><div class="qtop"><b>${esc(MK.title||'📝 Mock test')}</b><span class="chip" id="mkT">⏱ ${fmtTime(left)}</span><span class="chip">${Object.keys(MK.ans).length} answered</span><button onclick="submitMock()">Submit</button></div>
  <div class="mknav">${MK.ids.map((id,i)=>`<button class="${i===MK.i?'cur':''} ${MK.ans[id]!==undefined?'done':''}" onclick="MK.i=${i};render()">${i+1}</button>`).join('')}</div>
  <div class="card qcard"><div class="qmeta">Question ${MK.i+1} of ${MK.ids.length}${hcMode()?' · '+SEC[secOf(q)].icon+' '+SEC[secOf(q)].name:''}</div><h2 class="qtext">${esc(q.q)}</h2>
   <div class="opts">${q.o.map((o,i)=>`<button class="opt ${MK.ans[q.id]===i?'sel':''}" onclick="mockPick(${i})"><span class="ol">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>
   <div class="mbtns"><button onclick="mockClear()">Clear answer</button><button ${MK.i===0?'disabled':''} onclick="MK.i--;render()">◀ Previous</button><button class="primary" onclick="${MK.i+1<MK.ids.length?'MK.i++;render()':'submitMock()'}">${MK.i+1<MK.ids.length?'Next ➜':'Submit'}</button></div></div></div>`};
SCR.mockAfter=()=>{clearInterval(MK.timer);if(MK.done)return;MK.timer=setInterval(()=>{const left=MK.mins*60-(Date.now()-MK.start)/1000;const t=$('#mkT');if(t)t.textContent='⏱ '+fmtTime(left);if(left<=0){clearInterval(MK.timer);submitMock(true)}},1000)};
function mockPick(i){MK.ans[MK.ids[MK.i]]=i;if(MK.i+1<MK.ids.length)MK.i++;render()}
function mockClear(){delete MK.ans[MK.ids[MK.i]];render()}
const r2=x=>Math.round(x*100)/100;
function submitMock(auto){const un=MK.ids.length-Object.keys(MK.ans).length;
  const go2=()=>{clearInterval(MK.timer);MK.done=true;let right=0,wrong=0;const topics={},secs={};
    MK.ids.forEach(id=>{const q=QMAP[id];const a=MK.ans[id];const sc=secOf(q);topics[q.t]=topics[q.t]||[0,0,0];secs[sc]=secs[sc]||[0,0,0];
      if(a===undefined){topics[q.t][2]++;secs[sc][2]++;return}if(a===q.a){right++;topics[q.t][0]++;secs[sc][0]++}else{wrong++;topics[q.t][1]++;secs[sc][1]++}srsAnswer(id,a===q.a)});
    MK.right=right;MK.wrong=wrong;MK.score=r2(right-wrong*MK.neg);MK.topics=topics;MK.secs2=secs;MK.secs=Math.round((Date.now()-MK.start)/1000);
    recordSession({type:'mock',sub:MK.kind==='paper'?'paper:'+MK.paper:'',n:MK.ids.length,right,wrong,score:MK.score,secs:Math.min(MK.secs,MK.mins*60),xp:right*2,spd:false,topics});
    const key=MK.kind==='paper'?'paper_'+MK.paper:'mock'+MK.ids.length;const b=D.bests[key];if(b===undefined||MK.score>b){D.bests[key]=MK.score;save()}render()};
  if(auto||!un)return go2();showModal(`<div class="result"><h2>Submit now?</h2><p>You have <b>${un}</b> unanswered question${un>1?'s':''}. Unanswered = 0 marks.</p><div class="mbtns"><button class="primary" onclick="closeModal(true);MK_go()">Submit</button><button onclick="closeModal()">Go back</button></div></div>`);window.MK_go=go2}
function mockResultHTML(){const n=MK.ids.length;const pct=Math.round(MK.score/n*100);const hc=hcMode();
  const secHTML=hc?`<h3>By section</h3><div class="topicbars">${Object.entries(SEC).filter(([k])=>MK.secs2[k]).map(([k,S])=>{const[r,w,sk]=MK.secs2[k];const tot=r+w+sk;const m=r2(r-w*MK.neg);
    return`<div><span>${S.icon} ${S.name}</span><div class="bar line40"><i style="width:${tot?Math.max(0,m)/tot*100:0}%"></i><em></em></div><small>${m}/${tot}</small></div>`}).join('')}</div>`:'';
  return`<div class="quizwrap"><div class="card result"><h1>${esc(MK.title||'📝 Mock test')}: result</h1><div style="font-size:48px;font-weight:800">${MK.score} / ${n}</div>
  <p>✅ ${MK.right} correct · ❌ ${MK.wrong} wrong (−${r2(MK.wrong*MK.neg)}) · ⏭ ${n-MK.right-MK.wrong} skipped · ⏱ ${fmtTime(MK.secs)}</p>
  <p style="font-size:17px">${hc?(pct>=60?'Excellent! Well above the 40% shortlist line. 🌟':pct>=40?'You are above the 40% line needed for the next stage! 💪':'Below the 40% line for now. Every mock teaches you the exam. Review the answers below.')
    :(pct>=60?'Excellent! This is exam-ready territory. 🌟':pct>=40?'Good! You are above the usual pass mark. Keep sharpening. 💪':'A start! Every mock teaches you the exam. Review the answers below.')}</p>
  ${secHTML}<h3>By topic</h3><div class="topicbars">${Object.entries(MK.topics).map(([t,[r,w,s]])=>{const T=GKX.topics[t]||{icon:'',name:t};const tot=r+w+s;return`<div><span>${T.icon} ${esc(T.name)}</span><div class="bar"><i style="width:${tot?r/tot*100:0}%"></i></div><small>${r}/${tot}</small></div>`}).join('')}</div>
  <div class="mbtns"><button class="primary" onclick="go('gk',{tab:'mock'})">Done</button></div></div>
  <h2>Review answers</h2>${MK.ids.map((id,k)=>{const q=QMAP[id];const a=MK.ans[id];return`<div class="card qrev"><b>${k+1}. ${esc(q.q)}</b><p>${a===undefined?'⏭ Skipped':a===q.a?'✅ '+esc(q.o[a]):'❌ You: '+esc(q.o[a])} · Answer: <b>${esc(q.o[q.a])}</b></p><p class="muted">${esc((q.ex||[])[q.a]||'')}</p>${a!==undefined&&a!==q.a&&(q.ex||[])[a]?`<p class="muted">Why not ${'ABCD'[a]}: ${esc(q.ex[a])}</p>`:''}</div>`}).join('')}</div>`}

/* ---------- photos from Wikipedia / Wikimedia Commons (places & things only) ---------- */
function photoCache(){try{return JSON.parse(localStorage.getItem(PHOTOKEY))||{}}catch(e){return{}}}
function loadPhotos(){$$('.photo[data-wiki]:not(.ld)').forEach(async el=>{el.classList.add('ld');const title=el.dataset.wiki;const cache=photoCache();
  let info=cache[title];
  if(info===undefined){try{info=await fetchPhoto(title)}catch(e){info=undefined}
    if(info!==undefined){const c=photoCache();c[title]=info;try{localStorage.setItem(PHOTOKEY,JSON.stringify(c))}catch(e){}}}
  if(!info){el.remove();return}
  el.innerHTML=`<img src="${esc(info.src)}" alt="${esc(title)}" loading="lazy" onerror="this.parentElement.remove()"><a class="credit" href="${esc(info.link)}" target="_blank" rel="noopener">📷 ${esc(info.credit)}</a>`})}
async function fetchPhoto(title){
  const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_')));if(!r.ok)return null;const j=await r.json();
  const src=(j.thumbnail&&j.thumbnail.source)||'';if(!src||!src.includes('/wikipedia/commons/'))return null;
  const o=j.originalimage||{};const big=(o.width&&o.width<=1000&&o.source)?o.source:src.replace(/\/(\d+)px-/,'/640px-');const parts=src.split('/');const file=decodeURIComponent(src.includes('/thumb/')?parts[parts.length-2]:parts[parts.length-1]);
  let credit='Wikimedia Commons';try{const m=await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata&titles=File:'+encodeURIComponent(file));
    const mj=await m.json();const pg=Object.values(mj.query.pages)[0];const md=pg.imageinfo[0].extmetadata;
    const artist=(md.Artist&&md.Artist.value||'').replace(/<[^>]+>/g,'').trim();const lic=md.LicenseShortName&&md.LicenseShortName.value||'';
    credit=[artist,lic].filter(Boolean).join(' · ')+' · Wikimedia Commons'}catch(e){}
  return{src:big,credit:credit.slice(0,120),link:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)}}
