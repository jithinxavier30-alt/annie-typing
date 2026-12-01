'use strict';
/* ================= CLOUD: Firebase sync, merge, file save/load, sharing summary, supporter dashboard ================= */
const CLOUD={ready:false,user:null,timer:null,lastPush:0,status:'off',db:null,auth:null};
let SUPPORTER=/supporter/.test(location.hash);
function cloudInit(){
  if(!window.firebase||!window.FIREBASE_CONFIG||!location.protocol.startsWith('http')){CLOUD.status='unavailable';return}
  try{firebase.initializeApp(FIREBASE_CONFIG);CLOUD.db=firebase.firestore();CLOUD.auth=firebase.auth();
    CLOUD.auth.getRedirectResult().catch(e=>{if(e&&e.code)toast('Sign-in problem: '+e.code)});
    CLOUD.auth.onAuthStateChanged(u=>{CLOUD.user=u;CLOUD.ready=true;CLOUD.status=u?'on':'signed-out';
      if(SUPPORTER){render();return}
      if(u)cloudPull();else if(CUR.screen==='setup'||CUR.screen==='settings')render();updateSyncChip()});
    SAVE_HOOK=()=>{clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(cloudPush,4000)}}
  catch(e){CLOUD.status='error'}}
function cloudSignIn(){if(!CLOUD.auth){toast('Sync needs the internet link version of the app.');return}
  const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  const mobile=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  if(mobile)return CLOUD.auth.signInWithRedirect(p);
  return CLOUD.auth.signInWithPopup(p).catch(e=>{if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')return CLOUD.auth.signInWithRedirect(p);
    if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')toast('Sign-in failed: '+(e.code||e.message))})}
function cloudSignOut(){if(CLOUD.auth)CLOUD.auth.signOut().then(()=>{toast('Signed out. Your progress stays on this device.');render()})}
function updateSyncChip(){const c=$('#sync');if(!c)return;c.textContent=CLOUD.status==='on'?(CLOUD.pushing?'☁️ Saving…':'☁️ Synced'):CLOUD.status==='signed-out'?'☁️ Off':'';
  c.title=CLOUD.status==='on'?'Progress syncs to all your devices ('+(CLOUD.user.email||'')+')':'Sign in with Google in Settings to sync'}
async function cloudPull(){if(!CLOUD.user)return;CLOUD.pulling=true;
  try{const snap=await CLOUD.db.collection('users').doc(CLOUD.user.uid).get();
    if(snap.exists){const inc=JSON.parse(snap.data().json||'{}');const hadPin=!!D.profile.pinHash;mergeAll(inc);save(true);
      if(!hadPin&&D.profile.pinHash){toast('☁️ Your progress is here! Enter your PIN.');go('login')}else if(CUR.screen&&CUR.screen!=='type'&&CUR.screen!=='game'&&CUR.screen!=='quiz'&&CUR.screen!=='mock')render()}
    else if(CUR.screen==='setup'&&!D.profile.pinHash){toast('No saved progress found for this account yet. Let\'s set up!')}
    CLOUD.pulling=false;if(D.profile.pinHash){await cloudPush();checkWritingFeedback()}}
  catch(e){CLOUD.pulling=false;CLOUD.status='error';console.warn(e)}updateSyncChip()}
function cloudExport(){const o=JSON.parse(JSON.stringify(D));delete o.settings;delete o.remindedOn;return o}
async function cloudPush(){if(!CLOUD.user||!D.profile.pinHash||CLOUD.pulling)return;CLOUD.pushing=true;updateSyncChip();
  try{let json=JSON.stringify(cloudExport());
    if(json.length>900000){D.sessions.slice(0,-40).forEach(x=>{delete x.keys;delete x.kt;delete x.topics});json=JSON.stringify(cloudExport())}
    await CLOUD.db.collection('users').doc(CLOUD.user.uid).set({json,updated:firebase.firestore.FieldValue.serverTimestamp(),v:APP_VERSION});
    CLOUD.lastPush=Date.now();await pushShare()}catch(e){console.warn(e);CLOUD.status='error'}
  CLOUD.pushing=false;if(CLOUD.status==='error'&&CLOUD.user)CLOUD.status='on';updateSyncChip()}

/* ---------- merge two copies of the data (devices, files) ---------- */
function mergeAll(inc){if(!inc||!Array.isArray(inc.sessions))return;inc=upgrade(JSON.parse(JSON.stringify(inc)));
  const newer=(inc.updatedAt||0)>(D.updatedAt||0);
  const have=new Set(D.sessions.map(s=>s.id));inc.sessions.forEach(s=>{if(!have.has(s.id))D.sessions.push(s)});D.sessions.sort((a,b)=>a.ts-b.ts);
  for(const[id,r] of Object.entries(inc.lessons||{})){const l=D.lessons[id];if(!l)D.lessons[id]=r;else{l.stars=Math.max(l.stars||0,r.stars||0);l.bestWpm=Math.max(l.bestWpm||0,r.bestWpm||0);
    l.bestAcc=Math.max(l.bestAcc||0,r.bestAcc||0);l.tries=Math.max(l.tries||0,r.tries||0);l.good=Math.max(l.good||0,r.good||0);l.passed=!!(l.passed||r.passed);if(r.tested)l.tested=true;if(r.skipped)l.skipped=true}}
  for(const[id,t] of Object.entries(inc.badges||{}))D.badges[id]=D.badges[id]?Math.min(D.badges[id],t):t;
  for(const[d,r] of Object.entries(inc.missReasons||{}))if(!D.missReasons[d])D.missReasons[d]=r;
  for(const[k,v] of Object.entries(inc.bests||{}))D.bests[k]=Math.max(D.bests[k]||-999,v||0);
  if(inc.firstDay)D.firstDay=D.firstDay?(inc.firstDay<D.firstDay?inc.firstDay:D.firstDay):inc.firstDay;
  (inc.focusKeys||[]).forEach(k=>{if(!D.focusKeys.includes(k))D.focusKeys.push(k)});(inc.seenAvatars||[]).forEach(k=>{if(!D.seenAvatars.includes(k))D.seenAvatars.push(k)});
  (inc.packsSeen||[]).forEach(k=>{if(!D.packsSeen.includes(k))D.packsSeen.push(k)});D.questAsked=D.questAsked||inc.questAsked;
  for(const[id,s] of Object.entries(inc.srs||{})){const l=D.srs[id];if(!l||(s.last||0)>(l.last||0))D.srs[id]=s}
  for(const[day,v] of Object.entries(inc.daily||{})){const l=D.daily[day];if(!l)D.daily[day]=v;else{Object.assign(l.ans,v.ans);if(!Object.keys(l.ans).length&&!l.hc)l.ids=v.ids;else{(v.ids||[]).forEach(id=>{if(!l.ids.includes(id))l.ids.push(id)});l.rounds=Math.max(l.rounds||0,v.rounds||0);if(v.hc)l.hc=true}}}
  for(const[id,v] of Object.entries(inc.stories||{})){const l=D.stories[id]||{};l.pages=Math.max(l.pages||0,v.pages||0);l.quiz=Math.max(l.quiz||0,v.quiz||0);l.done=!!(l.done||v.done);l.read=!!(l.read||v.read);D.stories[id]=l}
  for(const[id,t] of Object.entries(inc.cards||{}))D.cards[id]=D.cards[id]?Math.min(D.cards[id],t):t;
  const R=inc.rewards||{};(R.outfits||[]).forEach(o=>{if(!D.rewards.outfits.includes(o))D.rewards.outfits.push(o)});(R.themes||[]).forEach(o=>{if(!D.rewards.themes.includes(o))D.rewards.themes.push(o)});
  D.rewards.gifts=Math.max(D.rewards.gifts||0,R.gifts||0);if(newer&&R.outfit!==undefined)D.rewards.outfit=R.outfit;
  for(const[wk,c] of Object.entries(inc.challenges||{})){if(!D.challenges[wk])D.challenges[wk]=c;else Object.assign(D.challenges[wk].done,c.done)}
  if(inc.quest&&inc.quest.done&&!(D.quest&&D.quest.done))D.quest=inc.quest;
  if((inc.prefs&&inc.prefs.ts||0)>(D.prefs.ts||0))D.prefs=Object.assign({},D.prefs,inc.prefs);
  const ip=inc.profile||{};
  if(!D.profile.pinHash&&ip.pinHash)D.profile=Object.assign({},D.profile,ip);
  else{if((ip.pinSetAt||0)>(D.profile.pinSetAt||0)){D.profile.pinHash=ip.pinHash;D.profile.salt=ip.salt;D.profile.pinSetAt=ip.pinSetAt}
    if(newer){['name','short','avatar','buddyName'].forEach(k=>{if(ip[k])D.profile[k]=ip[k]})}}
  if(inc.plan&&D.plan&&inc.plan.day===D.plan.day&&inc.plan.steps.length===D.plan.steps.length){D.plan.done=D.plan.done.map((d,i)=>d||inc.plan.done[i]);D.plan.gift=D.plan.gift||inc.plan.gift}
  else if(inc.plan&&(!D.plan||inc.plan.day>D.plan.day))D.plan=inc.plan;
  for(const[k,v] of Object.entries(inc.writing||{})){const l=D.writing[k];if(!l||(v.ts||0)>(l.ts||0))D.writing[k]=v;else if(v.fb&&(!l.fb||(v.fb.ts||0)>(l.fb.ts||0))){l.fb=v.fb;l.fbSeen=v.fbSeen}else if(v.fbSeen&&l.fb&&v.fb&&v.fb.ts===l.fb.ts)l.fbSeen=true}
  const rank={new:0,planned:1,done:2};(inc.ideas||[]).forEach(x=>{const l=D.ideas.find(y=>y.id===x.id);if(!l)D.ideas.push(x);else if((rank[x.status]||0)>(rank[l.status]||0))l.status=x.status});
  AVATARS.forEach(a=>{if(a.unlock&&avatarUnlocked(a)&&!D.seenAvatars.includes(a.id))D.seenAvatars.push(a.id)})}

/* ---------- progress file (backup / office without sync) ---------- */
const fileName=()=>`My_Typing_Progress_${todayKey()}.json`;
function makeBlob(){return new Blob([JSON.stringify(Object.assign(cloudExport(),{appVersion:APP_VERSION,exportedAt:nowMs()}))],{type:'application/json'})}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function saveProgress(){download(makeBlob(),fileName());toast('💾 Saved to your Downloads folder: '+fileName(),4500)}
async function shareProgress(){const name=fileName();const blob=makeBlob();
  try{const file=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'My typing progress'});return}}catch(e){if(e&&e.name==='AbortError')return}
  download(blob,name);showModal(`<h2>📤 Share on WhatsApp</h2><p>Your progress file is saved in <b>Downloads</b> as:</p><p class="chip" style="display:inline-block">${esc(name)}</p>
   <ol><li>Open WhatsApp and choose <b>"Message yourself"</b>.</li><li>Tap 📎 ➜ <b>Document</b> and pick the file.</li><li>On the other device: download it, then Settings ➜ <b>Load progress</b>.</li></ol>
   <div class="mbtns"><button class="green" onclick="location.href='whatsapp://send'">Open WhatsApp app</button><button onclick="window.open('https://web.whatsapp.com/','_blank')">WhatsApp Web</button><button class="primary" onclick="closeModal()">Done</button></div>`)}
function importFile(fresh){const inp=$('#fileIn');inp.value='';inp.onchange=()=>{const f=inp.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{let inc;try{inc=JSON.parse(r.result)}catch(e){toast('This file could not be read.');return}
    if(!inc||inc.app!==APP||!Array.isArray(inc.sessions)){toast('This is not a typing progress file.');return}
    if(fresh||!D.profile.pinHash){mergeAll(inc);save();toast('Progress loaded! Please enter your PIN.');go('login');return}
    const have=new Set(D.sessions.map(s=>s.id));const add=inc.sessions.filter(s=>!have.has(s.id));const days=new Set(add.map(s=>dayKey(s.ts)));
    showModal(`<h2>📂 Load progress</h2><p>This file has <b>${add.length}</b> session${add.length===1?'':'s'} (on ${days.size} day${days.size===1?'':'s'}) that are not on this device yet.</p>
     <p class="muted">Merging keeps the best of both, and adds all practice days and quiz progress.</p><div class="mbtns"><button class="primary" id="mergeBtn">Merge</button><button onclick="closeModal()">Cancel</button></div>`);
    $('#mergeBtn').onclick=()=>{mergeAll(inc);save();closeModal(true);checkAwards();toast(`✔ Merged ${add.length} session${add.length===1?'':'s'}`);render()}};r.readAsText(f)};inp.click()}

/* ---------- sharing summary (only when she turns it on) ---------- */
function buildSummary(){const S=stats();const tk=todayKey();const days={};for(let i=0;i<70;i++){const d=addDays(tk,-i);if(S.days[d])days[d]=S.days[d]}
  const typ=D.sessions.filter(s=>s.wpm>0&&s.spd).slice(-30).map(s=>[dayKey(s.ts),s.wpm,s.acc]);
  const topics={};Object.keys(GKX.topics).forEach(t=>{const r=topicReady(t);if(r)topics[t]={name:GKX.topics[t].name,icon:GKX.topics[t].icon,pct:r.pct}});
  const mocks=D.sessions.filter(s=>s.type==='mock').slice(-8).map(s=>[dayKey(s.ts),s.score,s.n]);
  const quiz=D.sessions.filter(s=>(s.type==='quiz'||s.type==='mock')&&dayKey(s.ts)>=addDays(tk,-30));const qr=sum(quiz.map(s=>s.right||0)),qn=sum(quiz.map(s=>s.n||0));
  const hours=Array(24).fill(0);D.sessions.slice(-80).forEach(s=>{hours[new Date(s.ts+IST).getUTCHours()]++});
  const ni=nextLessonIdx();
  return{days,streak:S.streak,bestStreak:S.bestStreak,recentWpm:S.recentWpm,bestWpm:S.bestWpm,typ,topics,ready:overallReady(),mocks,quizAcc:qn?Math.round(qr/qn*100):null,quizN:qn,
    lesson:LESSONS[ni].title,passed:S.passed,hours,lastActive:D.sessions.length?D.sessions[D.sessions.length-1].ts:0,level:S.level,cards:S.cards,goalMin:P().goalMin}}
let lastShareOn=null;
async function pushShare(){if(!CLOUD.user)return;const ref=CLOUD.db.collection('shares').doc(CLOUD.user.uid);const on=!!(P().share&&P().supporterEmail);
  try{if(on)await ref.set({on:true,supporterEmail:P().supporterEmail.trim().toLowerCase(),name:herName(),updated:Date.now(),sum:JSON.stringify(buildSummary())});
    else if(lastShareOn!==false)await ref.set({on:false,supporterEmail:(P().supporterEmail||'').trim().toLowerCase(),name:herName(),updated:Date.now(),sum:''});lastShareOn=on}catch(e){console.warn('share',e)}}

/* ---------- supporter dashboard (Jithin) ---------- */
let SUP=null;
SCR.supporter=()=>{
  if(!CLOUD.auth)return`<div class="card login"><h1>💜 Supporter view</h1><p>This page works only from the app link online.</p></div>`;
  if(!CLOUD.user)return`<div class="card login"><div style="font-size:50px">💜</div><h1>Supporter view</h1><p class="muted">See how she is doing, so you know how to help, but only when she chooses to share.</p>
    <button class="primary big" onclick="cloudSignIn()">Sign in with Google</button><p class="muted" style="font-size:12px;margin-top:14px">Use the Google account whose email she entered in her app.</p><p><a href="#" onclick="leaveSupporter();return false">◀ Back to the app</a></p></div>`;
  if(!SUP){loadSupporter();return`<div class="card login"><h2>Loading…</h2></div>`}
  if(SUP.none)return`<div class="card login"><div style="font-size:50px">💜</div><h2>Nothing shared right now</h2><p class="muted">She has chosen not to share right now, or she hasn't added your email (${esc(CLOUD.user.email)}) yet. That's okay. You're there when she needs you. 💜</p>
    <p><button onclick="SUP=null;render()">Check again</button> <button onclick="cloudSignOut()">Sign out</button></p><p><a href="#" onclick="leaveSupporter();return false">◀ Back to the app</a></p></div>
    <div class="card" style="margin-top:16px;max-width:900px;width:100%"><h2>💡 Ideas from her</h2><div id="supIdeas">${supIdeasHTML()}</div></div>
    <div class="card" style="margin-top:16px;max-width:900px;width:100%"><h2>✍️ Writing practice photos</h2><div id="supWriting">${supWritingHTML()}</div></div>`;
  return supporterHTML(SUP)};
async function loadSupporter(){try{const email=(CLOUD.user.email||'').toLowerCase();
  const q=await CLOUD.db.collection('shares').where('supporterEmail','==',email).where('on','==',true).limit(1).get();
  if(q.empty)SUP={none:true};else{const d=q.docs[0].data();SUP={name:d.name||'Her',updated:d.updated,s:JSON.parse(d.sum||'{}')}}}catch(e){console.warn(e);SUP={none:true}}render()}
function supRefresh(){SUP=null;window._supIdeas=null;window._supW=null;render()}
function leaveSupporter(){SUPPORTER=false;location.hash='';go(D.profile.pinHash?'login':'setup')}
function supporterTips(s){const tips=[];const tk=todayKey();const last=s.lastActive?dayKey(s.lastActive):null;const gap=last?daysBetween(last,tk):99;
  if(gap>=3)tips.push(`She hasn't practised in ${gap} days. A kind word, or a cup of tea while she practises, can help 🙂`);
  const ts=Object.values(s.topics||{}).sort((a,b)=>a.pct-b.pct);if(ts.length&&ts[0].pct<50)tips.push(`${ts[0].icon} ${ts[0].name} is her weakest topic (${ts[0].pct}% ready). Maybe quiz her on 5 questions at dinner.`);
  const typ=s.typ||[];const wk=addDays(tk,-7),wk2=addDays(tk,-14);const a=typ.filter(x=>x[0]>=wk).map(x=>x[1]),b=typ.filter(x=>x[0]>=wk2&&x[0]<wk).map(x=>x[1]);
  if(a.length&&b.length){const d=Math.round(sum(a)/a.length-sum(b)/b.length);if(d>=2)tips.push(`Her typing speed went up by about ${d} WPM this week. Tell her you noticed! 🎉`)}
  if(s.streak>=5)tips.push(`She's on a ${s.streak}-day streak! 🔥 A small celebration would mean a lot.`);
  const late=(s.hours||[]).slice(22).concat((s.hours||[]).slice(0,2));const tot=sum(s.hours||[]);if(tot>10&&sum(late)/tot>.4)tips.push('She often studies late at night. Maybe an earlier, quieter slot would help her focus.');
  const m=s.mocks||[];if(m.length>=2&&m[m.length-1][1]>m[m.length-2][1])tips.push(`Her latest mock test score went up (${m[m.length-2][1]} ➜ ${m[m.length-1][1]}). That's real progress!`);
  if(!tips.length)tips.push('Things look steady. Just being around and asking "how was practice today?" is support enough. 💜');return tips}
function supporterHTML(o){const s=o.s;const tk=todayKey();
  let cal='';for(let i=55;i>=0;i--){const d=addDays(tk,-i);const v=(s.days||{})[d]||0;const m=Math.round(v/60);cal+=`<i title="${prettyDay(d)}: ${m} min" style="background:${v>=(s.goalMin||15)*60?'#2FB36E':v>0?'#FFD36A':'var(--soft)'}"></i>`}
  const weeks=[];for(let w=7;w>=0;w--){let t=0;for(let i=0;i<7;i++){t+=(s.days||{})[addDays(tk,-(w*7+i))]||0}weeks.push(Math.round(t/60))}
  return`<div class="supwrap"><h1>💜 How ${esc(o.name)} is doing</h1><p class="muted">Updated ${new Date(o.updated).toLocaleString('en-IN')} · <a href="#" onclick="supRefresh();return false">refresh</a> · <a href="#" onclick="cloudSignOut();return false">sign out</a></p>
  <div class="card" style="border-left:6px solid var(--accent2)"><h2>💡 How you can help</h2>${supporterTips(s).map(t=>`<p>• ${esc(t)}</p>`).join('')}</div>
  <div class="grid g4" style="margin:16px 0">${[['🔥',s.streak+' days','Streak (best '+s.bestStreak+')'],['⌨️',s.recentWpm+' WPM','Typing speed (best '+s.bestWpm+')'],['🧠',(s.ready||0)+'%','GK exam readiness'],['✅',s.quizAcc==null?'–':s.quizAcc+'%','Quiz accuracy (30 days)']].map(([i,v,t])=>`<div class="card"><div style="font-size:24px">${i}</div><div style="font-size:24px;font-weight:700">${v}</div><div class="muted">${t}</div></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><h3>📅 Study days (last 8 weeks)</h3><div class="heat">${cal}</div><p class="muted" style="font-size:12px">Green = daily goal met · Yellow = some practice</p>
    <h3>⏱️ Minutes per week</h3><canvas class="chart" id="supW"></canvas></div>
   <div class="card"><h3>⌨️ Typing speed</h3><canvas class="chart" id="supT"></canvas><p class="muted">Now on: ${esc(s.lesson)} · ${s.passed} lessons passed</p></div></div>
  <div class="grid g2" style="margin-top:16px"><div class="card"><h3>🧠 Topic readiness</h3><div class="topicbars">${Object.values(s.topics||{}).map(t=>`<div><span>${t.icon} ${esc(t.name)}</span><div class="bar"><i style="width:${t.pct}%"></i></div><small>${t.pct}%</small></div>`).join('')}</div></div>
   <div class="card"><h3>📝 Mock tests</h3>${(s.mocks||[]).length?(s.mocks||[]).slice().reverse().map(m=>`<div class="setrow"><span>${prettyDay(m[0])}</span><b>${m[1]} / ${m[2]}</b></div>`).join(''):'<p class="muted">No mock tests yet.</p>'}</div></div>
  <div class="card" style="margin-top:16px"><h2>💡 Ideas from her</h2><p class="muted">Mark each idea Planned or Done; she sees the status in her app. Use "Copy for Claude" to ask for it to be built.</p><div id="supIdeas">${supIdeasHTML()}</div></div>
  <div class="card" style="margin-top:16px"><h2>✍️ Writing practice</h2><p class="muted">Her handwritten answers for the High Court written test, with her own self-check score. Download the photos, press "Copy the task for Claude", and paste both into a chat with Claude to get them marked.</p><div id="supWriting">${supWritingHTML()}</div></div></div>`}
SCR.supporterAfter=()=>{if(CLOUD.user&&SUP&&!window._supIdeas)loadSupIdeas();if(CLOUD.user&&SUP&&!window._supW)loadSupWriting();if(!SUP||!SUP.s)return;const s=SUP.s;const tk=todayKey();const weeks=[],labels=[];for(let w=7;w>=0;w--){let t=0;for(let i=0;i<7;i++)t+=(s.days||{})[addDays(tk,-(w*7+i))]||0;weeks.push(Math.round(t/60));labels.push(w?'-'+w+'w':'now')}
  drawChart($('#supW'),weeks,(s.goalMin||15)*7,'bar',labels);const typ=s.typ||[];drawChart($('#supT'),typ.map(x=>x[1]),40,'line',typ.map(x=>prettyDay(x[0])))};

/* ---------- "Ask for help" suggestions (her side, she decides) ---------- */
function helpSuggestions(){const out=[];const S=stats();const wt=weakestTopic();const T=GKX.topics[wt];const r=topicReady(wt);
  if(r)out.push({g:'📚 Study',t:`Can you quiz me on ${T.name} tonight? It's my weakest topic 😅`});
  const due=dueCount();if(due>=5)out.push({g:'📚 Study',t:`I have ${due} GK questions to revise. Can we go through them together for 10 minutes?`});
  const wf=weakestFinger();if(wf)out.push({g:'⌨️ Typing',t:`My ${FNAME[wf.f].toLowerCase()} is slow. Can you time me on a drill?`});
  const ni=nextLessonIdx();const L=LESSONS[ni];if(L.type==='road')out.push({g:'⌨️ Typing',t:`Can you read out a paragraph while I type? I want to reach ${L.tgt} WPM.`});
  const tk=todayKey();const daysList=Object.keys(S.days).sort();const last=daysList[daysList.length-1];const gap=last?daysBetween(last,tk):0;
  if(gap>=2)out.push({g:'💪 Motivation',t:`I missed ${gap-(S.days[tk]?0:1)||1} day${gap>2?'s':''}. Can you remind me tomorrow evening?`});
  out.push({g:'💪 Motivation',t:"I'm feeling low about studying. Can you motivate me? 💜"},{g:'💪 Motivation',t:'Can you sit with me while I do today\'s plan?'});
  if(S.bestWpm>=10)out.push({g:'🎉 Wins',t:`I reached ${S.bestWpm} WPM! 🎉`});
  const lq=D.sessions.filter(s=>s.type==='quiz'&&dayKey(s.ts)===tk).pop();if(lq)out.push({g:'🎉 Wins',t:`I scored ${lq.right}/${lq.n} in today's quiz!`});
  if(S.streak>=3)out.push({g:'🎉 Wins',t:`I'm on a ${S.streak}-day study streak! 🔥`});
  out.push({g:'☕ Comforts',t:"I'm studying now. A cup of tea would be lovely ☕😊"},{g:'☕ Comforts',t:'Can you keep the baby busy for 30 minutes so I can study?'});
  const groups={};out.forEach(o=>{(groups[o.g]=groups[o.g]||[]).push(o.t)});const picked=[];
  Object.entries(groups).forEach(([g,ts])=>{picked.push({g,t:ts[Math.floor(Math.random()*ts.length)]})});
  const wins=groups['🎉 Wins'];if(wins&&wins.length>1)picked.push({g:'🎉 Wins',t:wins.find(x=>!picked.some(p=>p.t===x))});
  return picked.filter(p=>p.t).slice(0,6)}
function askHelp(){const list=helpSuggestions();window._help=list;
  showModal(`<h2>🙋‍♀️ Ask for help</h2><p class="muted">Pick one (you can edit it), or write your own. It opens WhatsApp with the message ready.</p>
  <div class="helplist">${list.map((h,i)=>`<button class="helpopt" onclick="helpPick(${i})"><small>${h.g}</small>${esc(h.t)}</button>`).join('')}</div>
  <textarea id="helpTxt" rows="3" placeholder="Write my own…"></textarea>
  <div class="mbtns"><button class="green big" onclick="helpSend()">Send on WhatsApp 💬</button><button onclick="closeModal()">Cancel</button></div>
  ${P().helpPhone?'':'<p class="muted" style="font-size:12px">Tip: add his WhatsApp number in Settings so it opens his chat directly.</p>'}`)}
function helpPick(i){$('#helpTxt').value=window._help[i].t;$$('.helpopt').forEach((b,k)=>b.classList.toggle('sel',k===i))}
function helpSend(){const t=$('#helpTxt').value.trim();if(!t){toast('Pick a message or write your own 🙂');return}const ph=(P().helpPhone||'').replace(/\D/g,'');
  window.open('https://wa.me/'+(ph||'')+'?text='+encodeURIComponent(t),'_blank');closeModal()}

/* ================= IDEAS: she suggests improvements, from anywhere ================= */
function ideaContext(){const c={screen:CUR.screen,version:APP_VERSION,device:isPhone()?'phone':D.settings.keyboard==='desktop'?'desktop (office)':'laptop',when:new Date(nowMs()).toLocaleString('en-IN')};
  if(TY){c.activity=TY.title;if(TY.text)c.text=TY.text.slice(Math.max(0,TY.pos-30),TY.pos+30)}
  if(CUR.screen==='quiz'&&QZ){const q=QMAP[QZ.ids[QZ.i]];if(q){c.activity=QZ.title;c.question=q.id+': '+q.q}}
  if(CUR.screen==='chapter'){const ch=findChapter(CUR.arg.id);if(ch)c.activity='Story: '+ch.title}
  if(CUR.screen==='gk')c.activity='GK tab: '+(CUR.arg.tab||'today');if(CUR.screen==='game'&&G)c.activity='Game: '+G.g;return c}
function ctxText(c){return Object.entries(c).filter(([k,v])=>v).map(([k,v])=>`${k}: ${v}`).join(' | ')}
function ideaBox(){const c=ideaContext();window._ideaCtx=c;const paused=TY&&!TY.done&&!TY.paused;if(paused)TY.paused=true;if(G&&!G.over)G.paused=true;
  showModal(`<h2>💡 I have an idea</h2><p class="muted">What would make this better? Anything at all: a feature, something confusing, something you'd like more of.</p>
  <textarea id="ideaTxt" rows="4" placeholder="It would be great if…"></textarea>
  <p class="muted" style="font-size:12px">📍 Attached automatically: ${esc(ctxText(c))}</p>
  <div class="mbtns"><button class="primary big" onclick="sendIdea()">Send 💡</button><button onclick="closeModal()">Cancel</button></div>
  <p style="text-align:center;font-size:13px"><a href="#" onclick="closeModal();go('ideas');return false">See my ideas and their status</a></p>`,()=>{if(paused)resumeTyping();if(G)G.paused=false});
  setTimeout(()=>{const t=$('#ideaTxt');if(t)t.focus()},50)}
async function sendIdea(){const text=($('#ideaTxt').value||'').trim();if(!text){toast('Type your idea first 🙂');return}const ctx=window._ideaCtx||{};
  const idea={id:uid(),text,ctx,ts:nowMs(),status:'new'};D.ideas.push(idea);save();closeModal();toast('💡 Thank you! Your idea is saved and shared.',4000);
  if(CLOUD.user&&P().supporterEmail){try{await CLOUD.db.collection('ideas').doc(idea.id).set({owner:CLOUD.user.uid,supporterEmail:P().supporterEmail.trim().toLowerCase(),name:herName(),text,ctx:JSON.stringify(ctx),ts:idea.ts,status:'new'})}catch(e){console.warn('idea',e)}}
  const ph=(P().helpPhone||'').replace(/\D/g,'');const msg=`💡 App idea from ${herName()}:\n${text}\n\n(📍 ${ctxText(ctx)})`;
  window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(msg),'_blank')}
async function refreshIdeaStatus(){if(!CLOUD.user)return;try{const q=await CLOUD.db.collection('ideas').where('owner','==',CLOUD.user.uid).get();let ch=false;
  q.forEach(d=>{const x=d.data();const l=D.ideas.find(y=>y.id===d.id);if(l&&l.status!==x.status){l.status=x.status;ch=true}});if(ch){save();if(CUR.screen==='ideas')render()}}catch(e){}}
const ISTAT={new:'🆕 Sent',planned:'🛠️ Planned',done:'✅ Done'};
SCR.ideas=()=>{refreshIdeaStatus();const list=D.ideas.slice().reverse();
  return`<h1>💡 My ideas</h1><p class="muted">Your ideas go straight to your supporter. When an idea is planned or built, its status changes here.</p><p><button class="primary" onclick="ideaBox()">💡 New idea</button></p>
  ${list.length?list.map(x=>`<div class="card" style="margin:10px 0"><div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(x.text)}</b><span class="chip">${ISTAT[x.status]||x.status}</span></div><small class="muted">${new Date(x.ts).toLocaleDateString('en-IN')} · ${esc((x.ctx&&x.ctx.activity)||(x.ctx&&x.ctx.screen)||'')}</small></div>`).join(''):'<p class="muted">No ideas yet. Tap 💡 any time something could be better!</p>'}`};
async function loadSupIdeas(){try{const q=await CLOUD.db.collection('ideas').where('supporterEmail','==',(CLOUD.user.email||'').toLowerCase()).get();
  const arr=[];q.forEach(d=>arr.push(Object.assign({id:d.id},d.data())));arr.sort((a,b)=>b.ts-a.ts);window._supIdeas=arr}catch(e){console.warn(e);window._supIdeas=[]}const el=$('#supIdeas');if(el)el.innerHTML=supIdeasHTML()}
function supIdeasHTML(){const arr=window._supIdeas;if(!arr)return'<p class="muted">Loading…</p>';if(!arr.length)return'<p class="muted">No ideas yet.</p>';
  return arr.map((x,i)=>{let ctx={};try{ctx=JSON.parse(x.ctx||'{}')}catch(e){}return`<div class="idea"><div><b>${esc(x.text)}</b><br><small class="muted">${new Date(x.ts).toLocaleString('en-IN')} · ${esc(ctx.activity||ctx.screen||'')}</small></div>
   <div class="seg">${['new','planned','done'].map(st=>`<button class="${x.status===st?'on':''}" onclick="setIdeaStatus(${i},'${st}')">${ISTAT[st]}</button>`).join('')}</div>
   <button class="mini" onclick="copyIdea(${i})">📋 Copy for Claude</button></div>`}).join('')}
async function setIdeaStatus(i,st){const x=window._supIdeas[i];try{await CLOUD.db.collection('ideas').doc(x.id).update({status:st});x.status=st;$('#supIdeas').innerHTML=supIdeasHTML();toast('Status updated ✔')}catch(e){toast('Could not update: '+(e.code||e.message))}}
function copyIdea(i){const x=window._supIdeas[i];let ctx={};try{ctx=JSON.parse(x.ctx||'{}')}catch(e){}
  const t=`An idea from ${x.name||'her'} for the Typing Journey app (v${ctx.version||APP_VERSION}):\n"${x.text}"\n\nWhere she was: ${ctxText(ctx)}\n\nPlease explain how you would do this and wait for my OK before building.`;
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('📋 Copied! Paste it in your chat with Claude.')).catch(()=>{showModal(`<h3>Copy this</h3><textarea rows="8">${esc(t)}</textarea><div class="mbtns"><button class="primary" onclick="closeModal()">Done</button></div>`)})}
