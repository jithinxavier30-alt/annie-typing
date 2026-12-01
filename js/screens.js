'use strict';
/* ================= SCREENS & NAVIGATION ================= */
let CUR={screen:null,arg:{}};
let AUTO_PHONE=window.matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820;
function isPhone(){const m=D.settings.mode;if(m==='phone')return true;if(m==='desktop')return false;return AUTO_PHONE}
function applyLook(){document.body.dataset.theme=D.settings.theme;document.body.dataset.ts=D.settings.textSize;document.body.classList.toggle('phone',isPhone())}
function go(s,arg){stopTyping();stopGame();if(typeof MK!=='undefined'&&MK)clearInterval(MK.timer);closeModal(true);CUR={screen:s,arg:arg||{}};render();window.scrollTo(0,0)}
function render(){applyLook();const s=CUR.screen;if(!s)return;
  if(s==='setup'||s==='login'||s==='supporter'){$('#app').innerHTML=`<div class="solo">${SCR[s](CUR.arg)}</div>`;if(SCR[s+'After'])SCR[s+'After'](CUR.arg);return}
  const ph=isPhone();$('#app').innerHTML=(ph?phoneTop():topbar())+`<main id="main">${SCR[s](CUR.arg)}</main>`+(ph?phoneNav():'');updateClock();updateSyncChip();
  if(SCR[s+'After'])SCR[s+'After'](CUR.arg)}
function topbar(){const S=stats();const nav=[['home','🏠','Home'],['journey','🗺️','Journey'],['practice','✍️','Practice'],['speed','⚡','Speed'],['gk',hcMode()?'⚖️':'🧠',hcMode()?'HC Prep':'GK'],['games','🎮','Games'],['progress','📈','Progress'],['calendar','📅','Calendar'],['badges','🏅','Badges'],['settings','⚙️','Settings']];
  return`<header class="top"><div class="brand" onclick="go('home')">${avatarSVG(D.profile.avatar,'normal',38)}<div><b>${esc(herName())}'s Typing Journey</b><small>v${APP_VERSION} · Level ${S.level} · ${S.xp} XP</small></div></div>
  <nav>${nav.map(([s,i,t])=>`<button class="nav${CUR.screen===s?' on':''}" onclick="go('${s}')"><span>${i}</span>${t}</button>`).join('')}</nav>
  <div class="tright"><span class="chip" title="Day streak">🔥 ${S.streak}</span>
  <select onchange="setKb(this.value);this.blur()" title="Which keyboard are you using?"><option value="laptop"${D.settings.keyboard==='laptop'?' selected':''}>💻 Laptop</option><option value="desktop"${D.settings.keyboard==='desktop'?' selected':''}>🖥️ Desktop</option></select>
  <span class="chip" id="sync"></span><span class="chip" id="clock"></span><button class="iconbtn idea-btn" title="I have an idea" onclick="ideaBox()">💡</button><button class="iconbtn" title="Ask for help" onclick="askHelp()">🙋‍♀️</button><button class="iconbtn" title="Lock" onclick="go('login')">🔒</button></div></header>`}
function phoneTop(){const S=stats();return`<header class="ptop"><div class="brand" onclick="go('home')">${avatarSVG(D.profile.avatar,'normal',34)}<b>${esc(herName())}</b></div>
  <span class="chip">🔥 ${S.streak}</span><span class="chip">Lv ${S.level}</span><span class="chip" id="sync"></span><button class="iconbtn idea-btn" onclick="ideaBox()">💡</button><button class="iconbtn" onclick="askHelp()">🙋‍♀️</button><button class="iconbtn" onclick="go('login')">🔒</button></header>`}
function phoneNav(){const hc=hcMode();const items=[['home','🏠','Home'],['gk',hc?'⚖️':'🧠','Learn'],hc?['mock','📝','Tests']:['cards','🗂️','Cards'],['progress','📈','Progress'],['settings','⚙️','More']];
  const sub=k=>k==='cards'||k==='mock';
  return`<nav class="pnav">${items.map(([s,i,t])=>`<button class="${(sub(s)?(CUR.screen==='gk'&&CUR.arg.tab===s):CUR.screen===s&&!(s==='gk'&&sub(CUR.arg.tab)))?'on':''}" onclick="${sub(s)?`go('gk',{tab:'${s}'})`:`go('${s}')`}"><span>${i}</span>${t}</button>`).join('')}</nav>`}
function setKb(v){D.settings.keyboard=v;save(true);toast(v==='laptop'?'💻 Laptop keyboard selected':'🖥️ Desktop keyboard with number pad selected');
  if(CUR.screen==='type'&&TY){$('#kbWrap').innerHTML=kbHTML()+`<div class="handrow">${handsSVG()}<div id="fname"></div></div>`+legendHTML();guide(TY.text[TY.pos],TY.numpad)}else render()}

/* ---------- PIN ---------- */
const PIN={buf:'',cb:null};
function pinHTML(){return`<div class="pinboxes">${[0,1,2,3].map(i=>`<span class="pb${i<PIN.buf.length?' on':''}"></span>`).join('')}</div><div class="pinmsg" id="pinMsg"></div>
  <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button onclick="pinPress('${n}')">${n}</button>`).join('')}<button onclick="pinPress('back')">⌫</button><button onclick="pinPress('0')">0</button><span></span></div>`}
function drawPin(){$$('.pinboxes .pb').forEach((b,i)=>b.classList.toggle('on',i<PIN.buf.length))}
function pinPress(k){if(!PIN.cb)return;if(k==='back')PIN.buf=PIN.buf.slice(0,-1);else if(/^\d$/.test(k)&&PIN.buf.length<4)PIN.buf+=k;drawPin();
  if(PIN.buf.length===4){const v=PIN.buf,cb=PIN.cb;setTimeout(()=>{PIN.buf='';drawPin();cb(v)},160)}}
function pinMsg(t,bad){const m=$('#pinMsg');if(m){m.textContent=t;m.className='pinmsg'+(bad?' bad':'')}if(bad){const b=$('.pinboxes');if(b){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}}}
function getLock(){try{return JSON.parse(localStorage.getItem(LOCKKEY))||{fails:0,until:0}}catch(e){return{fails:0,until:0}}}
function setLock(l){try{localStorage.setItem(LOCKKEY,JSON.stringify(l))}catch(e){}}

/* ---------- SETUP ---------- */
const SETUP={};
SCR.setup=a=>{const st=a.step||'welcome';
  if(st==='welcome'){PIN.cb=null;return`<div class="card login">${avatarSVG('cat','happy',110).replace('class="av"','class="av bounce"')}<h1>Welcome! 👋</h1>
    <p class="muted">A fun place to learn touch typing and GK, step by step.</p>
    <div class="mbtns" style="flex-direction:column"><button class="primary big" onclick="go('setup',{step:'name'})">✨ I'm new here</button>
    <button class="big" onclick="${CLOUD.auth?"SETUP.restore=true;cloudSignIn()":"importFile(true)"}">☁️ I already use it on another device</button></div>
    ${CLOUD.user?`<p class="muted">Signed in as ${esc(CLOUD.user.email)}. Looking for your progress…</p>`:''}
    <p class="muted" style="font-size:12px;margin-top:16px">${CLOUD.auth?'Sign in with the same Google account you used before. ':''}Or <a href="#" onclick="importFile(true);return false">load a progress file</a>.</p>
    <p style="font-size:12px;margin-top:18px"><a href="#supporter" onclick="SUPPORTER=true;go('supporter');return false">💜 I'm a supporter</a></p></div>`}
  if(st==='name')return`<div class="card login"><h1>What's your name?</h1><p class="muted">Your buddy will greet you with it. It stays private.</p>
    <input id="nm" maxlength="40" placeholder="Your name" value="${esc(SETUP.name||'')}" style="font-size:20px;width:100%;text-align:center" onkeydown="if(event.key==='Enter')setupName()">
    <div class="mbtns"><button class="primary big" onclick="setupName()">Next ➜</button></div></div>`;
  if(st==='pin1'||st==='pin2'){PIN.buf='';PIN.cb=st==='pin1'?(v=>{SETUP.pin=v;go('setup',{step:'pin2'})}):(v=>{if(v===SETUP.pin)go('setup',{step:'buddy'});else go('setup',{step:'pin1',msg:"The two PINs didn't match. Let's try again."})});
    setTimeout(()=>{if(a.msg)pinMsg(a.msg,true)},20);
    return`<div class="card login">${avatarSVG('cat','happy',90)}<h1>${st==='pin1'?'Choose a 4-digit PIN':'Type it once more'}</h1><p class="muted">${st==='pin1'?'You will use it every time you open the app.':'Please type the same PIN again to confirm.'}</p>${pinHTML()}</div>`}
  if(st==='buddy'){PIN.cb=null;const sel=SETUP.av||'cat';const S=stats();
    return`<div class="card" style="max-width:760px;width:100%"><h1>Choose your study buddy</h1><p class="muted">Your buddy will cheer you on. More buddies unlock as you grow.</p>
    <div class="avgrid">${AVATARS.map(av=>{const ok=avatarUnlocked(av,S);return`<div class="avopt${av.id===sel?' sel':''}${ok?'':' locked'}" ${ok?`onclick="SETUP.av='${av.id}';go('setup',{step:'buddy'})"`:''}>${ok?'':'<span class="lockbadge">🔒</span>'}${avatarSVG(av.id,av.id===sel?'happy':'normal',72,'')}<b>${av.name}</b>${ok?'':`<small>${av.unlock.txt}</small>`}</div>`}).join('')}</div>
    <p style="margin-top:16px">Give your buddy a name (optional): <input id="bname" maxlength="16" placeholder="${(AVATARS.find(x=>x.id===sel)||{}).name}" value="${esc(SETUP.bn||'')}" oninput="SETUP.bn=this.value"></p>
    <div class="mbtns"><button class="primary big" onclick="go('setup',{step:isPhone()?'goal':'kb'})">Next ➜</button></div></div>`}
  if(st==='kb'||st==='goal'){const kb=SETUP.kb||'laptop',g=SETUP.goal||15;
    return`<div class="card" style="max-width:640px;width:100%">${st==='kb'?`<h1>Which keyboard are you using now?</h1><p class="muted">Switch any time from the top bar.</p>
    <div class="grid g2">${[['laptop','💻','Laptop (home)','No number pad'],['desktop','🖥️','Desktop (office)','Full keyboard with number pad']].map(([v,i,t,d])=>`<div class="avopt${kb===v?' sel':''}" onclick="SETUP.kb='${v}';go('setup',{step:'kb'})"><div style="font-size:40px">${i}</div><b>${t}</b><small>${d}</small></div>`).join('')}</div>`:''}
    <h3 style="margin-top:20px">Daily goal</h3><div class="seg">${[10,15,20,30].map(m=>`<button class="${g===m?'on':''}" onclick="SETUP.goal=${m};go('setup',{step:'${st}'})">${m} min</button>`).join('')}</div>
    <p class="muted">Short daily practice works better than one long session.</p><div class="mbtns"><button class="primary big" onclick="finishSetup()">Start my journey 🚀</button></div></div>`}
  return''};
function setupName(){const v=($('#nm').value||'').trim();if(!v){toast('Please type your name 🙂');return}SETUP.name=v;go('setup',{step:'pin1'})}
function finishSetup(){D.profile.name=SETUP.name;D.profile.short=SETUP.name.split(' ')[0];D.profile.salt=uid();D.profile.pinHash=sha256(D.profile.salt+':'+SETUP.pin);D.profile.pinSetAt=Date.now();
  D.profile.avatar=SETUP.av||'cat';D.profile.buddyName=(SETUP.bn||'').trim();D.settings.keyboard=SETUP.kb||'laptop';D.prefs.goalMin=SETUP.goal||15;D.prefs.ts=Date.now();
  D.firstDay=D.firstDay||todayKey();save();askNotify();go('home');setTimeout(()=>{confetti();SND.win()},300);
  if(CLOUD.auth&&!CLOUD.user)setTimeout(()=>showModal(`<div class="result"><div style="font-size:46px">☁️</div><h2>Keep your progress on all your devices?</h2><p>Sign in once with <b>your</b> Google account. Then your laptop, phone and office computer stay in step automatically.</p>
    <div class="mbtns"><button class="primary" onclick="closeModal(true);cloudSignIn()">Sign in with Google</button><button onclick="closeModal()">Later</button></div></div>`),1500)}
SCR.login=()=>{PIN.buf='';PIN.cb=loginPin;const L=getLock();if(L.until>Date.now())setTimeout(lockCountdown,20);
  return`<div class="card login">${avatarSVG(D.profile.avatar,'normal',110).replace('class="av"','class="av bounce"')}<h1>Hi ${esc(herName())}!</h1><p class="muted">Enter your 4-digit PIN</p>${pinHTML()}
  <p class="muted" style="font-size:12px;margin-top:16px">Version ${APP_VERSION}${CLOUD.user?' · ☁️ '+esc(CLOUD.user.email):''}</p><p style="font-size:12px"><a href="#supporter" onclick="SUPPORTER=true;go('supporter');return false">💜 Supporter view</a></p></div>`};
function loginPin(v){const L=getLock();if(L.until>Date.now()){lockCountdown();return}
  if(sha256(D.profile.salt+':'+v)===D.profile.pinHash){setLock({fails:0,until:0});askNotify();go('home');syncTime();setTimeout(reminderCheck,1500);setTimeout(()=>checkPacks(),2500)}
  else{L.fails=(L.fails||0)+1;if(L.fails>=5){L.until=Date.now()+30000;L.fails=0;setLock(L);lockCountdown()}else{setLock(L);pinMsg("That PIN doesn't match, try again.",true)}}}
function lockCountdown(){const L=getLock();const left=Math.ceil((L.until-Date.now())/1000);if(CUR.screen!=='login')return;
  if(left>0){pinMsg(`Too many tries. Please wait ${left} seconds.`,true);setTimeout(lockCountdown,1000)}else pinMsg('You can try again now.')}
function askNotify(){try{if(D.settings.reminderOn&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}}

/* ---------- HOME ---------- */
function greeting(){const h=Math.floor(istHM()/60);return h<12?'Good morning':h<17?'Good afternoon':'Good evening'}
function ringSVG(pct,label,sub){const r=42,c=2*Math.PI*r,p=clamp(pct,0,1);
  return`<svg viewBox="0 0 100 100" width="104" height="104" class="ring"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--soft)" stroke-width="10"/>
  <circle cx="50" cy="50" r="${r}" fill="none" stroke="${p>=1?'var(--good)':'var(--accent)'}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c*p} ${c}" transform="rotate(-90 50 50)"/>
  <text x="50" y="50" text-anchor="middle" font-size="20">${label}</text><text x="50" y="66" text-anchor="middle" font-size="10" style="fill:var(--muted);font-weight:500">${sub}</text></svg>`}
function practiceDaysInfo(){const S=stats();const tk=todayKey();const keys=Object.keys(S.days).filter(k=>k<tk).sort();return{S,tk,last:keys[keys.length-1]}}
function missedGap(){const{S,tk}=practiceDaysInfo();if(!D.firstDay)return null;
  for(let d=addDays(tk,-1),n=0;n<14&&d>=D.firstDay;d=addDays(d,-1),n++){if(S.days[d])continue;if(D.missReasons[d])return null;
    const gap=[d];let e=addDays(d,-1);while(e>=D.firstDay&&!S.days[e]&&!D.missReasons[e]&&gap.length<30){gap.push(e);e=addDays(e,-1)}return gap.reverse()}return null}
function setReason(r){const g=missedGap();if(g)g.forEach(d=>D.missReasons[d]=r);save();toast(r==='skip'?'Okay! Let\'s make today count 💜':'Thank you! Knowing why helps you plan better 💜');render()}
function missInsights(){const{S,tk}=practiceDaysInfo();if(!D.firstDay)return null;const wd=[0,0,0,0,0,0,0];const rs={};let missed=0;let d=D.firstDay;if(daysBetween(d,tk)>60)d=addDays(tk,-60);
  for(;d<tk;d=addDays(d,1)){if(!S.days[d]){missed++;wd[weekday(d)]++;const r=D.missReasons[d];if(r&&r!=='skip')rs[r]=(rs[r]||0)+1}}
  if(!missed)return{missed:0};const top=wd.indexOf(Math.max(...wd));const topR=Object.entries(rs).sort((a,b)=>b[1]-a[1])[0];
  const tips={Busy:'On busy days, even a 5-minute quiz on your phone keeps your streak alive.',Tired:'Try studying earlier in the day, when you have more energy.',Bored:'Start with a game or a story, then do a lesson. Fun first!',Forgot:'Keep the daily reminder on, and pick a time that suits you.','Not well':'Rest first. Your progress will wait for you.',Other:'Plan a fixed small time slot, like after dinner.'};
  return{missed,topDay:Math.max(...wd)>=2?WD[top]:null,topReason:topR?topR[0]:null,tip:topR?tips[topR[0]]:null}}
function planHTML(){const p=makePlan();const all=p.done.every(Boolean);
  return`<div class="card plan"><div class="planhead"><h3>🗓️ ${esc(buddyName())}'s plan for today</h3><span class="chip">${p.done.filter(Boolean).length}/${p.steps.length}</span></div>
  ${p.steps.map((s,i)=>`<div class="pstep${p.done[i]?' done':''}"><span class="pcheck">${p.done[i]?'✅':i+1}</span><div class="pbody"><b>${esc(s.label)}</b><small>${esc(s.why)}</small></div>${p.done[i]?'':`<button class="mini primary" onclick="${s.act}">Go</button>`}</div>`).join('')}
  ${all?(p.gift?'<p class="muted" style="text-align:center">🎁 Gift opened. Great day! 🌟</p>':`<div style="text-align:center"><button class="big green giftbtn" onclick="openGift()">🎁 Open your mystery gift!</button></div>`):''}</div>`}
function challengesHTML(){const list=getChallenges();return`<div class="card"><h3>🏅 This week's challenges</h3>${list.map(c=>`<div class="chal"><span>${c.done||c.v>=c.goal?'✅':'🎯'} ${esc(c.t)}</span><div class="bar"><i style="width:${c.v/c.goal*100}%"></i></div><small>${c.v}/${c.goal}</small></div>`).join('')}<p class="muted" style="font-size:12px">Each one gives +100 XP.</p></div>`}
SCR.home=()=>{
  const S=stats();const{last,tk}=practiceDaysInfo();const goal=P().goalMin;const todayMin=Math.floor(S.todaySec/60);const ph=isPhone();
  const ni=nextLessonIdx();const NL=LESSONS[ni];const gap=missedGap();const away=last&&!S.days[tk]?daysBetween(last,tk):0;
  let msg,mood='normal';
  if(!D.sessions.length)msg=ph?`Hi ${esc(herName())}! I'm ${esc(buddyName())}. Start with today's ${hcMode()?'High Court round: 20 questions in the exam mix':'Daily 10'}. Every option is explained, so you learn 4 facts per question!`:`Hi ${esc(herName())}! I'm ${esc(buddyName())}. Shall we take the Typing Quest to find your level?`;
  else if(S.todaySec>=goal*60){msg=`You did it! Today's goal is complete. 🎉`;mood='happy'}
  else if(S.todaySec>0){msg=`Great start today! Only ${Math.max(1,goal-todayMin)} more minutes to reach your goal.`;mood='happy'}
  else if(away>=3){msg=`Welcome back! I missed you. Let's start small and easy today.`;mood='sad'}
  else if(S.streak>0)msg=`Your ${S.streak}-day streak is waiting. A few minutes today keeps it going! 🔥`;
  else msg=rnd(['Welcome back! A few minutes today makes a big difference.','Small steps every day add up to big results. Ready?','You know more than you did last week. Let\'s add a little more today!']);
  const d10=dailySet();const d10done=Object.keys(d10.ans).length;const RI=hcMode()?roundInfo(d10):null;const dLab=RI?`${RI.first?'✅ ':''}Round ${RI.cur}`:'Daily 10';const dSub=RI?(RI.full?`${RI.rounds} round${RI.rounds>1?'s':''} done`:`${RI.inRound}/${RI.per}`):`${d10done}/${d10.ids.length}`;const due=dueCount();const ch=nextChapter();const ready=overallReady();
  const missed=gap?`<div class="card notice" style="margin-bottom:16px"><div class="hero">${avatarSVG(D.profile.avatar,'sad',64)}<div><h3>You missed ${gap.length===1?prettyDay(gap[0]):gap.length+' days ('+prettyDay(gap[0])+' to '+prettyDay(gap[gap.length-1])+')'}</h3>
    <p class="muted" style="margin:0">No worries at all! What happened? (This stays private.)</p><div class="reasons">${['Busy','Tired','Bored','Forgot','Not well','Other'].map(r=>`<button onclick="setReason('${r}')">${r}</button>`).join('')}<button onclick="setReason('skip')" style="background:transparent">Skip</button></div></div></div></div>`:'';
  const quest=!ph&&!D.questAsked&&S.passed<5?`<div class="card" style="margin-bottom:16px;border-left:6px solid var(--accent)"><div class="hero"><div style="font-size:44px">🧭</div><div style="flex:1"><h3>Take the Typing Quest</h3><p class="muted" style="margin:0">3 short levels, 45 seconds each. Your buddy finds what you already know, so you don't start from the very beginning.</p></div><button class="primary big" onclick="startQuest()">Start quest</button><button onclick="D.questAsked=true;save(true);render()" style="background:transparent">Not now</button></div></div>`:'';
  const gkCard=`<div class="card"><h3>${hcMode()?'⚖️ High Court prep today':'🧠 GK today'}</h3><div class="gkrow"><button class="gkbtn" onclick="startDaily()"><b>${RI?'🎯':'🔟'} ${dLab}</b><small>${dSub}</small></button>
    <button class="gkbtn" onclick="startReview()"><b>🔁 Review</b><small>${due} waiting</small></button>${ch?`<button class="gkbtn" onclick="openChapter('${ch.id}')"><b>📖 Story</b><small>${esc(ch.title)}</small></button>`:''}</div>
    ${hcMode()?`<div style="margin-top:8px">${readyBarsHTML()}</div>`:`<div class="muted" style="margin-top:8px">Exam readiness: <b>${ready}%</b></div><div class="bar"><i style="width:${ready}%"></i></div>`}</div>`;
  const wban=hcMode()&&isWeekend()&&writingOpenToday()?`<div class="card wban" onclick="go('writing')"><span>✍️</span><div><b>This week's writing practice is open</b><small>Précis, comprehension and essays · on paper · do it today or tomorrow</small></div><span>➜</span></div>`:'';
  if(ph){const p=makePlan();const allDone=p.done.every(Boolean);
    return`${missed}${wban}<div class="phero">${avatarSVG(D.profile.avatar,mood,56)}<div><b>${greeting()}, ${esc(herName())}!</b><small>${todayMin}/${goal} min today · 🧠 ${ready}% ready</small></div></div>
    <div class="pbig"><button class="primary" onclick="startDaily()"><span>${RI?'🎯':'🔟'}</span>${dLab}<small>${dSub}</small></button>
     <button onclick="startReview()"><span>🔁</span>Review<small>${due} waiting</small></button>
     ${ch?`<button onclick="openChapter('${ch.id}')"><span>📖</span>Story<small>${esc(ch.title)}</small></button>`:''}
     <button onclick="go('gk',{tab:'mock'})"><span>📝</span>Mock test<small>${hcMode()?'High Court pattern':'PSC marking'}</small></button></div>
    <div class="card plan compact"><div class="planhead"><b>🗓️ Today's plan</b><span class="chip">${p.done.filter(Boolean).length}/${p.steps.length}</span></div>
     ${p.steps.map((s,i)=>`<div class="pstep${p.done[i]?' done':''}" onclick="${p.done[i]?'':s.act}"><span class="pcheck">${p.done[i]?'✅':i+1}</span><div class="pbody"><b>${esc(s.label)}</b></div>${p.done[i]?'':'<span>➜</span>'}</div>`).join('')}
     ${allDone&&!p.gift?`<button class="green giftbtn" style="width:100%" onclick="openGift()">🎁 Open your gift!</button>`:''}</div>`}
  return`${missed}${wban}${quest}
  ${away>=3?`<div class="card" style="margin-bottom:16px;border-left:6px solid var(--accent2)"><div class="hero"><div style="font-size:40px">💪</div><div style="flex:1"><h3>It has been ${away} days</h3><p class="muted" style="margin:0">Start with a 2-minute warm-up so your fingers remember the way.</p></div><button class="green big" onclick="startWarmup()">Quick warm-up</button></div></div>`:''}
  <div class="grid homegrid"><div><div class="card" style="margin-bottom:16px"><div class="hero">${avatarSVG(D.profile.avatar,mood,110).replace('class="av"','class="av bounce"')}
    <div style="flex:1;min-width:240px"><h1>${greeting()}, ${esc(herName())}!</h1><div class="bubble">${msg}</div></div>
    <div><button class="primary big" onclick="startLesson(${Math.max(0,ni)})">▶ Continue<br><small style="font-weight:400">Lesson ${NL.n}: ${esc(NL.title)}</small></button></div></div></div>
   <div class="grid g4" style="margin-bottom:16px">
    <div class="card stat">${ringSVG(S.todaySec/(goal*60),todayMin+'/'+goal,'minutes')}<div><b>Today's goal</b><div class="muted">${S.todaySec>=goal*60?'Completed! ✅':'Keep going!'}</div></div></div>
    <div class="card stat"><div style="font-size:42px">🔥</div><div><div class="big">${S.streak}</div><b>day streak</b><div class="muted">Best: ${S.bestStreak}</div></div></div>
    <div class="card"><b>Speed goal: 40 WPM</b><div style="font-size:28px;font-weight:700">${S.recentWpm} <small class="muted" style="font-size:13px">WPM recent</small></div><div class="bar"><i style="width:${clamp(S.recentWpm/40*100,0,100)}%"></i></div><div class="muted" style="margin-top:6px">Best: ${S.bestWpm} · ${S.recentWpm>=40?'Goal reached! 🎯':(40-S.recentWpm)+' to go'}</div></div>
    <div class="card"><b>Level ${S.level}</b><div style="font-size:28px;font-weight:700">${S.xp} <small class="muted" style="font-size:13px">XP</small></div><div class="bar"><i style="width:${S.lvPct*100}%"></i></div><div class="muted" style="margin-top:6px">${S.lvTo-S.xp} XP to level ${S.level+1} · ⭐ ${S.stars}</div></div></div>
   <div class="grid g4">${[['journey','🗺️','Journey map','All lessons'],['speed','⚡','Speed tools','Sprints, Word Rush, tests'],['gk',hcMode()?'⚖️':'🧠',hcMode()?'High Court prep':'GK & Stories',hcMode()?'Rounds, English, GK, mocks, papers':'Quizzes, stories, mock tests'],['games','🎮','Games','Balloons, words, ghost race'],['practice','✍️','Practice','Weak keys, fingers, GK text'],['progress','📈','My progress','Speed, fingers, readiness'],['calendar','📅','Calendar','Your study days'],['badges','🏅','Badges & buddy','Outfits and rewards']].map(([s,i,t,d])=>`<button class="tile" onclick="go('${s}')"><span>${i}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>
  <div>${planHTML()}${gkCard}${challengesHTML()}</div></div>`};

/* ---------- JOURNEY ---------- */
function nodeHTML(L,i,open,list){const r=D.lessons[L.id]||{};const st=r.stars||0;const ps=!!r.passed;const cur=open&&!ps;const need=needRounds();const off=Math.round(Math.sin(i*1.1)*90)+100;
  return`<div class="node${ps?' done':''}${open?'':' locked'}${cur?' cur':''}" style="margin-left:${off}px">
    <div class="dot" ${open?`onclick="${list==='np'?`startNumpad(${i})`:`startLesson(${i})`}"`:''}>${open?L.n:'🔒'}</div>
    <div class="nodeinfo"><b>${esc(L.title)}</b>${starsHTML(st)} <small class="muted">🎯 ${targetWpm(L)} WPM${r.bestWpm?' · best '+r.bestWpm:''}${open&&!ps?' · rounds '+roundDots(r.good||0,need):''}${r.tested?' · tested out ✔':''}${r.skipped?' · moved on':''}</small></div>
    ${cur?avatarSVG(D.profile.avatar,'happy',46).replace('class="av"','class="av bounce" style="margin:0"'):''}</div>`}
SCR.journey=()=>{let h=`<h1>🗺️ Your journey</h1><p class="muted">A <b>good round</b> needs 90% accuracy and the lesson's speed target 🎯. Finish ${needRounds()} good round${needRounds()>1?'s':''} to open the next lesson (change the pace in Settings).
  ${!D.quest?` Already know some keys? <a href="#" onclick="startQuest();return false">Take the Typing Quest</a> to skip ahead.`:''}</p>`;
  let course=1;
  STAGES.forEach((S,si)=>{const ls=LESSONS.filter(L=>L.st===si);const got=ls.reduce((a,L)=>a+((D.lessons[L.id]||{}).stars||0),0);
    if(S.course===2&&course===1){course=2;h+=`<div class="coursehead"><h2>📘 Course 2: Numbers & Symbols</h2><p class="muted">${isPassed('sp4')?'Open! 🎉':'Opens when you reach <b>35 WPM</b> on the Speed Road. Your best so far: <b>'+((D.lessons.sp3||{}).bestWpm||(D.lessons.sp2||{}).bestWpm||(D.lessons.sp1||{}).bestWpm||0)+' WPM</b>.'}</p></div>`}
    h+=`<div class="card stage"><div class="stagehead"><span class="icon">${S.icon}</span><h2 style="margin:0">${esc(S.name)}</h2><span class="chip">⭐ ${got}/${ls.length*3}</span></div><div class="path">${ls.map(L=>nodeHTML(L,L.i,lessonOpen(L.i))).join('')}</div>
    ${si===5&&D.settings.keyboard==='desktop'?`<h3>🧮 Number pad (office keyboard)</h3><div class="path">${NUMPAD_LESSONS.map(L=>nodeHTML(L,L.i,npOpen(L.i),'np')).join('')}</div>`:''}</div>`});
  return h};

/* ---------- PRACTICE / SPEED / GAMES ---------- */
SCR.practice=()=>{const set=currentLetterSet();const full=set.length>=26;const wk=weakKeys();const sk=slowKeys();const wf=weakestFinger();
  const card=(i,t,d,fn,note)=>`<div class="card"><div style="font-size:34px">${i}</div><h3>${t}</h3><p class="muted">${d}</p>${note?`<p style="color:var(--warm);font-size:13px">${note}</p>`:''}<button class="primary" onclick="${fn}">Start</button></div>`;
  return`<h1>✍️ Practice</h1><p class="muted">Free practice counts for your daily goal and streak. Text uses only the keys you have learned, plus GK words.</p><div class="grid g3">
  ${card('🎯','Weak keys',wk.length?'Extra practice for: '+wk.map(x=>x.k.toUpperCase()).join(', '):'Finish a few lessons first.',"startPractice('weak')")}
  ${card('🐢','Slow keys',sk.length?'Keys where you pause: '+sk.map(x=>x.k.toUpperCase()).join(', '):'Type a little more and I will find them.',"startPractice('slow')")}
  ${card('✋','Finger drill',wf?`Your ${FNAME[wf.f].toLowerCase()} needs help (${wf.x.acc}%).`:'All fingers look fine so far!',wf?`startFingerDrill('${wf.f}')`:"toast('Keep typing; I will find your weakest finger.')")}
  ${card('🔤','GK words','Exam words using your keys: Periyar, Sanchi, Anamudi…',"startPractice('words')")}
  ${card('💬','GK sentences','One-line exam facts to type.',"startPractice('sentences')",full?'':'Best after you finish all the letters.')}
  ${card('📄','GK paragraph','Story paragraphs full of exam facts.',"startPractice('paragraph')",full?'':'Best after you finish all the letters.')}
  ${card('🔥','Quick warm-up','A 2-minute revision of the keys you know.','startWarmup()')}</div>`};
SCR.speed=()=>{const b=D.bests;const today=D.sessions.some(s=>s.sub==='check'&&dayKey(s.ts)===todayKey());
  return`<h1>⚡ Speed tools</h1><p class="muted">Short, fun bursts that build real speed. The Speed Road lessons hide the keyboard, so your eyes stay on the screen.</p>
  <div class="grid g3">
   <div class="card" style="text-align:center"><div style="font-size:44px">📏</div><h2>Daily speed check</h2><p class="muted">One minute a day. Watch your speed line climb on the Progress page.</p><p>${today?'✅ Done today':'Not done yet today'}</p><button class="primary big" onclick="startTest(1)">${today?'Again':'Start'}</button></div>
   <div class="card" style="text-align:center"><div style="font-size:44px">⚡</div><h2>Beat Yesterday</h2><p class="muted">30-second sprint on one sentence. 🥇 Gold = beat your best (${b.sprint||0} WPM).</p><button class="primary big" onclick="startSprint()">Sprint</button></div>
   <div class="card" style="text-align:center"><div style="font-size:44px">🔥</div><h2>Word Rush</h2><p class="muted">60 seconds of the 200 most used words. Build a giant combo!</p><button class="primary big" onclick="startWordRush()">Rush</button></div>
   <div class="card" style="text-align:center"><div style="font-size:44px">⛓️</div><h2>Combo Chain</h2><p class="muted">Letter groups like th, ing, tion, typed as one movement.</p><button class="primary big" onclick="startComboChain()">Chain</button></div>
   ${[2,5].map(m=>`<div class="card" style="text-align:center"><div style="font-size:44px">${m===2?'🏃‍♀️':'🏔️'}</div><h2>${m}-minute test</h2><p class="muted">Race your ghost. Best: ${b['test'+m]||0} WPM</p><button class="primary big" onclick="startTest(${m})">Start</button></div>`).join('')}</div>`};
SCR.games=()=>{const b=D.bests;return`<h1>🎮 Games</h1><p class="muted">Games use only the keys you have learned (and GK words!), and they count for your daily goal.</p><div class="grid g3">
   <div class="card" style="text-align:center"><div style="font-size:50px">🎈</div><h2>Balloon Pop</h2><p class="muted">Press the letter on each balloon. 60 seconds.</p><p>Best: <b>${b.balloon||0}</b></p><button class="primary big" onclick="go('game',{g:'balloon'})">Play</button></div>
   <div class="card" style="text-align:center"><div style="font-size:50px">🌧️</div><h2>Falling Words</h2><p class="muted">Type GK words before they land. 3 lives.</p><p>Best: <b>${b.falling||0}</b></p><button class="primary big" onclick="go('game',{g:'falling'})">Play</button></div>
   <div class="card" style="text-align:center"><div style="font-size:50px">👻</div><h2>Ghost Race</h2><p class="muted">Race a ghost at your best race speed.</p><p>Ghost: <b>${b.race||10} WPM</b></p><button class="primary big" onclick="startRace()">Play</button></div></div>`};

/* ---------- GK HUB ---------- */
function topicCards(sec){const ts=Object.entries(GKX.topics).filter(([t])=>topicSec(t)===sec);
  return`<div class="grid g3">${ts.map(([t,T])=>{const r=topicReady(t);return`<div class="card"><div style="font-size:32px">${T.icon}</div><h3>${esc(T.name)}</h3>${r?`<div class="bar"><i style="width:${r.pct}%"></i></div><p class="muted">${r.pct}% ready · ${r.learned}/${r.total} learned</p><button class="primary" onclick="startTopicQuiz('${t}')">Quiz (10)</button>`:'<p class="muted">New questions arriving soon.</p>'}</div>`}).join('')}</div>`}
SCR.gk=a=>{const hc=hcMode();const tab=a.tab||'today';
  const tabs=hc?[['today','🎯 Today'],['en','🔤 English'],['topics','🌏 GK'],['ma','➗ Maths'],['mock','📝 Mock & papers'],['write','✍️ Writing'],['stories','📖 Stories'],['cards','🃏 Cards']]:[['today','🔟 Today'],['stories','📖 Stories'],['topics','🗂️ Topics'],['cards','🃏 Fact cards'],['mock','📝 Mock test']];
  let body='';
  if(tab==='today'){const d=dailySet();const done=Object.keys(d.ans).length;const right=Object.values(d.ans).filter(Boolean).length;const due=dueCount();
    if(hc){const ri=roundInfo(d);
      body=`<div class="grid g3"><div class="card bigact"><div style="font-size:44px">🎯</div><h2>Daily round${ri.full?'s':''}</h2><p class="muted">20 questions in the exam mix: 9 English, 8 GK, 3 Maths. Round 1 is today's minimum; up to 6 rounds for bonus XP.</p>
        <p>${ri.full?`✅ ${ri.rounds} round${ri.rounds>1?'s':''} done · ${right}/${done} correct`:`Round ${ri.cur}: ${ri.inRound}/${ri.per}`}</p>
        <div class="rounddots">${Array.from({length:MAX_ROUNDS},(_,i)=>`<i class="${i<Math.floor(done/ROUND)?'on':''}">${i+1}</i>`).join('')}</div>
        <button class="primary big" onclick="startDaily()">${ri.full?(ri.rounds<MAX_ROUNDS?'▶ Bonus round':'All done 🏆'):done?'Continue':'Start'}</button></div>
      <div class="card bigact"><div style="font-size:44px">🔁</div><h2>Review</h2><p class="muted">Questions you missed come back after 1, 3 and 7 days until they stick.</p><p>${due} waiting</p><button class="primary big" onclick="startReview()">Review</button></div>
      <div class="card bigact"><div style="font-size:40px">📊</div><h2>Am I ready?</h2>${readyBarsHTML()}<p class="muted">${GKX.questions.length} questions in your library</p><button onclick="checkPacks(true)">📦 Check for new content</button></div></div>`}
    else body=`<div class="grid g3"><div class="card bigact"><div style="font-size:44px">🔟</div><h2>Daily 10</h2><p class="muted">10 exam questions, every option explained.</p><p>${done}/${d.ids.length} done${done?` · ${right} correct`:''}</p><button class="primary big" onclick="startDaily()">${done>=d.ids.length?'Done ✅':done?'Continue':'Start'}</button></div>
    <div class="card bigact"><div style="font-size:44px">🔁</div><h2>Review</h2><p class="muted">Questions you missed come back after 1, 3 and 7 days until they stick.</p><p>${due} waiting</p><button class="primary big" onclick="startReview()">Review</button></div>
    <div class="card bigact"><div style="font-size:44px">📊</div><h2>Exam readiness</h2><div style="font-size:40px;font-weight:800">${overallReady()}%</div><p class="muted">${GKX.questions.length} questions in your library</p><button onclick="checkPacks(true)">📦 Check for new content</button></div></div>`}
  if(tab==='write')body=SCR.writing().replace('<h1>✍️ Writing practice</h1>','');
  if(tab==='en')body=`<p class="muted">English is 50 of the 100 marks. Every topic here comes from what the High Court, SSC and Kerala PSC papers actually ask. Tags show where a question type comes from: <span class="srctag">HC</span> <span class="srctag">SSC</span> <span class="srctag">PSC</span></p>${topicCards('en')}`;
  if(tab==='ma')body=`<p class="muted">Only 10 marks, so keep it light: the basics, and skip what you are unsure of in the exam (−¼ for a wrong answer).</p>${topicCards('ma')}`;
  if(tab==='stories')body=GKX.series.map(s=>`<div class="card stage"><div class="stagehead"><span class="icon">${s.icon}</span><div><h2 style="margin:0">${esc(s.title)}</h2><small class="muted">${esc(s.blurb||'')}</small></div></div>
    <div class="chaps">${s.chapters.map((c,i)=>{const st=D.stories[c.id]||{};const open=chapterOpen(s,c);return`<button class="chap${st.done?' done':''}" ${open?`onclick="openChapter('${c.id}')"`:'disabled'}><b>${open?'':'🔒 '}Ch ${i+1}: ${esc(c.title)}</b><small>Level ${c.level||1} ${st.done?'· ✅ done':st.pages?'· '+st.pages+'/'+c.pages.length+' pages':''}</small></button>`}).join('')}</div></div>`).join('');
  if(tab==='topics')body=hc?`<p class="muted">GK is 40 of the 100 marks. Courts, laws and Kerala come up the most in High Court papers.</p>${topicCards('gk')}`:`<div class="grid g3">${Object.entries(GKX.topics).filter(([t])=>topicSec(t)==='gk').map(([t,T])=>{const r=topicReady(t);if(!r)return'';return`<div class="card"><div style="font-size:32px">${T.icon}</div><h3>${esc(T.name)}</h3><div class="bar"><i style="width:${r.pct}%"></i></div><p class="muted">${r.pct}% ready · ${r.learned}/${r.total} learned</p><button class="primary" onclick="startTopicQuiz('${t}')">Quiz (10)</button></div>`}).join('')}</div>`;
  if(tab==='cards'){const all=[];GKX.series.forEach(s=>s.chapters.forEach(c=>all.push(Object.assign({series:s},c))));const got=all.filter(c=>D.cards[c.id]).length;
    body=`<p class="muted">${got} of ${all.length} cards collected. Finish a story chapter and its quiz to collect its card.</p><div class="cardgrid">${all.map(c=>cardHTML(c,!!D.cards[c.id])).join('')}</div>`}
  if(tab==='mock'){const ms=D.sessions.filter(s=>s.type==='mock').slice(-6).reverse();const pl=mockPlan();
    const mockCard=hc?`<div class="card bigact"><div style="font-size:44px">📝</div><h2>High Court mock${pl?': '+pl.n+' questions':''}</h2><p>${pl&&pl.n===100?'40 GK, 50 English, 10 Maths in 75 minutes':pl?'A shorter mock (16 GK, 20 English, 4 Maths) in 30 minutes until the full test unlocks':'Unlocks when there are enough questions'}. <b>+1</b> correct, <b>−¼</b> wrong, <b>0</b> skipped.</p>
        <button class="primary big" ${pl?'':'disabled'} onclick="startMock()">Start mock test</button><p class="muted" style="font-size:12px">Best: ${D.bests['mock100']!==undefined?D.bests['mock100']+'/100':D.bests['mock40']!==undefined?D.bests['mock40']+'/40':'–'}</p></div>`
      :`<div class="card bigact"><div style="font-size:44px">📝</div><h2>Mock test${pl?': '+pl.n+' questions':''}</h2><p>Real Kerala PSC marking: <b>+1</b> correct, <b>−⅓</b> wrong, <b>0</b> skipped. ${pl&&pl.n===100?'75':'19'} minutes.</p><button class="primary big" ${pl?'':'disabled'} onclick="startMock()">Start mock test</button></div>`;
    const papers=hc?GKX.papers.map(p=>`<div class="card bigact"><div style="font-size:44px">📜</div><h2>${esc(p.title)}</h2><p class="muted">${esc(p.note||'The real questions from this exam.')}</p><p>${p.order.length} questions · ${p.mins||75} min</p><button class="primary big" onclick="startPaper('${p.id}')">Take this paper</button><p class="muted" style="font-size:12px">Best: ${D.bests['paper_'+p.id]!==undefined?D.bests['paper_'+p.id]+'/'+p.order.length:'not tried yet'}</p></div>`).join(''):'';
    body=`<div class="grid g3">${mockCard}${papers}</div>
    ${ms.length?`<div class="card" style="margin-top:16px"><h3>Recent tests</h3>${ms.map(s=>`<div class="setrow"><span>${prettyDay(dayKey(s.ts))}${s.sub&&s.sub.startsWith('paper:')?' · 📜 '+esc((GKX.papers.find(p=>'paper:'+p.id===s.sub)||{}).title||'paper'):''}</span><b>${s.score} / ${s.n}</b><small class="muted">✅${s.right} ❌${s.wrong}</small></div>`).join('')}</div>`:''}`}
  return`<h1>${hc?'⚖️ High Court prep':'🧠 GK & Stories'}</h1><div class="tabs">${tabs.map(([k,t])=>`<button class="${tab===k?'on':''}" onclick="go('gk',{tab:'${k}'})">${t}</button>`).join('')}</div>${body}`};

/* ---------- PROGRESS (+ finger report) ---------- */
SCR.progress=()=>{const S=stats();const wk=weakKeys();const fs=fingerStats();const ph=isPhone();
  const fcol={good:'#2FB36E',ok:'#F5B301',weak:'#E5484D',none:'#D8D4E4'};
  const flist=Object.entries(fs.F).filter(([f])=>f!=='TH').map(([f,x])=>`<button class="frow" onclick="${x.grade==='none'?'':`startFingerDrill('${f}')`}"><i style="background:${fcol[x.grade]}"></i><b>${FNAME[f]}</b><small>${x.grade==='none'?'not enough data':`${x.acc}% accuracy · ${x.ms||'–'} ms per key`}</small>${x.grade==='weak'?'<span class="chip">practise</span>':''}</button>`).join('');
  return`<h1>📈 My progress</h1>
  <div class="grid g4" style="margin-bottom:16px">${[['⏱️',fmtHM(S.totalSec),'Total study'],['🚀',S.bestWpm+' WPM','Best speed'],['🎯',S.recentWpm+' WPM','Recent speed'],['🧠',overallReady()+'%','Exam readiness'],['✅',S.passed,'Lessons passed'],['🗂️',S.cards,'Fact cards'],['🔥',S.bestStreak+(S.bestStreak===1?' day':' days'),'Best streak'],['🏅',Object.keys(D.badges).length+'/'+BADGES.length,'Badges']].map(([i,v,t])=>`<div class="card"><div style="font-size:24px">${i}</div><div style="font-size:22px;font-weight:700">${v}</div><div class="muted">${t}</div></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><h3>⌨️ Speed over time</h3><p class="muted" style="margin:0 0 8px">Dashed line = 40 WPM goal</p><canvas class="chart" id="chW"></canvas></div>
  <div class="card"><h3>⏱️ Minutes per day (last 14 days)</h3><p class="muted" style="margin:0 0 8px">Dashed line = daily goal</p><canvas class="chart" id="chM"></canvas></div></div>
  <div class="grid g2" style="margin-top:16px"><div class="card">${hcMode()?`<h3>⚖️ High Court readiness</h3>${readyBarsHTML()}<h3 style="margin-top:14px">By topic</h3>`:'<h3>🧠 Exam readiness by topic</h3>'}<div class="topicbars">${Object.entries(GKX.topics).map(([t,T])=>{const r=topicReady(t);return r?`<div><span>${T.icon} ${esc(T.name)}</span><div class="bar"><i style="width:${r.pct}%"></i></div><small>${r.pct}%</small></div>`:''}).join('')}</div></div>
  ${ph?'':`<div class="card"><h3>✋ Finger report</h3><div class="fingerwrap">${handsSVG('report')}<div class="flist">${flist}</div></div><p class="muted" style="font-size:12px">🟢 good · 🟡 needs practice · 🔴 weak. Tap a finger for a drill.</p></div>`}</div>
  ${ph?'':`<div class="card" style="margin-top:16px"><h3>🔑 Keys to watch</h3>${wk.length?`<div class="keychips">${wk.map(x=>`<span>${x.k==='space'?'Space':esc(x.k.toUpperCase())} · ${Math.round(x.rate*100)}% missed</span>`).join('')}</div><p><button class="primary" onclick="startPractice('weak')">Practise these keys</button></p>`:'<p class="muted">No weak keys yet. Great!</p>'}
  <p class="muted">Key map: greener keys are your strongest, redder keys need more practice.</p><div id="heat">${kbHTML()}</div></div>`}`};
SCR.progressAfter=()=>{const ss=D.sessions.filter(s=>s.wpm>0&&s.spd).slice(-40);drawChart($('#chW'),ss.map(s=>s.wpm),40,'line',ss.map(s=>prettyDay(dayKey(s.ts))));
  const S=stats();const tk=todayKey();const days=[];for(let i=13;i>=0;i--)days.push(addDays(tk,-i));drawChart($('#chM'),days.map(d=>Math.round((S.days[d]||0)/60)),P().goalMin,'bar',days.map(d=>d.slice(8)));
  const fs=fingerStats();const fcol={good:'#2FB36E',ok:'#F5B301',weak:'#E5484D',none:'#D8D4E4'};$$('.hands.report .fg').forEach(r=>{const x=fs.F[r.dataset.f];if(x)r.style.fill=fcol[x.grade]});
  const{agg}=keyAgg(40);$$('#heat .key').forEach(el=>{const c=el.dataset.code;let k=null;for(const[ch,m] of Object.entries(CHAR))if(m.code===c&&!m.shift){k=ch===' '?'space':ch;break}
    const v=k&&agg[k];if(!v||v[0]+v[1]<3){el.style.background='#ECE9F2';return}const r=v[1]/(v[0]+v[1]);const t=clamp(r/0.2,0,1);el.style.background=`hsl(${130-130*t},65%,${72-10*t}%)`})};
function drawChart(cv,vals,target,kind,labels){if(!cv)return;const dpr=window.devicePixelRatio||1;const W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const x=cv.getContext('2d');x.scale(dpr,dpr);
  const cs=getComputedStyle(document.body);const ink=cs.getPropertyValue('--muted'),acc=cs.getPropertyValue('--accent'),acc2=cs.getPropertyValue('--accent2');x.font='12px Segoe UI, sans-serif';x.fillStyle=ink;
  if(!vals.length||vals.every(v=>!v)&&kind==='line'){x.fillText('Your chart will appear after a few sessions.',20,H/2);return}
  const max=Math.max(target*1.15,...vals,5);const L=34,R=10,T=10,B=24;const pw=W-L-R,ph=H-T-B;const Y=v=>T+ph-(v/max)*ph;
  x.strokeStyle='rgba(128,128,150,.2)';x.lineWidth=1;for(let i=0;i<=4;i++){const v=max*i/4;x.beginPath();x.moveTo(L,Y(v));x.lineTo(W-R,Y(v));x.stroke();x.fillText(Math.round(v),4,Y(v)+4)}
  x.setLineDash([6,5]);x.strokeStyle='#FF8A4C';x.lineWidth=2;x.beginPath();x.moveTo(L,Y(target));x.lineTo(W-R,Y(target));x.stroke();x.setLineDash([]);const n=vals.length;
  if(kind==='bar'){const bw=pw/n*.65;vals.forEach((v,i)=>{const cx=L+pw*(i+.5)/n;x.fillStyle=v>=target?acc2:acc;x.fillRect(cx-bw/2,Y(v),bw,T+ph-Y(v));x.fillStyle=ink;x.fillText(labels[i],cx-8,H-6)})}
  else{x.strokeStyle=acc;x.lineWidth=3;x.beginPath();vals.forEach((v,i)=>{const px=L+(n===1?pw/2:pw*i/(n-1));i?x.lineTo(px,Y(v)):x.moveTo(px,Y(v))});x.stroke();
    x.fillStyle=acc;vals.forEach((v,i)=>{const px=L+(n===1?pw/2:pw*i/(n-1));x.beginPath();x.arc(px,Y(v),3.5,0,7);x.fill()});x.fillStyle=ink;x.fillText(labels[0]||'',L,H-6);if(n>1)x.fillText(labels[n-1],W-R-60,H-6)}}

/* ---------- CALENDAR ---------- */
SCR.calendar=a=>{const S=stats();const tk=todayKey();const ym=a.ym||tk.slice(0,7);const[y,m]=ym.split('-').map(Number);
  const first=ym+'-01';const dim=new Date(Date.UTC(y,m,0)).getUTCDate();const lead=(weekday(first)+6)%7;const goal=P().goalMin*60;
  let cells='';for(let i=0;i<lead;i++)cells+='<div class="c blank"></div>';let pr=0,ms=0;
  for(let d=1;d<=dim;d++){const k=ym+'-'+String(d).padStart(2,'0');const v=S.days[k]||0;let cl='';
    if(v>=goal){cl='done';pr++}else if(v>0){cl='part';pr++}else if(D.firstDay&&k>=D.firstDay&&k<tk){cl='miss';ms++}
    const r=D.missReasons[k];cells+=`<div class="c ${cl}${k===tk?' today':''}" title="${v?Math.round(v/60)+' min':r&&r!=='skip'?'Missed: '+r:''}">${d}${v?`<small>${Math.round(v/60)}m</small>`:cl==='miss'&&r&&r!=='skip'?`<small>${esc(r)}</small>`:''}</div>`}
  const prevM=new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7),nextM=new Date(Date.UTC(y,m,1)).toISOString().slice(0,7);
  const ins=missInsights();const title=new Date(Date.UTC(y,m-1,1)).toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'});
  return`<h1>📅 Study calendar</h1><div class="grid g2"><div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
   <button onclick="go('calendar',{ym:'${prevM}'})">◀</button><h2 style="margin:0">${title}</h2><button onclick="go('calendar',{ym:'${nextM}'})" ${nextM>tk.slice(0,7)?'disabled':''}>▶</button></div>
   <div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="h">${d}</div>`).join('')}${cells}</div>
   <p style="margin-top:12px"><span class="lg"><i style="background:#2FB36E"></i>Goal done</span><span class="lg"><i style="background:#FFD36A"></i>Partly done</span><span class="lg"><i style="background:#FFD6D6"></i>Missed</span></p></div>
   <div class="card"><h3>This month</h3><p>✅ Studied on <b>${pr}</b> day${pr===1?'':'s'} · 💤 Missed <b>${ms}</b></p><p>🔥 Streak: <b>${S.streak}</b> · Best: <b>${S.bestStreak}</b></p>
   <h3 style="margin-top:18px">What helps you</h3>${ins&&ins.missed?`${ins.topDay?`<p>📌 You miss most on <b>${ins.topDay}</b>. Try a short 5-minute quiz that day.</p>`:''}${ins.topReason?`<p>📌 The most common reason is <b>${esc(ins.topReason)}</b>. ${esc(ins.tip)}</p>`:'<p class="muted">When you tell me why you missed a day, I will show you helpful patterns here.</p>'}`:'<p class="muted">No missed days so far. Wonderful! 🌟</p>'}
   <p class="muted" style="margin-top:18px">Dates use ${D.settings.netTime&&TIME.synced?'internet time (IST)':'this device\'s clock (offline)'}.</p></div></div>`};

/* ---------- BADGES, BUDDIES, OUTFITS ---------- */
SCR.badges=()=>{const S=stats();
  return`<h1>🏅 Badges & buddy</h1><div class="grid g4">${BADGES.map(b=>{const g=D.badges[b.id];return`<div class="badge${g?'':' off'}"><div class="bi">${b.i}</div><b>${b.n}</b><small>${b.d}</small>${g?`<small>✔ ${prettyDay(dayKey(g))}</small>`:''}</div>`}).join('')}</div>
  <div class="card" style="margin-top:20px"><h2>👗 Outfits</h2><p class="muted">Win outfits from the 🎁 mystery gift when you finish your daily plan.</p>
  <div class="avgrid"><div class="avopt${!D.rewards.outfit?' sel':''}" onclick="D.rewards.outfit='';save();render()">${avatarSVG(D.profile.avatar,'normal',64,'')}<b>No outfit</b></div>
  ${OUTFITS.map(o=>{const own=D.rewards.outfits.includes(o.id);return`<div class="avopt${D.rewards.outfit===o.id?' sel':''}${own?'':' locked'}" ${own?`onclick="D.rewards.outfit='${o.id}';save();render()"`:''}>${own?'':'<span class="lockbadge">🎁</span>'}${avatarSVG(D.profile.avatar,'happy',64,o.id)}<b>${o.icon} ${o.name}</b></div>`}).join('')}</div></div>
  <div class="card" style="margin-top:20px"><h2>Your buddies</h2><div class="avgrid">${AVATARS.map(a=>{const ok=avatarUnlocked(a,S);const sel=a.id===D.profile.avatar;return`<div class="avopt${sel?' sel':''}${ok?'':' locked'}" ${ok?`onclick="pickAvatar('${a.id}')"`:''}>${ok?'':'<span class="lockbadge">🔒</span>'}${avatarSVG(a.id,sel?'happy':'normal',72,sel?D.rewards.outfit:'')}<b>${a.name}</b><small>${ok?(sel?'Your buddy':'Tap to choose'):a.unlock.txt}</small></div>`}).join('')}</div>
  <p style="margin-top:14px">Buddy's name: <input maxlength="16" value="${esc(D.profile.buddyName)}" placeholder="${esc((AVATARS.find(a=>a.id===D.profile.avatar)||AVATARS[0]).name)}" onchange="D.profile.buddyName=this.value.trim();save();toast('Buddy name saved')"></p></div>`};
function pickAvatar(id){D.profile.avatar=id;save();toast('Say hello to '+buddyName()+'! 👋');render()}

/* ---------- SETTINGS ---------- */
function seg(key,opts,obj){obj=obj||'settings';const cur=D[obj][key];return`<div class="seg">${opts.map(([v,t])=>`<button class="${cur===v?'on':''}" onclick="setSetting('${key}',${typeof v==='string'?`'${v}'`:v},'${obj}')">${t}</button>`).join('')}</div>`}
function setSetting(k,v,obj){obj=obj||'settings';D[obj][k]=v;if(obj==='prefs')D.prefs.ts=Date.now();save(obj==='settings');if(k==='reminderOn'&&v)askNotify();if(k==='netTime'){if(v)syncTime();else TIME.synced=false}if(k==='share')pushShare();render()}
function savePref(k,v){D.prefs[k]=v;D.prefs.ts=Date.now();save();if(k==='supporterEmail')pushShare();toast('Saved ✔')}
SCR.settings=()=>{const ph=isPhone();const themes=THEMES.filter(t=>D.rewards.themes.includes(t.id));
  return`<h1>⚙️ Settings</h1><div class="grid g2">
 <div class="card"><h3>🎯 Exam focus</h3><p class="muted">High Court mode follows the High Court Assistant paper: English 50, GK 40, Maths & Reasoning 10, with −¼ marking. Kerala PSC mode is GK only with −⅓ marking. Your progress is kept either way.</p>
  <div class="setrow"><span>Preparing for</span>${seg('exam',[['hc','⚖️ High Court Assistant'],['psc','🌴 Kerala PSC']],'prefs')}</div></div>
 <div class="card"><h3>☁️ Sync across devices</h3>${!CLOUD.auth?'<p class="muted">Sync works when you open the app from its link online.</p>':CLOUD.user?`<p>✅ Signed in as <b>${esc(CLOUD.user.email)}</b>. Progress syncs automatically to your laptop, phone and office.</p><button onclick="cloudPush().then(()=>toast('☁️ Synced'))">Sync now</button> <button onclick="cloudSignOut()">Sign out</button>`:`<p class="muted">Sign in once with <b>your</b> Google account on each device. Then everything stays in step.</p><button class="primary" onclick="cloudSignIn()">Sign in with Google</button>`}</div>
 <div class="card"><h3>💜 Share with a supporter</h3><p class="muted">Let someone you trust see your study days, speed and topic readiness, so they know how to help. Never your missed-day reasons or PIN. Turn it off any time.</p>
  <div class="setrow"><span>Share my progress</span>${seg('share',[[true,'On'],[false,'Off']],'prefs')}</div>
  <div class="setrow"><span>Supporter's Google email</span><input type="email" value="${esc(P().supporterEmail)}" placeholder="name@gmail.com" onchange="savePref('supporterEmail',this.value.trim())"></div>
  <div class="setrow"><span>His WhatsApp number (for 🙋‍♀️ Ask for help)</span><input type="tel" value="${esc(P().helpPhone)}" placeholder="91XXXXXXXXXX" onchange="savePref('helpPhone',this.value.trim())"></div>
  ${P().share&&!CLOUD.user?'<p style="color:var(--warm)">Sharing needs sync: please sign in with Google above.</p>':''}${P().share&&P().supporterEmail&&CLOUD.user?'<p>✅ Shared with '+esc(P().supporterEmail)+'</p>':''}</div>
 <div class="card"><h3>Practice</h3>
  ${ph?'':`<div class="setrow"><span>Keyboard</span>${seg('keyboard',[['laptop','💻 Laptop'],['desktop','🖥️ Desktop']])}</div>`}
  <div class="setrow"><span>Learning pace<br><small class="muted">Good rounds needed per lesson</small></span>${seg('pace',[['relaxed','Relaxed (3)'],['normal','Normal (2)'],['fast','Fast (1)']],'prefs')}</div>
  <div class="setrow"><span>Daily goal</span>${seg('goalMin',[[10,'10'],[15,'15'],[20,'20'],[30,'30 min']],'prefs')}</div>
  <div class="setrow"><span>Sounds</span>${seg('sound',[[true,'On'],[false,'Off']])}</div>
  <div class="setrow"><span>Daily reminder</span><span>${seg('reminderOn',[[true,'On'],[false,'Off']])} <input type="time" value="${D.settings.reminderTime}" onchange="D.settings.reminderTime=this.value;D.remindedOn=null;save(true);toast('Reminder time saved')"></span></div>
  <div class="setrow"><span>Typing Quest<br><small class="muted">Find your level and skip ahead</small></span><button onclick="startQuest()">🧭 Take the quest</button></div></div>
 <div class="card"><h3>Look</h3>
  <div class="setrow"><span>Theme</span><div class="seg">${themes.map(t=>`<button class="${D.settings.theme===t.id?'on':''}" onclick="setSetting('theme','${t.id}')">${t.name}</button>`).join('')}</div></div>
  <p class="muted" style="font-size:12px">More themes unlock at levels 3, 5 and 7, or from mystery gifts.</p>
  <div class="setrow"><span>Typing text size</span>${seg('textSize',[['s','Small'],['m','Medium'],['l','Large']])}</div>
  <div class="setrow"><span>Layout</span>${seg('mode',[['auto','Auto'],['desktop','💻 Computer'],['phone','📱 Phone']])}</div>
  <div class="setrow"><span>Buddy & outfits</span><button onclick="go('badges')">Change</button></div>
  <div class="setrow"><span>PIN</span><button onclick="go('changepin',{step:'old'})">Change PIN</button></div>
  <div class="setrow"><span>💡 My ideas</span><button onclick="go('ideas')">See ideas</button></div>
  <div class="setrow"><span>Internet time</span>${seg('netTime',[[true,'On'],[false,'Off']])}</div></div>
 <div class="card"><h3>📦 Content & backup</h3><p class="muted">New stories and questions download automatically when online.</p>
  <div class="mbtns" style="justify-content:flex-start"><button onclick="checkPacks(true)">📦 Check for new content</button><button onclick="loadPackFile()">📂 Load a content file</button></div>
  <div class="mbtns" style="justify-content:flex-start"><button class="primary" onclick="saveProgress()">💾 Save my progress</button><button onclick="importFile(false)">📂 Load progress</button><button class="green" onclick="shareProgress()">📤 Share on WhatsApp</button></div>
  <p class="muted" style="font-size:12px">With sync on, you don't need these. They're a backup, or for a computer without sync.</p></div>
 <div class="card"><h3>About</h3><p><b>Typing Journey</b> · Version ${APP_VERSION} · ${APP_DATE}</p>
  <p class="muted" style="font-size:13px;margin-bottom:4px"><b>What's new in 3.0 and 3.1</b></p><ul class="muted" style="font-size:13px;margin-top:0;padding-left:18px">
  <li>Letters course up to 35 WPM, then Numbers & Symbols, then 40 WPM</li><li>Speed tools: sprints, Word Rush, Combo Chain, daily speed check</li><li>Finger report, slow keys, smart buddy plan and tips, Typing Quest</li>
  <li>GK stories, Daily 10, review, topic readiness, mock tests with photos</li><li>⚖️ High Court mode (3.1): English, GK and Maths in the exam mix, daily rounds of 20, High Court mocks with −¼ marking, the 2022 and 2024 papers</li><li>Phone quiz mode, cloud sync, supporter view, ask for help</li><li>Outfits, themes, mystery gifts, weekly challenges</li><li>💡 Idea button on every screen</li></ul>
  <p class="muted" style="font-size:13px;margin:0">2.0 · 26 Nov 2026: speed targets, learning pace, review lessons.<br>1.0 · 24 Nov 2026: first release.</p></div></div>`};
SCR.changepin=a=>{const st=a.step;PIN.buf='';
  PIN.cb=st==='old'?(v=>{if(pinHash(v)===D.profile.pinHash)go('changepin',{step:'new'});else pinMsg("That PIN doesn't match.",true)}):st==='new'?(v=>{SETUP.np=v;go('changepin',{step:'confirm'})}):(v=>{if(v===SETUP.np){D.profile.salt=uid();D.profile.pinHash=pinHash(v);D.profile.pinSetAt=Date.now();save();toast('PIN changed ✔ (on all your synced devices)');go('settings')}else go('changepin',{step:'new',bad:1})});
  if(a.bad)setTimeout(()=>pinMsg("They didn't match. Choose the new PIN again.",true),20);
  return`<div class="card login" style="margin:30px auto"><h2>${st==='old'?'Enter your current PIN':st==='new'?'Choose a new 4-digit PIN':'Type the new PIN again'}</h2>${pinHTML()}<p><button onclick="go('settings')">Cancel</button></p></div>`};

/* ---------- REMINDER ---------- */
function reminderCheck(){if(!D.profile.pinHash||!D.settings.reminderOn||['login','setup','supporter'].includes(CUR.screen))return;
  const tk=todayKey();if(D.remindedOn===tk)return;const[h,m]=D.settings.reminderTime.split(':').map(Number);if(istHM()<h*60+m)return;
  const S=stats();if(S.todaySec>=P().goalMin*60)return;D.remindedOn=tk;save(true);
  const left=Math.max(1,P().goalMin-Math.floor(S.todaySec/60));const txt=`⏰ Time to study, ${herName()}! ${left} minute${left>1?'s':''} to reach today's goal.`;
  if(['type','game','quiz','mock'].includes(CUR.screen))toast(txt,6000);
  else showModal(`<div class="result">${avatarSVG(D.profile.avatar,'happy',90)}<h2>Study time! ⏰</h2><p>${esc(buddyName())} says: ${left} minute${left>1?'s':''} to reach today's goal. Shall we?</p>
   <div class="mbtns"><button class="primary" onclick="closeModal();go('home')">Show my plan</button><button onclick="closeModal()">Later</button></div></div>`);
  try{if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification("Typing Journey",{body:txt})}catch(e){}}

/* ---------- KEY ROUTER & START ---------- */
document.addEventListener('keydown',e=>{
  if(MODAL){if(e.key==='Enter'){const b=$('#modal .primary');const tag=document.activeElement&&document.activeElement.tagName;if(b&&tag!=='BUTTON'&&tag!=='TEXTAREA'&&tag!=='INPUT'){e.preventDefault();b.click()}}else if(e.key==='Escape'){e.preventDefault();closeModal()}return}
  const tag=(document.activeElement&&document.activeElement.tagName)||'';
  if(CUR.screen==='type'&&TY){if(tag==='SELECT'||tag==='INPUT')document.activeElement.blur();typerKey(e);return}
  if(CUR.screen==='game'&&G){if(tag==='SELECT'||tag==='INPUT')document.activeElement.blur();gameKey(e);return}
  if(CUR.screen==='quiz'&&QZ&&tag!=='INPUT'){quizKey(e);return}
  if(PIN.cb&&$('.pinboxes')&&tag!=='INPUT'){if(/^\d$/.test(e.key)){e.preventDefault();pinPress(e.key)}else if(e.key==='Backspace'){e.preventDefault();pinPress('back')}}});
window.addEventListener('online',()=>{syncTime();checkPacks()});
window.addEventListener('resize',()=>{if(CUR.screen==='progress')SCR.progressAfter();if(CUR.screen==='supporter')SCR.supporterAfter()});
window.addEventListener('hashchange',()=>{if(/supporter/.test(location.hash)&&!SUPPORTER){SUPPORTER=true;go('supporter')}});
let lastDay=null;
setInterval(()=>{updateClock();reminderCheck();const tk=todayKey();if(lastDay&&tk!==lastDay&&CUR.screen==='home')render();lastDay=tk},30000);
setInterval(syncTime,15*60000);setInterval(()=>checkPacks(),6*3600000);
applyLook();cloudInit();
if(SUPPORTER)go('supporter');else if(!D.profile.pinHash)go('setup',{step:'welcome'});else go('login');
syncTime();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
