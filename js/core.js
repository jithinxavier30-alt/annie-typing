'use strict';
/* ================= CORE: utilities, data, time, sound, UI helpers, keyboard, avatars ================= */
const APP_VERSION='3.2', APP_DATE='1 Dec 2026';
const APP='AnnieTyping', STORE='annieTyping_v1', LOCKKEY='annieTyping_lock';
const SITE='https://jithinxavier30-alt.github.io/annie-typing/';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtTime=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtHM=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
const sum=a=>a.reduce((x,y)=>x+y,0);
const SCR={};
function roundDots(g,n){return[...Array(n)].map((_,k)=>k<g?'●':'○').join('')}
function starsHTML(n){return`<span class="stars">${[1,2,3].map(i=>i<=n?'★':'<span class="off">★</span>').join('')}</span>`}

/* ---------- DATA ---------- */
function defaultData(){return{
  app:APP,v:3,updatedAt:0,
  profile:{name:'',short:'',pinHash:null,salt:null,avatar:null,buddyName:'',pinSetAt:0},
  settings:{keyboard:'laptop',mode:'auto',sound:true,theme:'light',textSize:'m',reminderOn:true,reminderTime:'19:00',netTime:true,showKbSpeed:false},
  prefs:{exam:'hc',pace:'relaxed',goalMin:15,share:false,supporterEmail:'',helpPhone:'',ts:0},
  lessons:{},sessions:[],badges:{},missReasons:{},bests:{},firstDay:null,remindedOn:null,seenAvatars:[],focusKeys:[],
  srs:{},daily:{},stories:{},cards:{},plan:null,rewards:{outfits:[],outfit:'',themes:['light','dark'],gifts:0},
  challenges:{},quest:null,packsSeen:[],questAsked:false,ideas:[],writing:{}
}}
function upgrade(d){const def=defaultData();
  d.profile=Object.assign(def.profile,d.profile||{});d.settings=Object.assign(def.settings,d.settings||{});
  // v2 -> v3: pace/goal moved to prefs (synced)
  d.prefs=Object.assign(def.prefs,d.prefs||{});
  if(d.settings.pace&&!d.prefs.ts){d.prefs.pace=d.settings.pace}
  if(d.settings.goalMin&&!d.prefs.ts){d.prefs.goalMin=d.settings.goalMin}
  delete d.settings.pace;delete d.settings.goalMin;
  if(!d.profile.short&&d.profile.name)d.profile.short=d.profile.name.split(' ')[0];
  for(const k of ['lessons','badges','missReasons','bests','srs','daily','stories','cards','challenges','writing'])d[k]=d[k]||{};
  d.sessions=d.sessions||[];d.seenAvatars=d.seenAvatars||[];d.focusKeys=d.focusKeys||[];d.packsSeen=d.packsSeen||[];d.ideas=d.ideas||[];
  d.rewards=Object.assign(def.rewards,d.rewards||{});
  for(const r of Object.values(d.lessons)){if(r.passed===undefined){r.passed=(r.stars||0)>=2;r.good=r.passed?3:0}}
  d.v=3;return d}
function load(){try{const s=localStorage.getItem(STORE);return s?upgrade(JSON.parse(s)):null}catch(e){return null}}
let SAVE_HOOK=null;
function save(local){D.updatedAt=Date.now();try{localStorage.setItem(STORE,JSON.stringify(D))}catch(e){toast('Could not save on this device. Please use "Save my progress".')}
  if(!local&&SAVE_HOOK)SAVE_HOOK()}
let D=load()||defaultData();
const P=()=>D.prefs;

/* ---------- TIME (internet time when online, device clock when offline) ---------- */
const TIME={offset:0,synced:false,trying:false};
const IST=19800000;
function nowMs(){return(D.settings.netTime&&TIME.synced)?Date.now()+TIME.offset:Date.now()}
function dayKey(ms){return new Date(ms+IST).toISOString().slice(0,10)}
function todayKey(){return dayKey(nowMs())}
function istHM(){const d=new Date(nowMs()+IST);return d.getUTCHours()*60+d.getUTCMinutes()}
function addDays(k,n){const d=new Date(k+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function daysBetween(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5)}
function weekday(k){return new Date(k+'T00:00:00Z').getUTCDay()}
function weekKey(k){k=k||todayKey();const wd=(weekday(k)+6)%7;return addDays(k,-wd)}
const WD=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
function prettyDay(k){return new Date(k+'T00:00:00Z').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})}
async function fetchOffset(url,parse){
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),5000);const t0=Date.now();
  try{const r=await fetch(url,{cache:'no-store',signal:ctl.signal});if(!r.ok)throw new Error('bad');const j=await r.json();const t1=Date.now();
    const server=parse(j);if(!server||isNaN(server))throw new Error('bad');return server-(t0+t1)/2}finally{clearTimeout(t)}}
async function syncTime(){
  if(!D.settings.netTime||TIME.trying)return;TIME.trying=true;
  const sources=[['https://worldtimeapi.org/api/timezone/Etc/UTC',j=>Date.parse(j.utc_datetime||j.datetime)],
    ['https://timeapi.io/api/time/current/zone?timeZone=UTC',j=>Date.UTC(j.year,j.month-1,j.day,j.hour,j.minute,j.seconds,j.milliSeconds||0)]];
  for(const [u,p] of sources){try{TIME.offset=await fetchOffset(u,p);TIME.synced=true;fixUnverified();break}catch(e){}}
  TIME.trying=false;updateClock()}
function fixUnverified(){if(!TIME.synced)return;let ch=false;
  for(const s of D.sessions){if(!s.v&&s.raw){s.ts=s.raw+TIME.offset;s.v=1;ch=true}}
  if(ch){D.sessions.sort((a,b)=>a.ts-b.ts);save();if(typeof CUR!=='undefined'&&(CUR.screen==='home'||CUR.screen==='calendar'))render()}}
function updateClock(){const c=$('#clock');if(!c)return;const m=istHM();const h=Math.floor(m/60),mi=m%60;
  const t=((h%12)||12)+':'+String(mi).padStart(2,'0')+(h<12?' AM':' PM');const net=D.settings.netTime&&TIME.synced;
  c.textContent=t+(net?' · 🌐':' · 💻');c.title=net?'Date and time from the internet (IST)':'Offline: using this device\'s clock'}

/* ---------- SHA-256 ---------- */
function sha256(str){
  const utf8=unescape(encodeURIComponent(str));const K=[],H=[];let p=2,n=0;
  const isPrime=x=>{for(let f=2;f*f<=x;f++)if(x%f===0)return false;return true};
  const frac=x=>((x-Math.floor(x))*4294967296)|0;
  while(n<64){if(isPrime(p)){if(n<8)H[n]=frac(Math.pow(p,1/2));K[n]=frac(Math.pow(p,1/3));n++}p++}
  const b=[];for(let i=0;i<utf8.length;i++)b.push(utf8.charCodeAt(i));
  const bl=b.length*8;b.push(0x80);while(b.length%64!==56)b.push(0);
  for(let i=7;i>=0;i--)b.push(i>=4?0:(bl>>>(i*8))&255);
  const w=new Array(64);
  for(let j=0;j<b.length;j+=64){
    for(let i=0;i<16;i++)w[i]=(b[j+4*i]<<24)|(b[j+4*i+1]<<16)|(b[j+4*i+2]<<8)|b[j+4*i+3];
    for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2];
      const s0=((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3);const s1=((c>>>17)|(c<<15))^((c>>>19)|(c<<13))^(c>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
    let [A,B,C,Dd,E,F,G,Hh]=H;
    for(let i=0;i<64;i++){const S1=((E>>>6)|(E<<26))^((E>>>11)|(E<<21))^((E>>>25)|(E<<7));const ch=(E&F)^(~E&G);
      const t1=(Hh+S1+ch+K[i]+w[i])|0;const S0=((A>>>2)|(A<<30))^((A>>>13)|(A<<19))^((A>>>22)|(A<<10));
      const mj=(A&B)^(A&C)^(B&C);const t2=(S0+mj)|0;Hh=G;G=F;F=E;E=(Dd+t1)|0;Dd=C;C=B;B=A;A=(t1+t2)|0}
    H[0]=(H[0]+A)|0;H[1]=(H[1]+B)|0;H[2]=(H[2]+C)|0;H[3]=(H[3]+Dd)|0;H[4]=(H[4]+E)|0;H[5]=(H[5]+F)|0;H[6]=(H[6]+G)|0;H[7]=(H[7]+Hh)|0}
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const pinHash=pin=>sha256(D.profile.salt+':'+pin);

/* ---------- SOUND ---------- */
let AC=null;
function tone(f,d,type='sine',vol=.08,when=0){if(!D.settings.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;const t=AC.currentTime+when;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.03)}catch(e){}}
const SND={err:()=>tone(170,.13,'square',.035),win:()=>{tone(660,.16);tone(880,.16,'sine',.08,.12);tone(1175,.32,'sine',.08,.24)},
  pop:()=>{tone(520,.07,'triangle',.08);tone(980,.06,'triangle',.06,.04)},badge:()=>{tone(784,.12);tone(988,.12,'sine',.08,.1);tone(1319,.3,'sine',.08,.2)},
  lose:()=>{tone(330,.18,'triangle',.07);tone(247,.3,'triangle',.07,.16)},ok:()=>{tone(700,.09,'sine',.06);tone(1050,.12,'sine',.05,.07)},
  combo:()=>{tone(880,.08,'triangle',.06);tone(1320,.12,'triangle',.06,.06)}};

/* ---------- TOAST / MODAL / CONFETTI ---------- */
function toast(t,ms=3200){const d=document.createElement('div');d.textContent=t;$('#toast').appendChild(d);setTimeout(()=>d.remove(),ms)}
let MODAL=null;
function showModal(html,onClose,wide){closeModal(true);const m=document.createElement('div');m.id='modal';m.innerHTML=`<div class="card${wide?' wide':''}">${html}</div>`;
  m.addEventListener('mousedown',e=>{if(e.target===m)closeModal()});document.body.appendChild(m);MODAL={onClose}}
function closeModal(silent){const m=$('#modal');if(m)m.remove();const cb=MODAL&&MODAL.onClose;MODAL=null;if(!silent&&cb)cb()}
function confetti(){const c=$('#confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const cols=['#7C5CFF','#14B39A','#FF8A4C','#F5B301','#FF6B9A','#4FA3FF'];
  const Pc=Array.from({length:140},()=>({x:innerWidth/2+(Math.random()-.5)*200,y:innerHeight/3,vx:(Math.random()-.5)*14,vy:Math.random()*-12-4,r:Math.random()*6+4,c:rnd(cols),a:Math.random()*6}));
  let t=0;(function f(){x.clearRect(0,0,c.width,c.height);Pc.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.a+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});
    if(++t<130)requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height)})()}
function burst(x,y,txt){const d=document.createElement('div');d.className='burst';d.textContent=txt;d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1100)}

/* ---------- KEYBOARD LAYOUTS ---------- */
const NUMROW=[['Backquote','`','~'],['Digit1','1','!'],['Digit2','2','@'],['Digit3','3','#'],['Digit4','4','$'],['Digit5','5','%'],['Digit6','6','^'],['Digit7','7','&'],['Digit8','8','*'],['Digit9','9','('],['Digit0','0',')'],['Minus','-','_'],['Equal','=','+']];
const LET=s=>[...s].map(c=>['Key'+c.toUpperCase(),c,c.toUpperCase()]);
const TOPR=[...LET('qwertyuiop'),['BracketLeft','[','{'],['BracketRight',']','}']];
const HOMER=[...LET('asdfghjkl'),['Semicolon',';',':'],['Quote',"'",'"']];
const BOTR=[...LET('zxcvbnm'),['Comma',',','<'],['Period','.','>'],['Slash','/','?']];
const SPK=(code,label,w)=>[code,null,null,w,label];
function mainRows(kind){
  const r4=kind==='laptop'
    ?[SPK('ControlLeft','Ctrl',1.3),SPK('Fn','Fn',1),SPK('MetaLeft','⊞',1),SPK('AltLeft','Alt',1.2),SPK('Space','',5.3),SPK('AltRight','Alt',1.1),SPK('ControlRight','Ctrl',1.1),SPK('ArrowLeft','←',1),SPK('ArrowUD','↑↓',1),SPK('ArrowRight','→',1)]
    :[SPK('ControlLeft','Ctrl',1.5),SPK('MetaLeft','⊞',1.25),SPK('AltLeft','Alt',1.25),SPK('Space','',6),SPK('AltRight','Alt',1.25),SPK('MetaRight','⊞',1.25),SPK('ContextMenu','☰',1.25),SPK('ControlRight','Ctrl',1.25)];
  return[[...NUMROW,SPK('Backspace','Backspace',2)],[SPK('Tab','Tab',1.5),...TOPR,['Backslash','\\','|',1.5]],
    [SPK('CapsLock','Caps Lock',1.8),...HOMER,SPK('Enter','Enter',2.2)],[SPK('ShiftLeft','Shift',2.3),...BOTR,SPK('ShiftRight','Shift',2.7)],r4]}
const NUMPAD=[['NumLock','Num',1,1],['NumpadDivide','/',1,2],['NumpadMultiply','*',1,3],['NumpadSubtract','-',1,4],
  ['Numpad7','7',2,1],['Numpad8','8',2,2],['Numpad9','9',2,3],['NumpadAdd','+',2,4,2],['Numpad4','4',3,1],['Numpad5','5',3,2],['Numpad6','6',3,3],
  ['Numpad1','1',4,1],['Numpad2','2',4,2],['Numpad3','3',4,3],['NumpadEnter','Enter',4,4,2],['Numpad0','0',5,1,1,2],['NumpadDecimal','.',5,3]];
const CHAR={};
for(const row of [NUMROW,TOPR,HOMER,BOTR,[['Backslash','\\','|']]])for(const [c,b,s] of row){CHAR[b]={code:c,shift:false};CHAR[s]={code:c,shift:true}}
CHAR[' ']={code:'Space',shift:false};
const NPCHAR={'0':'Numpad0','1':'Numpad1','2':'Numpad2','3':'Numpad3','4':'Numpad4','5':'Numpad5','6':'Numpad6','7':'Numpad7','8':'Numpad8','9':'Numpad9','.':'NumpadDecimal','+':'NumpadAdd','-':'NumpadSubtract','*':'NumpadMultiply','/':'NumpadDivide'};
const FINGER={};
Object.entries({LP:'Backquote Digit1 KeyQ KeyA KeyZ Tab CapsLock ShiftLeft',LR:'Digit2 KeyW KeyS KeyX',LM:'Digit3 KeyE KeyD KeyC',
  LI:'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB',RI:'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM Numpad1 Numpad4 Numpad7 NumLock',
  RM:'Digit8 KeyI KeyK Comma Numpad2 Numpad5 Numpad8 NumpadDivide',RR:'Digit9 KeyO KeyL Period Numpad3 Numpad6 Numpad9 NumpadMultiply NumpadDecimal',
  RP:'Digit0 Minus Equal KeyP BracketLeft BracketRight Backslash Semicolon Quote Slash Enter ShiftRight Backspace NumpadSubtract NumpadAdd NumpadEnter',
  TH:'Space Numpad0'}).forEach(([f,codes])=>codes.split(' ').forEach(c=>FINGER[c]=f));
const FCOL={LP:'#F7A8A8',LR:'#F9C784',LM:'#F5E27C',LI:'#A3DCA5',RI:'#8FD6EA',RM:'#AFBDF6',RR:'#CDAEEE',RP:'#F4AED6',TH:'#D3D0DC'};
const FNAME={LP:'Left little finger',LR:'Left ring finger',LM:'Left middle finger',LI:'Left index finger',RI:'Right index finger',RM:'Right middle finger',RR:'Right ring finger',RP:'Right little finger',TH:'Thumb'};
function fingerOfChar(ch){if(ch===' ')return'TH';const m=CHAR[ch]||CHAR[ch.toLowerCase()];return m?FINGER[m.code]:null}
function keyHTML(code,base,shift,w,label){
  const f=FINGER[code];const bg=f?`background:${FCOL[f]};`:'';const bump=(code==='KeyF'||code==='KeyJ'||code==='Numpad5')?' bump':'';
  let inner;if(label!=null)inner=esc(label);else if(/^Key/.test(code))inner=esc(shift);else inner=`<small>${esc(shift)}</small>${esc(base)}`;
  return`<div class="key${label!=null?' sp':''}${bump}" data-code="${code}" style="flex:${w||1} 1 0;${bg}">${inner}</div>`}
function kbHTML(kind){kind=kind||D.settings.keyboard;
  let h=`<div class="kb">${mainRows(kind).map(r=>`<div class="kbrow">${r.map(k=>keyHTML(k[0],k[1],k[2],k[3],k[4])).join('')}</div>`).join('')}</div>`;
  if(kind==='desktop')h+=`<div class="numpad">${NUMPAD.map(([c,l,r,col,rs,cs])=>{const f=FINGER[c];
    return`<div class="key${c==='Numpad5'?' bump':''}${l.length>1?' sp':''}" data-code="${c}" style="grid-row:${r}/span ${rs||1};grid-column:${col}/span ${cs||1};height:auto;${f?'background:'+FCOL[f]:''}">${esc(l)}</div>`}).join('')}</div>`;
  return`<div class="kbouter">${h}</div>`}
function legendHTML(){return`<div class="legend">${Object.keys(FNAME).map(f=>`<span style="background:${FCOL[f]}">${FNAME[f].replace(' finger','')}</span>`).join('')}</div>`}
function handsSVG(cls){const L=[['LP',18,52,48],['LR',40,36,64],['LM',62,30,70],['LI',84,40,60]];const W=18;let s='';
  const fg=(id,x,y,h)=>`<rect class="fg" data-f="${id}" x="${x}" y="${y}" width="${W}" height="${h+24}" rx="9"/>`;
  L.forEach(([id,x,y,h])=>{s+=fg(id,x,y,h);s+=fg('R'+id[1],340-x-W,y,h)});
  s+=`<rect class="palm" x="16" y="94" width="88" height="50" rx="22"/><rect class="palm" x="236" y="94" width="88" height="50" rx="22"/>`;
  s+=`<rect class="fg" data-f="TH" x="98" y="104" width="44" height="18" rx="9" transform="rotate(-25 98 113)"/><rect class="fg" data-f="TH" x="198" y="104" width="44" height="18" rx="9" transform="rotate(25 242 113)"/>`;
  return`<svg viewBox="0 0 340 150" class="hands ${cls||''}">${s}</svg>`}
function setHands(list){$$('.hands:not(.report) .fg').forEach(r=>{const on=list.includes(r.dataset.f);r.classList.toggle('on',on);r.style.fill=on?FCOL[r.dataset.f]:''})}
function guide(ch,numpad){
  $$('.key.next').forEach(k=>k.classList.remove('next'));
  if(ch==null){setHands([]);const fn=$('#fname');if(fn)fn.textContent='';return}
  let code,shift=false;
  if(numpad&&NPCHAR[ch])code=NPCHAR[ch];else{const m=CHAR[ch];if(!m)return;code=m.code;shift=m.shift}
  const f=FINGER[code];const k=$(`.key[data-code="${code}"]`);if(k)k.classList.add('next');
  const list=[f];let txt=FNAME[f]||'';if(code==='Space')txt='Either thumb on the Space bar';if(code==='Numpad0')txt='Right thumb';
  if(shift){const sc=f[0]==='L'?'ShiftRight':'ShiftLeft';const sk=$(`.key[data-code="${sc}"]`);if(sk)sk.classList.add('next');
    list.push(sc==='ShiftRight'?'RP':'LP');txt+=' + '+(sc==='ShiftRight'?'right':'left')+' little finger holds Shift'}
  setHands(list);const fn=$('#fname');if(fn)fn.textContent=txt}
function flashKey(code,ok){const k=$(`.key[data-code="${code}"]`);if(!k)return;const c=ok?'hit':'miss';k.classList.add(c);setTimeout(()=>k.classList.remove(c),160)}

/* ---------- AVATARS + OUTFITS ---------- */
const AVATARS=[
  {id:'cat',name:'Kitty',kind:'cat',face:'#F6B26B',inner:'#FAD7B5'},{id:'panda',name:'Bao',kind:'panda',face:'#FFFFFF',dark:'#3A3A48'},
  {id:'owl',name:'Hoot',kind:'owl',face:'#B98B5E',inner:'#EAD6B8'},{id:'bunny',name:'Bunny',kind:'bunny',face:'#F3F0F7',inner:'#F7B8CF'},
  {id:'bear',name:'Bruno',kind:'bear',face:'#B07A4F',inner:'#E2B98F'},{id:'chick',name:'Chiku',kind:'chick',face:'#FFD95A'},
  {id:'fox',name:'Foxy',kind:'fox',face:'#EE8A3C',inner:'#FFF4EA',unlock:{t:'streak',n:3,txt:'Reach a 3-day streak'}},
  {id:'frog',name:'Hoppy',kind:'frog',face:'#8BCB6E',unlock:{t:'wpm',n:10,txt:'Type at 10 WPM'}},
  {id:'penguin',name:'Waddle',kind:'penguin',face:'#33405A',inner:'#FFFFFF',unlock:{t:'lessons',n:10,txt:'Pass 10 lessons'}},
  {id:'robot',name:'Robo',kind:'robot',face:'#A9C0DE',unlock:{t:'streak',n:7,txt:'Reach a 7-day streak'}},
  {id:'lion',name:'Leo',kind:'lion',face:'#F2C057',inner:'#D88A2A',unlock:{t:'wpm',n:25,txt:'Type at 25 WPM'}},
  {id:'unicorn',name:'Sparkle',kind:'unicorn',face:'#FFFFFF',inner:'#C9A7EB',unlock:{t:'badges',n:8,txt:'Earn 8 badges'}}];
const OUTFITS=[{id:'hat',name:'Party hat',icon:'🎉'},{id:'glasses',name:'Smart glasses',icon:'👓'},{id:'crown',name:'Golden crown',icon:'👑'},
  {id:'bow',name:'Pink bow',icon:'🎀'},{id:'scarf',name:'Cosy scarf',icon:'🧣'},{id:'headphones',name:'Headphones',icon:'🎧'},{id:'flower',name:'Jasmine flower',icon:'🌼'},{id:'cap',name:'Graduation cap',icon:'🎓'}];
function outfitSVG(o){switch(o){
  case'hat':return`<path d="M38 26 L50 -2 L62 26Z" fill="#FF6B9A"/><circle cx="50" cy="-2" r="4" fill="#F5C842"/><path d="M42 18 L58 18" stroke="#fff" stroke-width="2"/>`;
  case'glasses':return`<circle cx="37" cy="52" r="9" fill="none" stroke="#2B2A3A" stroke-width="2.5"/><circle cx="63" cy="52" r="9" fill="none" stroke="#2B2A3A" stroke-width="2.5"/><path d="M46 52 L54 52" stroke="#2B2A3A" stroke-width="2.5"/>`;
  case'crown':return`<path d="M30 26 L34 8 L42 18 L50 4 L58 18 L66 8 L70 26Z" fill="#F5C842" stroke="#C99A1A" stroke-width="1.5"/><circle cx="50" cy="16" r="2.5" fill="#E5484D"/>`;
  case'bow':return`<path d="M64 24 L76 16 L76 32Z M64 24 L52 16 L52 32Z" fill="#FF8FB8"/><circle cx="64" cy="24" r="3.5" fill="#E0567F"/>`;
  case'scarf':return`<path d="M22 84 Q50 96 78 84 L78 92 Q50 104 22 92Z" fill="#E5484D"/><rect x="62" y="88" width="9" height="12" rx="2" fill="#C73A3F"/>`;
  case'headphones':return`<path d="M16 54 Q16 14 50 14 Q84 14 84 54" fill="none" stroke="#33405A" stroke-width="5"/><rect x="8" y="48" width="12" height="20" rx="5" fill="#7C5CFF"/><rect x="80" y="48" width="12" height="20" rx="5" fill="#7C5CFF"/>`;
  case'flower':return`<g transform="translate(70 24)"><circle r="4" cx="0" cy="-5" fill="#fff"/><circle r="4" cx="5" cy="0" fill="#fff"/><circle r="4" cx="0" cy="5" fill="#fff"/><circle r="4" cx="-5" cy="0" fill="#fff"/><circle r="3" fill="#F5C842"/></g>`;
  case'cap':return`<path d="M22 22 L50 10 L78 22 L50 34Z" fill="#2B2A3A"/><rect x="38" y="24" width="24" height="10" fill="#2B2A3A"/><path d="M76 22 L76 34" stroke="#F5C842" stroke-width="2"/><circle cx="76" cy="35" r="2.5" fill="#F5C842"/>`;
  default:return''}}
function avatarSVG(id,mood='normal',size=64,outfit){
  const a=AVATARS.find(x=>x.id===id)||AVATARS[0];const k=a.kind,f=a.face,ink='#2B2A3A';let s='';
  if(outfit===undefined)outfit=(id===D.profile.avatar)?D.rewards.outfit:'';
  const light=(f==='#FFFFFF'||f==='#F3F0F7')?' stroke="#DDD6EA" stroke-width="2"':'';
  if(k==='lion')s+=`<circle cx="50" cy="55" r="46" fill="${a.inner}"/><circle cx="50" cy="55" r="44" fill="none" stroke="#B5661A" stroke-width="6" stroke-dasharray="7 6"/>`;
  if(k==='cat'||k==='fox')s+=`<path d="M16 46 L22 8 L46 28Z" fill="${f}"/><path d="M84 46 L78 8 L54 28Z" fill="${f}"/><path d="M23 36 L26 17 L38 28Z" fill="${k==='fox'?'#4A3428':a.inner}"/><path d="M77 36 L74 17 L62 28Z" fill="${k==='fox'?'#4A3428':a.inner}"/>`;
  if(k==='bear'||k==='panda'){const ec=k==='panda'?a.dark:f;s+=`<circle cx="22" cy="28" r="13" fill="${ec}"/><circle cx="78" cy="28" r="13" fill="${ec}"/>`;if(k==='bear')s+=`<circle cx="22" cy="28" r="6" fill="${a.inner}"/><circle cx="78" cy="28" r="6" fill="${a.inner}"/>`}
  if(k==='bunny')s+=`<ellipse cx="36" cy="20" rx="9" ry="22" fill="${f}" stroke="#DDD6EA" stroke-width="2"/><ellipse cx="64" cy="20" rx="9" ry="22" fill="${f}" stroke="#DDD6EA" stroke-width="2"/><ellipse cx="36" cy="22" rx="4" ry="15" fill="${a.inner}"/><ellipse cx="64" cy="22" rx="4" ry="15" fill="${a.inner}"/>`;
  if(k==='owl')s+=`<path d="M18 36 L20 12 L38 28Z" fill="${f}"/><path d="M82 36 L80 12 L62 28Z" fill="${f}"/>`;
  if(k==='frog')s+=`<circle cx="32" cy="30" r="16" fill="${f}"/><circle cx="68" cy="30" r="16" fill="${f}"/>`;
  if(k==='robot')s+=`<line x1="50" y1="22" x2="50" y2="8" stroke="#6B7C93" stroke-width="3"/><circle cx="50" cy="8" r="5" fill="#FF6B6B"/><rect x="8" y="46" width="9" height="20" rx="3" fill="#6B7C93"/><rect x="83" y="46" width="9" height="20" rx="3" fill="#6B7C93"/>`;
  if(k==='unicorn')s+=`<path d="M28 34 L30 16 L42 26Z" fill="#FFFFFF" stroke="#DDD6EA" stroke-width="2"/><path d="M72 34 L70 16 L58 26Z" fill="#FFFFFF" stroke="#DDD6EA" stroke-width="2"/><path d="M44 26 L50 0 L56 26Z" fill="#F5C842"/><path d="M22 34 Q12 56 22 76" stroke="${a.inner}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
  if(k==='chick')s+=`<path d="M44 24 Q47 8 51 22 Q55 10 57 24" fill="${f}" stroke="#E2B52A" stroke-width="2"/>`;
  s+=k==='robot'?`<rect x="16" y="22" width="68" height="66" rx="16" fill="${f}" stroke="#7D93B2" stroke-width="2"/>`:`<circle cx="50" cy="56" r="36" fill="${f}"${light}/>`;
  if(k==='penguin')s+=`<ellipse cx="50" cy="62" rx="26" ry="27" fill="${a.inner}"/>`;
  if(k==='fox')s+=`<path d="M18 60 Q50 100 82 60 Q66 74 50 72 Q34 74 18 60Z" fill="${a.inner}"/>`;
  if(k==='owl')s+=`<circle cx="37" cy="52" r="13" fill="${a.inner}"/><circle cx="63" cy="52" r="13" fill="${a.inner}"/>`;
  if(k==='panda')s+=`<ellipse cx="37" cy="53" rx="9" ry="12" fill="${a.dark}" transform="rotate(-20 37 53)"/><ellipse cx="63" cy="53" rx="9" ry="12" fill="${a.dark}" transform="rotate(20 63 53)"/>`;
  if(k==='bear')s+=`<ellipse cx="50" cy="68" rx="14" ry="10" fill="${a.inner}"/>`;
  if(k==='lion')s+=`<ellipse cx="50" cy="68" rx="14" ry="10" fill="#FBE3A8"/>`;
  const fr=k==='frog';const ey=fr?30:52,e1=fr?32:37,e2=fr?68:63;
  if(fr)s+=`<circle cx="32" cy="30" r="9" fill="#fff"/><circle cx="68" cy="30" r="9" fill="#fff"/>`;
  const ec=k==='panda'?'#FFFFFF':ink;
  if(mood==='happy'){for(const x of [e1,e2])s+=`<path d="M${x-6} ${ey+2} Q${x} ${ey-6} ${x+6} ${ey+2}" stroke="${ec}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`}
  else{for(const x of [e1,e2])s+=k==='panda'?`<circle cx="${x}" cy="${ey}" r="4.5" fill="#fff"/><circle cx="${x}" cy="${ey}" r="2.4" fill="${ink}"/>`:`<circle cx="${x}" cy="${ey}" r="5" fill="${ink}"/><circle cx="${x+1.8}" cy="${ey-1.8}" r="1.6" fill="#fff"/>`;
    if(mood==='sad')s+=`<path d="M${e1-7} ${ey-9} L${e1+5} ${ey-13}" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/><path d="M${e2+7} ${ey-9} L${e2-5} ${ey-13}" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`}
  if(!['robot','penguin','frog'].includes(k))s+=`<ellipse cx="27" cy="66" rx="6" ry="4" fill="#FF8FA3" opacity=".45"/><ellipse cx="73" cy="66" rx="6" ry="4" fill="#FF8FA3" opacity=".45"/>`;
  const beak=['owl','chick','penguin'].includes(k);
  if(beak)s+=`<path d="M44 62 L56 62 L50 71Z" fill="#F59E0B"/>`;else if(k!=='robot'&&!fr)s+=`<ellipse cx="50" cy="64" rx="4.5" ry="3.2" fill="${k==='bunny'||k==='unicorn'?'#F7A1BE':ink}"/>`;
  const my=fr?58:beak?77:72;
  if(mood==='happy')s+=`<path d="M40 ${my-2} Q50 ${my+12} 60 ${my-2}Z" fill="#E0566F" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  else if(mood==='sad')s+=`<path d="M44 ${my+1} Q50 ${my+5} 56 ${my+1}" stroke="${ink}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  else s+=`<path d="M42 ${my} Q50 ${my+7} 58 ${my}" stroke="${ink}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  s+=outfitSVG(outfit);
  return`<svg viewBox="0 -6 100 108" width="${size}" height="${size}" class="av">${s}</svg>`}
const buddyName=()=>D.profile.buddyName||(AVATARS.find(a=>a.id===D.profile.avatar)||AVATARS[0]).name;
const herName=()=>D.profile.short||'friend';

/* ---------- THEMES ---------- */
const THEMES=[{id:'light',name:'☀️ Lavender',lv:1},{id:'dark',name:'🌙 Night',lv:1},{id:'ocean',name:'🌊 Ocean',lv:3},{id:'sunset',name:'🌅 Sunset',lv:5},{id:'garden',name:'🌿 Garden',lv:7}];

/* ---------- number words (letters course types numbers as words) ---------- */
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function nw(n){n=Math.floor(n);if(n<20)return ONES[n];if(n<100)return TENS[Math.floor(n/10)]+(n%10?' '+ONES[n%10]:'');
  if(n<1000)return ONES[Math.floor(n/100)]+' hundred'+(n%100?' '+nw(n%100):'');
  if(n<1e6)return nw(Math.floor(n/1000))+' thousand'+(n%1000?' '+nw(n%1000):'');return String(n)}
function yearWords(n){const h=Math.floor(n/100),r=n%100;if(n>=2000&&n<2010)return'two thousand'+(r?' '+nw(r):'');
  return nw(h)+' '+(r===0?'hundred':r<10?'oh '+ONES[r]:nw(r))}
function ordWords(w){const map={one:'first',two:'second',three:'third',five:'fifth',eight:'eighth',nine:'ninth',twelve:'twelfth'};
  const parts=w.split(' ');const last=parts.pop();let o=map[last]||(last.endsWith('y')?last.slice(0,-1)+'ieth':last+'th');return[...parts,o].join(' ')}
function spellNumbers(t){
  return t.replace(/(\d+)\.(\d+)/g,(m,a,b)=>nw(+a)+' point '+[...b].map(d=>ONES[+d]).join(' '))
    .replace(/(\d+)(st|nd|rd|th)\b/g,(m,a)=>ordWords(nw(+a)))
    .replace(/\b(\d{4})\b/g,(m,a)=>{const n=+a;return(n>=1100&&n<2100)?yearWords(n):nw(n)})
    .replace(/\d+/g,m=>nw(+m))}
/* make any GK text typeable for the current course */
function typeable(t,allowNum){t=String(t).replace(/[’‘]/g,"'").replace(/[“”"]/g,'').replace(/[–—-]/g,' ').replace(/[()]/g,'').replace(/[:;]/g,',').replace(/!/g,'.').replace(/°/g,' degrees ').replace(/%/g,' percent').replace(/&/g,'and').replace(/[^A-Za-z0-9 .,'?]/g,'');
  if(!allowNum)t=spellNumbers(t);return t.replace(/\s+/g,' ').replace(/ ([.,?])/g,'$1').trim()}
