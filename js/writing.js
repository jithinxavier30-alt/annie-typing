'use strict';
/* ================= WRITING PRACTICE (High Court descriptive test) =================
   A new task opens every Saturday (pack kind "writing"). She writes on paper with a timer, photographs the pages,
   checks herself against a model answer and checklist (score out of 60), and the photos are saved to her account.
   If sharing is on, her supporter sees the photos in the Supporter view and can download them. */
let WR=null;           // current attempt {task, mode, start, mins, photos:[dataURL], checks:{}}
const WMODES={full:{name:'Full test',mins:60,parts:['precis','comp','essays'],icon:'📝'},precis:{name:'Précis only',mins:15,parts:['precis'],icon:'✂️'},
  comp:{name:'Comprehension only',mins:20,parts:['comp'],icon:'📖'},essay:{name:'One essay',mins:15,parts:['essay1'],icon:'✍️'}};
function writingTasks(){const out=[];Object.values(loadPacks()).forEach(pk=>{if(pk.writing&&pk.writing.precis)out.push(Object.assign({id:pk.id},pk.writing))});
  return out.sort((a,b)=>String(b.date).localeCompare(String(a.date)))}
function currentTask(){const tk=todayKey();return writingTasks().find(t=>t.date<=tk)||null}
function nextTask(){const tk=todayKey();const f=writingTasks().filter(t=>t.date>tk);return f.length?f[f.length-1]:null}
const isWeekend=()=>{const w=weekday(todayKey());return w===6||w===0};
function writingOpenToday(){const t=currentTask();return t&&!(D.writing[t.id]&&D.writing[t.id].full)}
const wcount=s=>String(s||'').trim().split(/\s+/).filter(Boolean).length;

/* ---------- hub ---------- */
SCR.writing=()=>{const t=currentTask();const nx=nextTask();const hist=Object.entries(D.writing).filter(([,x])=>!x.full).sort((a,b)=>b[1].ts-a[1].ts);
  if(!t)return`<h1>✍️ Writing practice</h1><div class="card"><p>The first task opens on <b>${nx?prettyDay(nx.date):'Saturday'}</b>. A new one opens every Saturday, and you can do it on Saturday or Sunday.</p></div>`;
  const r=D.writing[t.id]||{};
  return`<h1>✍️ Writing practice</h1><p class="muted">The High Court written test: 60 minutes, 60 marks, straight after the objective paper. Write on paper, just like the exam. Then take photos and check yourself.</p>
  <div class="card" style="border-left:6px solid var(--accent)"><div class="qmeta">This week · opened ${prettyDay(t.date)}</div><h2 style="margin:4px 0">${esc(t.title||'Writing task')}</h2>
   <p class="muted">Précis (10) · Comprehension, 10 questions (20) · 2 short essays of 150 words (30)</p>
   ${r.full?`<p>✅ Done · your score <b>${r.score}/60</b></p>`:''}
   <div class="grid g2">${Object.entries(WMODES).map(([k,m])=>`<button class="tile" onclick="startWriting('${t.id}','${k}')"><span>${m.icon}</span><b>${m.name}</b><small>${m.mins} minutes${k==='full'?' · like the exam':''}</small></button>`).join('')}</div>
   <p class="muted" style="font-size:13px">Busy day? Do one part now and the rest later. The full test counts as this week's practice.</p></div>
  ${nx?`<p class="muted">Next task opens ${prettyDay(nx.date)}.</p>`:''}
  <h2>My past practice</h2>${hist.length?hist.map(([id,x])=>`<div class="card" style="margin:8px 0"><div class="setrow"><span>${prettyDay(dayKey(x.ts))} · ${esc(x.title||'')} · ${esc(WMODES[x.mode]?WMODES[x.mode].name:'')}</span><b>${x.score}/${x.max}</b></div>${x.photos?`<small class="muted">📷 ${x.photos} photo${x.photos>1?'s':''} saved${x.shared?' and shared':''}</small>`:''}
   ${x.fb?`<div class="mbtns" style="justify-content:flex-start"><button class="green" onclick="showFeedback('${id}')">💬 Feedback from ${esc(x.fb.from||'your supporter')}${x.fb.marks!=null&&x.fb.marks!==''?` · ${x.fb.marks}/${x.max}`:''}${x.fbSeen?'':' 🆕'}</button></div>`:''}</div>`).join(''):'<p class="muted">Nothing yet. Your scores will show here week by week.</p>'}`};

/* ---------- the timed test ---------- */
function startWriting(id,mode){const task=writingTasks().find(t=>t.id===id);if(!task)return;const m=WMODES[mode];
  showModal(`<div class="result"><div style="font-size:50px">${m.icon}</div><h2>${m.name}: ${m.mins} minutes</h2>
   <p>Keep paper and pen ready. Write your answers by hand, like the real exam.</p><p class="muted">When you finish, take a clear photo of each page in good light.</p>
   <div class="mbtns"><button class="primary big" onclick="closeModal(true);beginWriting('${id}','${mode}')">Start the timer</button><button onclick="closeModal()">Later</button></div></div>`)}
function beginWriting(id,mode){const task=writingTasks().find(t=>t.id===id);WR={task,mode,start:Date.now(),mins:WMODES[mode].mins,photos:[],checks:{},essayPick:[]};go('wtest')}
function partHTML(p,t){
  if(p==='precis')return`<div class="card wpart"><h2>✂️ Précis <small class="muted">(10 marks)</small></h2><p class="muted">Read the passage and write a précis in about <b>${t.precis.target||Math.round(wcount(t.precis.passage)/3)} words</b> (one-third of its length). Give it a short title.</p><div class="wpass">${t.precis.passage.split(/\n+/).map(x=>`<p>${esc(x)}</p>`).join('')}</div><small class="muted">${wcount(t.precis.passage)} words</small></div>`;
  if(p==='comp')return`<div class="card wpart"><h2>📖 Comprehension <small class="muted">(10 × 2 = 20 marks)</small></h2><p class="muted">Read the passage and answer each question in <b>not more than three sentences</b>.</p><div class="wpass">${t.comp.passage.split(/\n+/).map(x=>`<p>${esc(x)}</p>`).join('')}</div><ol class="wq">${t.comp.questions.map(q=>`<li>${esc(q.q)}</li>`).join('')}</ol></div>`;
  if(p==='essays'||p==='essay1')return`<div class="card wpart"><h2>✍️ Short essay${p==='essays'?'s':''} <small class="muted">(${p==='essays'?'2 × 15 = 30':'15'} marks)</small></h2><p class="muted">Write on <b>${p==='essays'?'any two':'any one'}</b> of these topics, about <b>150 words</b> each.</p><ol class="wq">${t.essays.map(e=>`<li>${esc(e.topic)}</li>`).join('')}</ol></div>`;return''}
SCR.wtest=()=>{if(!WR)return'<p>No task.</p>';const left=WR.mins*60-(Date.now()-WR.start)/1000;
  return`<div class="quizwrap"><div class="qtop"><b>✍️ ${esc(WMODES[WR.mode].name)}</b><span class="chip" id="wT">⏱ ${fmtTime(left)}</span><button class="primary" onclick="finishWriting()">I'm done ➜</button></div>
  ${WMODES[WR.mode].parts.map(p=>partHTML(p,WR.task)).join('')}
  <div class="mbtns"><button class="primary big" onclick="finishWriting()">I'm done: add photos ➜</button></div></div>`};
SCR.wtestAfter=()=>{clearInterval(WR.timer);WR.timer=setInterval(()=>{const left=WR.mins*60-(Date.now()-WR.start)/1000;const el=$('#wT');if(!el){clearInterval(WR.timer);return}
  el.textContent=left>0?'⏱ '+fmtTime(left):'⏰ Time up';if(left<=0&&!WR.beeped){WR.beeped=true;SND.win&&SND.win();toast('⏰ Time is up! Finish your sentence and put the pen down.',6000)}},1000)};
function finishWriting(){clearInterval(WR.timer);WR.secs=Math.round((Date.now()-WR.start)/1000);go('wphotos')}

/* ---------- photos ---------- */
SCR.wphotos=()=>`<div class="quizwrap"><div class="card"><h2>📷 Photos of your pages</h2><p class="muted">Take a clear photo of each page, flat, in good light. Up to 6 photos.</p>
  <input type="file" id="wImg" accept="image/*" capture="environment" multiple style="display:none" onchange="addWPhotos(this.files)">
  <div class="mbtns"><button class="primary big" onclick="$('#wImg').click()">📷 Take or add a photo</button></div>
  <div class="wthumbs">${WR.photos.map((p,i)=>`<div><img src="${p}" alt="page ${i+1}"><button onclick="WR.photos.splice(${i},1);render()">✕</button></div>`).join('')}</div>
  <div class="mbtns"><button class="${WR.photos.length?'primary':''} big" onclick="go('wcheck')">${WR.photos.length?'Next: check my answers ➜':'Skip photos and check ➜'}</button></div></div></div>`;
function shrinkImage(file,maxSide,q){return new Promise((res,rej)=>{const img=new Image();const url=URL.createObjectURL(file);
  img.onload=()=>{const s=Math.min(1,maxSide/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',q))};
  img.onerror=()=>{URL.revokeObjectURL(url);rej()};img.src=url})}
async function addWPhotos(files){for(const f of Array.from(files||[])){if(WR.photos.length>=6){toast('Up to 6 photos.');break}
    try{let d=await shrinkImage(f,1400,.62);if(d.length>700000)d=await shrinkImage(f,1100,.5);if(d.length>900000)d=await shrinkImage(f,900,.45);WR.photos.push(d)}catch(e){toast('Could not read that photo. Try again.')}}
  render()}

/* ---------- self-check ---------- */
const ESSAY_CHECKS=['Stays on the topic from start to end','Has an opening, 2 or 3 clear points, and an ending','Each point has a reason or an example','About 150 words (not much more or less)','Simple, correct sentences and spellings'];
const PRECIS_CHECKS=['About one-third of the passage length','Has a short, fitting title','Keeps all the main points (see the list)','Written in my own words, not copied lines','No examples, numbers or details that are not needed'];
function wck(k){WR.checks[k]=!WR.checks[k];const el=$('#wsc');if(el)el.textContent=wScore().total;const b=document.querySelector(`[data-ck="${k}"]`);if(b)b.classList.toggle('on',!!WR.checks[k])}
function wScore(){const c=WR.checks;const parts=WMODES[WR.mode].parts;let p=0,cm=0,e=0,max=0;
  if(parts.includes('precis')){p=PRECIS_CHECKS.filter((_,i)=>c['p'+i]).length*2;max+=10}
  if(parts.includes('comp')){cm=WR.task.comp.questions.filter((_,i)=>c['c'+i]).length*2;max+=20}
  const ne=parts.includes('essays')?2:parts.includes('essay1')?1:0;for(let j=0;j<ne;j++)e+=ESSAY_CHECKS.filter((_,i)=>c['e'+j+'_'+i]).length*3;max+=ne*15;
  return{p,c:cm,e,total:p+cm+e,max}}
const ckBtn=(k,txt)=>`<button class="wck${WR.checks[k]?' on':''}" data-ck="${k}" onclick="wck('${k}')"><span>✔</span>${txt}</button>`;
SCR.wcheck=()=>{const t=WR.task;const parts=WMODES[WR.mode].parts;const ne=parts.includes('essays')?2:parts.includes('essay1')?1:0;
  return`<div class="quizwrap"><div class="qtop"><b>✅ Check my answers</b><span class="chip">Score <b id="wsc">${wScore().total}</b> / ${wScore().max}</span></div>
  <p class="muted">Compare your paper with these model points. Tap each line you did well. Be honest; it is only for you. 🙂</p>
  ${parts.includes('precis')?`<div class="card wpart"><h2>✂️ Précis</h2><h3>A model précis</h3><div class="wmodel">${t.precis.title?`<b>${esc(t.precis.title)}</b><br>`:''}${esc(t.precis.model)}</div><small class="muted">${wcount(t.precis.model)} words</small>
    <h3>Main points it must keep</h3><ul>${(t.precis.points||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>My précis…</h3>${PRECIS_CHECKS.map((x,i)=>ckBtn('p'+i,x)).join('')}</div>`:''}
  ${parts.includes('comp')?`<div class="card wpart"><h2>📖 Comprehension</h2><p class="muted">Tap a question if your answer had its key point, in three sentences or fewer.</p>${t.comp.questions.map((q,i)=>`<div class="wcq"><b>${i+1}. ${esc(q.q)}</b><div class="muted">Key point: ${esc((q.points||[]).join(' '))}</div>${ckBtn('c'+i,'My answer had this')}</div>`).join('')}</div>`:''}
  ${ne?`<div class="card wpart"><h2>✍️ Essay${ne>1?'s':''}</h2><p class="muted">Ideas you could have used:</p>${t.essays.map(e=>`<details><summary>${esc(e.topic)}</summary><ul>${(e.points||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}
    ${Array.from({length:ne},(_,j)=>`<h3>Essay ${j+1}</h3>${ESSAY_CHECKS.map((x,i)=>ckBtn('e'+j+'_'+i,x)).join('')}`).join('')}</div>`:''}
  <div class="mbtns"><button class="primary big" onclick="saveWriting()">Save ${WR.photos.length?'and upload photos':'my score'} ✅</button></div></div>`};
async function saveWriting(){const sc=wScore();const t=WR.task;const sid=uid();const share=!!(P().share&&P().supporterEmail);
  const rec={title:t.title,mode:WR.mode,score:sc.total,max:sc.max,parts:{p:sc.p,c:sc.c,e:sc.e},photos:WR.photos.length,shared:false,ts:nowMs(),sub:sid,task:t.id};
  D.writing[sid]=rec;if(WR.mode==='full')D.writing[t.id]=Object.assign({},rec,{full:true});
  recordSession({type:'writing',sub:WR.mode,n:1,right:sc.total,secs:Math.min(WR.secs||0,WR.mins*60+600),xp:20+sc.total,spd:false});save();
  let up=0;if(WR.photos.length){if(!CLOUD.user){toast('Photos are saved only when you are signed in with Google (Settings). Your score is saved.',6000)}
    else{toast('Uploading photos…',3000);for(let i=0;i<WR.photos.length;i++){try{await CLOUD.db.collection('writingPhotos').doc(sid+'_'+i).set({owner:CLOUD.user.uid,supporterEmail:share?P().supporterEmail.trim().toLowerCase():'',
      name:herName(),sub:sid,task:t.id,title:t.title||'',date:todayKey(),mode:WR.mode,score:sc.total,max:sc.max,idx:i,n:WR.photos.length,data:WR.photos[i],ts:nowMs()});up++}catch(e){console.warn(e)}}
      rec.shared=share&&up>0;if(up<WR.photos.length)toast(`Only ${up} of ${WR.photos.length} photos uploaded. Check the internet and try again later.`,6000);save()}}
  SND.win&&SND.win();confetti&&confetti();
  showModal(`<div class="result">${avatarSVG(D.profile.avatar,'happy',90)}<h2>Well done! ✍️</h2><div class="resgrid" style="grid-template-columns:1fr 1fr"><div><b>${sc.total}/${sc.max}</b>your score</div><div><b>+${20+sc.total}</b>XP</div></div>
   ${up?`<p>📷 ${up} photo${up>1?'s':''} saved${rec.shared?' and shared with your supporter, who can get them checked':''}.</p>`:''}
   <p class="muted">Writing a little every week makes the real test feel easy.</p><div class="mbtns"><button class="primary" onclick="closeModal();WR=null;go('writing')">Done</button><button onclick="closeModal();WR=null;go('home')">🏠 Home</button></div></div>`)}

/* ---------- supporter: her writing photos ---------- */
async function loadSupWriting(){try{const q=await CLOUD.db.collection('writingPhotos').where('supporterEmail','==',(CLOUD.user.email||'').toLowerCase()).get();
  const g={};q.forEach(d=>{const x=d.data();(g[x.sub]=g[x.sub]||{meta:x,pics:[]}).pics.push(x)});
  window._supW=Object.values(g).sort((a,b)=>b.meta.ts-a.meta.ts).slice(0,12);window._supW.forEach(s=>s.pics.sort((a,b)=>a.idx-b.idx));await loadSupFeedback()}catch(e){console.warn(e);window._supW=[]}
  const el=$('#supWriting');if(el)el.innerHTML=supWritingHTML()}
function supWritingHTML(){const a=window._supW;if(!a)return'<p class="muted">Loading…</p>';if(!a.length)return'<p class="muted">No writing photos shared yet.</p>';
  return a.map((s,k)=>`<div class="card" style="margin:10px 0"><div class="setrow"><span>${prettyDay(s.meta.date)} · ${esc(s.meta.title)} · ${esc((WMODES[s.meta.mode]||{}).name||'')}</span><b>Self-check ${s.meta.score}/${s.meta.max}</b></div>
    <div class="wthumbs">${s.pics.map((p,i)=>`<div><a href="${p.data}" target="_blank" rel="noopener"><img src="${p.data}" alt="page ${i+1}"></a><a class="dl" href="${p.data}" download="writing_${s.meta.date}_page${i+1}.jpg">⬇ Download</a></div>`).join('')}</div>
    <button onclick="copyWritingTask(${k})">📋 Copy the task for Claude</button>
    <div class="wfbbox"><b>✍️ Feedback for her</b>${s.fb?` <span class="chip">✅ sent${s.fb.marks!=null?` · ${s.fb.marks}/${s.meta.max}`:''}</span>`:''}
     <textarea id="fbT${k}" rows="6" placeholder="Paste Claude's feedback here, or write your own">${esc(s.fb?s.fb.text:'')}</textarea>
     <div class="setrow"><span>Marks out of ${s.meta.max} (optional)</span><input id="fbM${k}" type="number" min="0" max="${s.meta.max}" value="${s.fb&&s.fb.marks!=null?s.fb.marks:''}" style="width:90px"></div>
     <button class="primary" onclick="sendFeedback(${k})">${s.fb?'Update feedback':'Send to her'} 💜</button></div></div>`).join('')}
function copyWritingTask(k){const s=window._supW[k];const t=writingTasks().find(x=>x.id===s.meta.task);
  let txt=`Please mark this handwritten Kerala High Court Assistant descriptive practice (photos attached). Marks out of ${s.meta.max}.\nShe did: ${(WMODES[s.meta.mode]||{}).name||s.meta.mode}. Her self-check score: ${s.meta.score}/${s.meta.max}.\nReply in simple, kind English as plain text (no tables), in this format so I can paste it into her app:\nMARKS: Précis x/10, Comprehension x/20, Essays x/30, Total x/${s.meta.max} (only the parts she did)\nDONE WELL: 2 points\nTO IMPROVE: 2 or 3 points, each with one example from her paper\nBETTER VERSION: a corrected version of her précis (or of one weak answer)\n`;
  if(t){txt+=`\nPRÉCIS PASSAGE (write in about ${t.precis.target} words):\n${t.precis.passage}\n\nCOMPREHENSION PASSAGE:\n${t.comp.passage}\nQuestions (max 3 sentences each):\n${t.comp.questions.map((q,i)=>(i+1)+'. '+q.q).join('\n')}\n\nESSAY TOPICS (any two, 150 words each):\n${t.essays.map((e,i)=>(i+1)+'. '+e.topic).join('\n')}`}
  navigator.clipboard.writeText(txt).then(()=>toast('Copied! Paste it into Claude with the photos.')).catch(()=>toast('Could not copy.'))}

/* ---------- checked feedback: supporter writes it, she reads it ---------- */
async function checkWritingFeedback(){if(!CLOUD.user)return;try{const q=await CLOUD.db.collection('writingFeedback').where('owner','==',CLOUD.user.uid).get();let nw=0;
  q.forEach(d=>{const f=d.data();const r=D.writing[d.id];if(!r)return;if(!r.fb||(f.ts||0)>(r.fb.ts||0)){r.fb={text:f.text||'',marks:f.marks,from:f.from||'',ts:f.ts||0};r.fbSeen=false;nw++}});
  if(nw){save();toast(`✅ Your writing has been checked! See Learn ➜ ✍️ Writing.`,6000);if(CUR.screen==='writing'||(CUR.screen==='gk'&&CUR.arg.tab==='write'))render()}}catch(e){console.warn(e)}}
function taskHTML(t){if(!t)return'';return`<details><summary>Show the task (passages and questions)</summary>${partHTML('precis',t)}${partHTML('comp',t)}${partHTML('essays',t)}</details>`}
function showFeedback(id){const r=D.writing[id];if(!r||!r.fb)return;r.fbSeen=true;save(true);const t=writingTasks().find(x=>x.id===r.task);
  showModal(`<div class="result" style="text-align:left"><h2 style="text-align:center">💬 Feedback on your writing</h2>
   <p style="text-align:center">${esc(r.title||'')} · ${prettyDay(dayKey(r.ts))}</p>
   <div class="resgrid" style="grid-template-columns:1fr 1fr"><div><b>${r.fb.marks!=null&&r.fb.marks!==''?r.fb.marks:'–'}/${r.max}</b>checked marks</div><div><b>${r.score}/${r.max}</b>your self-check</div></div>
   <div class="wfb">${esc(r.fb.text)}</div>${taskHTML(t)}
   <div class="mbtns"><button class="primary" onclick="closeModal();render()">Thank you 💜</button></div></div>`)}
async function sendFeedback(k){const s=window._supW[k];const text=($('#fbT'+k).value||'').trim();const mv=$('#fbM'+k).value.trim();
  if(!text){toast('Paste or type the feedback first.');return}const marks=mv===''?null:Math.max(0,Math.min(s.meta.max,Number(mv)));
  try{await CLOUD.db.collection('writingFeedback').doc(s.meta.sub).set({owner:s.meta.owner,supporterEmail:(CLOUD.user.email||'').toLowerCase(),sub:s.meta.sub,text,marks,from:(CLOUD.user.displayName||'').split(' ')[0]||'Jithin',ts:nowMs()});
    s.fb={text,marks};toast('✅ Sent! She will see it the next time she opens the app.');const el=$('#supWriting');if(el)el.innerHTML=supWritingHTML()}
  catch(e){console.warn(e);toast('Could not send. Did you publish the latest Firebase rules?',6000)}}
async function loadSupFeedback(){try{const q=await CLOUD.db.collection('writingFeedback').where('supporterEmail','==',(CLOUD.user.email||'').toLowerCase()).get();const m={};q.forEach(d=>m[d.id]=d.data());
  (window._supW||[]).forEach(s=>{if(m[s.meta.sub])s.fb=m[s.meta.sub]})}catch(e){console.warn(e)}}
