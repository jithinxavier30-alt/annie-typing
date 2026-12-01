'use strict';
/* ================= LEARN: lessons, text, stats, badges, typing engine, speed tools, games, fingers, buddy ================= */

/* ---------- word lists ---------- */
const WORDS=('a about after again air all also always and animal answer any are around as ask at away back bad bag ball be because bed been before begin being below best better big bird black blue boat body book both box boy bread bring brother build but buy by call came can car card care carry cat change child city class clean close cold come cook could country cut dad dark day dear did do does dog done door down draw dream dress drink drive dry each early earth eat egg end even every eye face fall family far fast father feel few field find fine fire first fish five flag flat floor flower fly food for form found four free friend from front fruit full fun game garden gave get gift girl give glad glass go gold good got grass great green grow had hair half hall hand happy hard has hat have he head hear heart help her here high hill him his hold home hope horse hot house how idea if in inside into is it its jam job join joke jump just keep key kind king kitchen knew know lady lake land large last late laugh learn leaf left leg less let letter life light like line lion list little live long look lot love low made make man many map mark may me mean meet milk mind miss money moon more morning most mother move much music must my name near need never new next nice night no north not note now number of off office often oil old on once one only open or other our out over own page paper park part pass past pen people pick place plan plant play please point poor post put queen quick quiet quite rain read ready real red rest rice ride right ring river road rock room round run sad safe said salad salt same sand sat save saw say school sea seat see seed sell send set shall she ship shop short should show side sing sister sit six sky sleep slow small smile snow so some son song soon sound south speak stand star start stay step still stop story street strong study such sugar summer sun sure sweet table tail take talk tall tea teach tell ten than thank that the their them then there these they thing think this those three time tiny to today together too took top town tree true try turn two under until up us use very visit voice wait walk wall want warm was wash watch water way we wear week well went were west what when where which while white who why wide will wind window wish with woman wood word work world write year yes yet you young your zoo '+
 'ask add adds all fall falls lad lads dad dads sad salads flask alas lass fads gas has had half glad dash flash hall halls shall jag sag lag gal hash flag flags glass gash lash sash ash aha salsa alfalfa '+
 'lake fake jade shade shed feel feels seed deal deals idea kids is if he she his hide side said like likes field fields ski skill skid ease jail sea seal desk disk dish fish wish').split(' ').filter((w,i,a)=>w&&a.indexOf(w)===i);
const COMMON200='the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part over new sound take only little work know place year live me back give most very after thing our just name good sentence man think say great where help through much before line right too mean old any same tell boy follow came want show also around form three small set put end does another well large must big even such because turn here why ask went men read need land different home us move try kind hand picture again change off play spell air away animal house point page letter mother answer found study still learn should world high every near add food between own below country plant last school father keep tree never start city earth eye light thought head under story saw left few while along might close something seem next hard open example begin life always those both paper together got group often run'.split(' ');
const GROUPS=['th','he','in','er','an','re','on','at','en','nd','ti','es','or','te','of','ed','is','it','al','ar','st','to','nt','ng','se','ha','as','ou','io','le','ve','co','me','de','hi','ri','ro','ic','ne','ea','ra','ce','li','ch','ll','be','ma','si','om','ur','the','ing','and','ion','tio','ent','ati','for','her','ter','hat','tha','ere','ate','his','con','res','ver','all','ons','nce','men','ith','ted','ers','pro','thi','wit','are','ess','not','ive','was','ect','rea','com','eve','per','int','est','sta','tion','ould','ight','ment','ness'];
const NAMES=['Annie','Maria','Joseph','Kerala','India','Kochi','Monday','Sunday','January','English','Friday','April','Periyar','Ashoka','Munnar','Delhi'];
const PUNCT2=["it's","don't","I'm","we're","can't","isn't","let's","you'll","that's","what?","why?","how?","where?","who?","when?","really?","Annie's","today's","Kerala's","India's"];
const PUNCT_SYM=['"yes"','"no"','"hello"','"okay?"',"note:","time:","name:","yes;","no;",'"Kerala"',"date:"];
const SYMTOK=["wow!","yes!","hi!","a@b","me@home","#1","#25","no.7","$10","$450","50%","20%","100%","(yes)","(ok)","2+2=4","5*3","a-b","well-done","my_file","R&D","you & me","3^2","x=10","10-4=6","(note)","fun!","50% off!","#tag","+91","9*9","(8)","e-mail"];
const allLines=()=>GKX.lines;
const allGKWords=()=>GKX.words;

/* ---------- LESSONS ---------- */
const STAGES=[{name:'Home Row',icon:'🏠'},{name:'Top Row',icon:'⬆️'},{name:'Bottom Row',icon:'⬇️'},{name:'Capitals & Marks',icon:'✨'},{name:'Speed Road to 35 WPM',icon:'🏁'},{name:'Numbers & Symbols',icon:'🔢',course:2},{name:'Final Goal: 40 WPM',icon:'🎯',course:2}];
const LESSONS=[
 {id:'h1',st:0,title:'F and J',nk:'fj',tip:'Feel the small bumps on F and J. Rest your left index finger on F and your right index finger on J. Thumbs rest on the Space bar.'},
 {id:'h2',st:0,title:'D and K',nk:'dk',tip:'Your middle fingers rest on D and K, right next to your index fingers.'},
 {id:'r1',st:0,title:'Review: F J D K',type:'review',tip:'A mix of the four keys you know. Keep your fingers resting on the home row.'},
 {id:'h3',st:0,title:'S and L',nk:'sl',tip:'Your ring fingers rest on S and L.'},
 {id:'h4',st:0,title:'A and ;',nk:'a;',tip:'Your little fingers rest on A and ;. Now all eight fingers are at home!'},
 {id:'r2',st:0,title:'Review: whole home row',type:'review',tip:'All eight home keys together. Slow and steady!'},
 {id:'h5',st:0,title:'G and H',nk:'gh',tip:'Stretch your index fingers one key to the middle for G and H, then come back home.'},
 {id:'h6',st:0,title:'Home row words',type:'review',tip:'Real words with only the home row. Go slowly and stay accurate.'},
 {id:'t1',st:1,title:'E and I',nk:'ei',tip:'Your middle fingers reach up for E and I, then come back home.'},
 {id:'t2',st:1,title:'R and U',nk:'ru',tip:'Your index fingers reach up for R and U.'},
 {id:'r3',st:1,title:'Review: E I R U',type:'review',tip:'Practise the new top-row keys together with the home row.'},
 {id:'t3',st:1,title:'T and Y',nk:'ty',tip:'Your index fingers reach up and to the middle for T and Y.'},
 {id:'t4',st:1,title:'W and O',nk:'wo',tip:'Your ring fingers reach up for W and O.'},
 {id:'r4',st:1,title:'Review: T Y W O',type:'review',tip:'Mixing the newest keys with everything you know.'},
 {id:'t5',st:1,title:'Q and P',nk:'qp',tip:'Your little fingers reach up for Q and P.'},
 {id:'t6',st:1,title:'Top row words',type:'review',tip:'Words with the home row and the top row together.'},
 {id:'b1',st:2,title:'V and M',nk:'vm',tip:'Your index fingers reach down for V and M.'},
 {id:'b2',st:2,title:'C and comma',nk:'c,',tip:'Your middle fingers reach down for C and the comma.'},
 {id:'r5',st:2,title:'Review: V M C ,',type:'review',tip:'Bottom-row keys mixed with the rows you already know.'},
 {id:'b3',st:2,title:'X and full stop',nk:'x.',tip:'Your ring fingers reach down for X and the full stop.'},
 {id:'b4',st:2,title:'B and N',nk:'bn',tip:'Your index fingers reach down and to the middle for B and N.'},
 {id:'r6',st:2,title:'Review: X . B N',type:'review',tip:'Mixing the newest bottom-row keys with everything else.'},
 {id:'b5',st:2,title:'Z and /',nk:'z/',tip:'Your little fingers reach down for Z and /.'},
 {id:'b6',st:2,title:'All the letters',type:'review',tip:'Every letter is yours now! Mixed words from the whole keyboard.'},
 {id:'c1',st:3,title:'Capital letters',type:'caps',tip:'Hold Shift with the little finger of the OTHER hand, then press the letter. For A, hold the RIGHT Shift.'},
 {id:'c2',st:3,title:"Apostrophe ' and question mark ?",type:'punct',tip:"The ' key is next to ;. For ? hold the LEFT Shift and press / with your right little finger."},
 {id:'c3',st:3,title:'GK sentences',type:'sentences',tip:'Real GK sentences with capitals. Learn while you type!'},
 {id:'sp1',st:4,title:'Speed Road: 20 WPM',type:'road',tgt:20,tip:'Type a GK paragraph. Stay ahead of the pace runner!'},
 {id:'sp2',st:4,title:'Speed Road: 25 WPM',type:'road',tgt:25,tip:'Eyes on the screen. Let your fingers find the keys.'},
 {id:'sp3',st:4,title:'Speed Road: 30 WPM',type:'road',tgt:30,tip:'Smooth and steady rhythm beats rushing.'},
 {id:'sp4',st:4,title:'Speed Road: 35 WPM',type:'road',tgt:35,tip:'Pass this and the Numbers & Symbols course opens!'},
 {id:'n1',st:5,title:'Numbers 1 to 5',nk:'12345',type:'numbers',tip:'Reach up two rows. 1 is the left little finger, 4 and 5 are the left index finger.'},
 {id:'n2',st:5,title:'Numbers 6 to 0',nk:'67890',type:'numbers',tip:'6 and 7 are the right index finger. 0 is the right little finger.'},
 {id:'n3',st:5,title:'Symbols ! @ # $ %',nk:'!@#$%',type:'symbols',tip:'Hold the RIGHT Shift and press a number key with your left hand.'},
 {id:'n4',st:5,title:'Symbols & * ( ) - = +',nk:'^&*()-_=+',type:'symbols',tip:'Hold the LEFT Shift for symbols on the right side of the keyboard.'},
 {id:'n5',st:5,title:'Quotes " and colon :',nk:'":;',type:'symbols2',tip:'Hold Shift with the left little finger, then press \' for " and ; for :.'},
 {id:'fin',st:6,title:'Goal: 40 WPM',type:'road',tgt:40,num:true,tip:'GK paragraphs with numbers. This is your 40 WPM goal!'}];
LESSONS.forEach((L,i)=>{L.i=i;L.type=L.type||'keys';L.nk=L.nk||'';L.n=i+1});
const IDX={};LESSONS.forEach(L=>IDX[L.id]=L.i);
const NUMPAD_LESSONS=[
 {id:'p1',title:'Number pad 4 5 6',keys:'456',tip:'Turn on Num Lock. Right index finger on 4, middle finger on 5 (feel the bump), ring finger on 6.'},
 {id:'p2',title:'Number pad 7 8 9',keys:'456789',tip:'Reach up from 4 5 6 to 7 8 9 with the same fingers.'},
 {id:'p3',title:'Number pad 1 2 3',keys:'123456789',tip:'Reach down to 1 2 3 with the same fingers.'},
 {id:'p4',title:'Number pad 0 and .',keys:'0123456789.',tip:'Press 0 with your right thumb, and . with your ring finger.'},
 {id:'p5',title:'Number pad + - * /',keys:'0123456789.+-*/',tip:'Little finger for + and -. / and * are on the top row of the pad.'}];
NUMPAD_LESSONS.forEach((L,i)=>{L.i=i;L.type='numpad';L.n=i+1});
const ALL_LETTERS='abcdefghijklmnopqrstuvwxyz;,./';
const PACE={relaxed:3,normal:2,fast:1};
const needRounds=()=>PACE[P().pace]||3;
function targetWpm(L){if(L.type==='numpad')return 10;if(L.tgt)return L.tgt;return[8,12,16,20,20,16,40][L.st]||16}
function roundLen(L){if(L.type==='road')return Math.round(targetWpm(L)*5*2.5);return Math.max(100,Math.round(targetWpm(L)*5*2.5))}
const isPassed=id=>!!(D.lessons[id]||{}).passed;
const numbersOK=()=>isPassed('n2');
function letterSet(i){let s='';for(let j=0;j<=Math.min(i,LESSONS.length-1);j++)if(LESSONS[j].type==='keys')s+=LESSONS[j].nk;return i>=IDX.b6?ALL_LETTERS:s}
const wordsFor=set=>WORDS.filter(w=>[...w].every(c=>set.includes(c)));
const gkWordsFor=set=>allGKWords().filter(w=>[...w].every(c=>set.includes(c)));
function pseudo(set,must){const L=[...set].filter(c=>/[a-z]/.test(c));const m=[...(must||'')].filter(c=>/[a-z]/.test(c));if(!L.length)return'';
  const n=2+Math.floor(Math.random()*3);let w='';for(let i=0;i<n;i++)w+=rnd(L);if(m.length&&!m.some(c=>w.includes(c))){const p=Math.floor(Math.random()*w.length);w=w.slice(0,p)+rnd(m)+w.slice(p+1)}return w}
function decorate(t,set,pool){const r=Math.random();
  if(set.includes(',')&&r<.12)return t+',';if(set.includes('.')&&r>.88)return t+'.';
  if(set.includes(';')&&r>.4&&r<.47)return t+';';if(set.includes('/')&&r>.5&&r<.55&&pool.length)return t+'/'+rnd(pool);return t}
function fill(seed,T,next){let out=seed;let g=0;while(out.length<T&&g++<600)out+=(out?' ':'')+next();return out.trim()}
function gkParagraph(T,allowNum){/* story pages + GK lines, as typeable text */
  const pages=[];GKX.series.forEach(s=>s.chapters.forEach(c=>c.pages.forEach(p=>pages.push(p))));
  let out='';const src=shuffle(pages.slice());let i=0;while(out.length<T&&i<src.length){out+=(out?' ':'')+typeable(src[i++],allowNum)}
  return out}
function gkSentences(T,allowNum){const ls=shuffle(allLines().slice());let t='';for(const x of ls){t+=(t?' ':'')+typeable(x,allowNum);if(t.length>=T)break}return t}
function genLesson(L){
  const i=L.i;const set=letterSet(i);
  if(L.type==='keys'){const nk=[...L.nk];const parts=[];nk.forEach(c=>parts.push(c+c+c,c+c+c));
    for(let k=0;k<2;k++)parts.push(nk.join('')+nk.slice().reverse().join(''));
    const words=wordsFor(set).concat(gkWordsFor(set));const withNew=words.filter(w=>nk.some(c=>w.includes(c)));const pool=withNew.length>=4?withNew:words;
    for(let k=0;k<4;k++){const p=pseudo(set,L.nk);if(p)parts.push(p)}
    return fill(parts.join(' '),roundLen(L),()=>decorate(pool.length>=3&&Math.random()<.7?rnd(pool):(pseudo(set,L.nk)||rnd(nk)),set,pool))}
  if(L.type==='review'){const pool=wordsFor(set).concat(gkWordsFor(set));let recent='';LESSONS.slice(0,i).filter(x=>x.type==='keys').slice(-2).forEach(x=>recent+=x.nk);
    const rp=pool.filter(w=>[...recent].some(c=>w.includes(c)));
    return fill('',roundLen(L),()=>decorate(pool.length<5?(pseudo(set,recent)||rnd([...recent])):(rp.length>=5&&Math.random()<.6?rnd(rp):rnd(pool)),set,pool))}
  if(L.type==='caps'){const pool=WORDS.filter(w=>w.length>1).concat(allGKWords());return fill('',roundLen(L),()=>{if(Math.random()<.3)return rnd(NAMES);const w=rnd(pool);return Math.random()<.5?w[0].toUpperCase()+w.slice(1):w})}
  if(L.type==='punct')return fill('',roundLen(L),()=>Math.random()<.45?rnd(PUNCT2):rnd(WORDS));
  if(L.type==='sentences')return gkSentences(roundLen(L),false);
  if(L.type==='road')return gkParagraph(roundLen(L),!!L.num);
  if(L.type==='numbers'){let dg='';LESSONS.slice(0,i+1).filter(x=>x.type==='numbers').forEach(x=>dg+=x.nk);const num=()=>{let n='';const l=1+Math.floor(Math.random()*4);for(let k=0;k<l;k++)n+=rnd([...dg]);return n};
    const ctx=['room','page','bus','day','year','no.','floor','gate','Article','km'];return fill('',roundLen(L),()=>Math.random()<.3?rnd(ctx)+' '+num():num())}
  if(L.type==='symbols'){let sy='';LESSONS.slice(0,i+1).filter(x=>x.type==='symbols').forEach(x=>sy+=x.nk);const ok=t=>[...t].every(c=>/[a-zA-Z0-9 .,'?\/;]/.test(c)||sy.includes(c));
    const pool=SYMTOK.filter(ok);return fill('',roundLen(L),()=>Math.random()<.6?rnd(pool):rnd(WORDS))}
  if(L.type==='symbols2')return fill('',roundLen(L),()=>Math.random()<.5?rnd(PUNCT_SYM):rnd(SYMTOK.concat(WORDS)));
  if(L.type==='numpad'){const ks=[...L.keys];const dg=ks.filter(c=>/\d/.test(c));const ops=ks.filter(c=>'+-*/'.includes(c));const dot=ks.includes('.');
    const num=()=>{let n='';const l=1+Math.floor(Math.random()*3);for(let k=0;k<l;k++)n+=rnd(dg);if(dot&&Math.random()<.3)n+='.'+rnd(dg)+rnd(dg);return n};
    return fill('',roundLen(L),()=>ops.length&&Math.random()<.35?num()+rnd(ops)+num():num())}
  return'asdf jkl;'}
function lessonOpen(i){return i===0||isPassed(LESSONS[i-1].id)||LESSONS.slice(i).some(L=>isPassed(L.id))}
function npOpen(i){if(!isPassed('sp4')&&!NUMPAD_LESSONS.some(L=>isPassed(L.id)))return false;return i===0||isPassed(NUMPAD_LESSONS[i-1].id)||NUMPAD_LESSONS.slice(i).some(L=>isPassed(L.id))}
function nextLessonIdx(){for(let i=0;i<LESSONS.length;i++)if(lessonOpen(i)&&!isPassed(LESSONS[i].id))return i;return LESSONS.length-1}
function currentLetterSet(){let hi=0;LESSONS.forEach((L,i)=>{if(lessonOpen(i))hi=i});return letterSet(hi)}
function starsFor(acc,wpm,tgt){const good=acc>=90&&wpm>=tgt;return good&&acc>=96?3:good?2:acc>=80?1:0}

/* ---------- STATS ---------- */
function stats(){
  const days={};let xp=0,totalSec=0;const speeds=[];let games=0,quizRight=0,quizTotal=0,mocks=0,golds=0;
  for(const s of D.sessions){const k=dayKey(s.ts);days[k]=(days[k]||0)+(s.secs||0);xp+=s.xp||0;totalSec+=s.secs||0;
    if(s.wpm>0&&s.spd)speeds.push(s.wpm);if(s.type==='game')games++;if(s.type==='quiz'||s.type==='mock'){quizRight+=s.right||0;quizTotal+=s.n||0}if(s.type==='mock')mocks++;if(s.medal==='gold')golds++}
  const tk=todayKey();let streak=0;let d=days[tk]?tk:addDays(tk,-1);while(days[d]){streak++;d=addDays(d,-1)}
  let best=0,run=0,prev=null;for(const k of Object.keys(days).sort()){run=(prev&&daysBetween(prev,k)===1)?run+1:1;best=Math.max(best,run);prev=k}
  let stars=0,passed=0;[...LESSONS,...NUMPAD_LESSONS].forEach(L=>{const r=D.lessons[L.id];if(r){stars+=r.stars||0;if(r.passed)passed++}});
  let lv=1;while(xp>=50*lv*(lv+1))lv++;const lvFrom=50*(lv-1)*lv,lvTo=50*lv*(lv+1);
  const recent=speeds.slice(-5);
  return{days,xp,totalSec,streak,bestStreak:best,todaySec:days[tk]||0,stars,passed,level:lv,lvPct:(xp-lvFrom)/(lvTo-lvFrom),lvTo,
    bestWpm:speeds.length?Math.max(...speeds):0,recentWpm:recent.length?Math.round(sum(recent)/recent.length):0,
    goalDays:Object.values(days).filter(v=>v>=P().goalMin*60).length,games,sessions:D.sessions.length,quizRight,quizTotal,mocks,golds,
    cards:Object.keys(D.cards).length}}
const lp=id=>isPassed(id);
const BADGES=[
 {id:'first',i:'🌱',n:'First Step',d:'Finish your first lesson',c:()=>D.sessions.some(s=>s.type==='lesson')},
 {id:'home',i:'🏠',n:'Home Sweet Home',d:'Pass the Home Row stage',c:()=>lp('h6')},
 {id:'top',i:'⬆️',n:'Top Climber',d:'Pass the Top Row stage',c:()=>lp('t6')},
 {id:'letters',i:'🔤',n:'All the Letters',d:'Pass the Bottom Row stage',c:()=>lp('b6')},
 {id:'caps',i:'✨',n:'Sentence Star',d:'Pass Capitals & Marks',c:()=>lp('c3')},
 {id:'road35',i:'🏁',n:'Speed Road Champion',d:'Pass Speed Road 35 WPM',c:()=>lp('sp4')},
 {id:'numbers',i:'🔢',n:'Number Ninja',d:'Pass Numbers & Symbols',c:()=>lp('n5')},
 {id:'perfect',i:'💯',n:'Perfect!',d:'100% accuracy in a lesson',c:()=>D.sessions.some(s=>s.type==='lesson'&&s.acc===100&&s.chars>=50)},
 {id:'stars30',i:'⭐',n:'Star Collector',d:'Collect 30 stars',c:S=>S.stars>=30},
 {id:'w10',i:'🚲',n:'10 WPM',d:'Type at 10 words per minute',c:S=>S.bestWpm>=10},
 {id:'w20',i:'🛵',n:'20 WPM',d:'Type at 20 words per minute',c:S=>S.bestWpm>=20},
 {id:'w30',i:'🚗',n:'30 WPM',d:'Type at 30 words per minute',c:S=>S.bestWpm>=30},
 {id:'w40',i:'🎯',n:'Goal Reached!',d:'Type at 40 words per minute',c:S=>S.bestWpm>=40},
 {id:'s3',i:'🔥',n:'3-Day Streak',d:'Practise 3 days in a row',c:S=>S.bestStreak>=3},
 {id:'s7',i:'🌟',n:'Week Warrior',d:'Practise 7 days in a row',c:S=>S.bestStreak>=7},
 {id:'s30',i:'🏆',n:'Month Master',d:'Practise 30 days in a row',c:S=>S.bestStreak>=30},
 {id:'goal5',i:'✅',n:'Goal Getter',d:'Meet the daily goal 5 times',c:S=>S.goalDays>=5},
 {id:'hour',i:'⏱️',n:'One Hour Hero',d:'Study for 60 minutes in total',c:S=>S.totalSec>=3600},
 {id:'comeback',i:'💪',n:'Comeback Star',d:'Come back after missing days',c:()=>!!D.badges.comeback},
 {id:'gamer',i:'🎮',n:'Game Time',d:'Play 5 games',c:S=>S.games>=5},
 {id:'balloon',i:'🎈',n:'Balloon Master',d:'Pop 30 balloons in one game',c:()=>(D.bests.balloon||0)>=30},
 {id:'ghost',i:'👻',n:'Ghost Buster',d:'Beat your ghost in Ghost Race',c:()=>!!D.badges.ghost},
 {id:'gold3',i:'🥇',n:'Golden Fingers',d:'Win 3 gold medals in sprints',c:S=>S.golds>=3},
 {id:'quest',i:'🧭',n:'Quest Explorer',d:'Finish the Typing Quest',c:()=>!!(D.quest&&D.quest.done)},
 {id:'quiz50',i:'🧠',n:'Quiz Brain',d:'Answer 50 quiz questions correctly',c:S=>S.quizRight>=50},
 {id:'quiz250',i:'🎓',n:'GK Scholar',d:'Answer 250 quiz questions correctly',c:S=>S.quizRight>=250},
 {id:'story1',i:'📖',n:'Story Lover',d:'Finish your first story chapter',c:S=>S.cards>=1},
 {id:'cards15',i:'🗂️',n:'Card Collector',d:'Collect 15 fact cards',c:S=>S.cards>=15},
 {id:'mock1',i:'📝',n:'Mock Test Taker',d:'Finish a mock test',c:S=>S.mocks>=1},
 {id:'plan7',i:'🎁',n:'Planner',d:'Complete 7 daily plans',c:()=>(D.rewards.gifts||0)>=7},
 {id:'weekly',i:'🏅',n:'Challenge Champ',d:'Complete a weekly challenge',c:()=>Object.values(D.challenges).some(c=>c.done&&Object.keys(c.done).length)}];
function avatarUnlocked(a,S){if(!a.unlock)return true;S=S||stats();const u=a.unlock;
  return u.t==='streak'?S.bestStreak>=u.n:u.t==='wpm'?S.bestWpm>=u.n:u.t==='lessons'?S.passed>=u.n:Object.keys(D.badges).length>=u.n}
function checkAwards(){const S=stats();const got=[];
  for(const b of BADGES)if(!D.badges[b.id]&&b.c(S)){D.badges[b.id]=nowMs();got.push(b)}
  const newAv=AVATARS.filter(a=>a.unlock&&avatarUnlocked(a,S)&&!D.seenAvatars.includes(a.id));newAv.forEach(a=>D.seenAvatars.push(a.id));
  const newTh=THEMES.filter(t=>S.level>=t.lv&&!D.rewards.themes.includes(t.id));newTh.forEach(t=>D.rewards.themes.push(t.id));
  checkChallenges();save();
  got.forEach((b,k)=>setTimeout(()=>{toast(`${b.i} New badge: ${b.n}!`);SND.badge()},600+k*900));
  newAv.forEach((a,k)=>setTimeout(()=>toast(`🎁 New buddy unlocked: ${a.name}!`),900+(got.length+k)*900));
  newTh.filter(t=>t.lv>1).forEach((t,k)=>setTimeout(()=>toast(`🎨 New theme unlocked: ${t.name}!`),1200+k*900));
  if(got.length||newAv.length)setTimeout(confetti,500)}
function earn(id){if(!D.badges[id]){D.badges[id]=nowMs();const b=BADGES.find(x=>x.id===id);if(b)setTimeout(()=>{toast(`${b.i} New badge: ${b.n}!`);SND.badge()},700)}}
function recordSession(o){
  const raw=Date.now();const v=D.settings.netTime&&TIME.synced;const ts=v?raw+TIME.offset:raw;const tk=dayKey(ts);
  const S=stats();const prevDays=Object.keys(S.days).filter(k=>k<tk).sort();const last=prevDays[prevDays.length-1];
  if(last&&!S.days[tk]&&daysBetween(last,tk)>=2)earn('comeback');
  const s=Object.assign({id:uid(),ts,raw,v:v?1:0},o);D.sessions.push(s);
  /* keep data small: detailed key stats only for recent sessions */
  if(D.sessions.length>120)D.sessions.slice(0,-120).forEach(x=>{delete x.keys;delete x.kt});
  updatePlanAfter(s);save();checkAwards();return s}

/* ---------- FINGERS & SLOW KEYS ---------- */
function keyAgg(n){const agg={},kt={};D.sessions.slice(-(n||40)).forEach(s=>{
  if(s.keys)for(const[k,[h,e]] of Object.entries(s.keys)){agg[k]=agg[k]||[0,0];agg[k][0]+=h;agg[k][1]+=e}
  if(s.kt)for(const[k,[t,c]] of Object.entries(s.kt)){kt[k]=kt[k]||[0,0];kt[k][0]+=t;kt[k][1]+=c}});return{agg,kt}}
function fingerStats(){const{agg,kt}=keyAgg(40);const F={};
  for(const f of Object.keys(FNAME))F[f]={h:0,e:0,t:0,c:0,keys:[]};
  for(const[k,[h,e]] of Object.entries(agg)){const f=k==='space'?'TH':fingerOfChar(k);if(!f||!F[f])continue;F[f].h+=h;F[f].e+=e;if(!F[f].keys.includes(k))F[f].keys.push(k)}
  for(const[k,[t,c]] of Object.entries(kt)){const f=k==='space'?'TH':fingerOfChar(k);if(!f||!F[f])continue;F[f].t+=t;F[f].c+=c}
  let tt=0,tc=0;Object.values(F).forEach(x=>{tt+=x.t;tc+=x.c});const avg=tc?tt/tc:0;
  for(const[f,x] of Object.entries(F)){const n=x.h+x.e;x.n=n;x.acc=n?Math.round(x.h/n*100):null;x.ms=x.c?Math.round(x.t/x.c):null;
    x.slow=avg&&x.ms?x.ms/avg:1;x.grade=n<15?'none':(x.acc>=95&&x.slow<1.2)?'good':(x.acc>=90&&x.slow<1.4)?'ok':'weak'}
  return{F,avgMs:Math.round(avg)}}
function weakestFinger(){const{F}=fingerStats();let best=null;for(const[f,x] of Object.entries(F)){if(f==='TH'||x.grade==='none')continue;
  const score=(100-x.acc)*2+(x.slow-1)*40;if(!best||score>best.score)best={f,score,x}}return best&&best.score>4?best:null}
function slowKeys(){const{kt}=keyAgg(40);const list=Object.entries(kt).filter(([k,[t,c]])=>c>=10&&k!=='space').map(([k,[t,c]])=>({k,ms:t/c}));
  if(list.length<5)return[];const sorted=list.map(x=>x.ms).sort((a,b)=>a-b);const med=sorted[Math.floor(sorted.length/2)];
  return list.filter(x=>x.ms>med*1.3).sort((a,b)=>b.ms-a.ms).slice(0,5)}
function weakKeys(){const{agg}=keyAgg(30);
  return Object.entries(agg).filter(([k,[h,e]])=>h+e>=8&&k!=='space').map(([k,[h,e]])=>({k,rate:e/(h+e),n:h+e})).filter(x=>x.rate>.04).sort((a,b)=>b.rate-a.rate).slice(0,5)
    .concat((D.focusKeys||[]).filter(k=>!agg[k]||agg[k][1]/(agg[k][0]+agg[k][1])>.04).map(k=>({k,rate:.1,n:0}))).filter((x,i,a)=>a.findIndex(y=>y.k===x.k)===i).slice(0,6)}
function drillText(keys,T){const set=currentLetterSet();const ks=keys.filter(k=>k.length===1);
  const pool=wordsFor(set.length>=26?ALL_LETTERS:set).concat(gkWordsFor(set)).filter(w=>ks.some(k=>w.includes(k)));
  return fill(ks.map(k=>k+k+k).join(' '),T||170,()=>pool.length?rnd(pool):pseudo(set,ks.join('')))}

/* ================= TYPING ENGINE ================= */
let TY=null;
SCR.type=a=>{
  const lanes=(a.ghostWpm||a.kind==='race'||a.pace)?`<div class="lanes"><div class="lane"><span class="runner" id="meR" style="left:4px">${avatarSVG(D.profile.avatar,'happy',40)}</span><label>You</label><span class="flag">🏁</span></div>
    <div class="lane ghost"><span class="runner" id="ghR" style="left:4px">${avatarSVG(D.profile.avatar,'normal',40,'')}</span><label>${a.pace?'Pace runner':'Ghost'} · ${a.pace||a.ghostWpm||10} WPM</label><span class="flag">🏁</span></div></div>`:'';
  const r=a.lessonId?(D.lessons[a.lessonId]||{}):{};const n=needRounds();
  const hideKb=a.hideKb&&!D.settings.showKbSpeed;
  return`<div class="typehead"><div><h2>${esc(a.title)}</h2><p class="tip">💡 ${esc(a.tip||'')}</p>
   ${a.tgt?`<p class="tip" style="margin-top:6px;color:var(--ink)">🎯 Good round = <b>90% accuracy</b> and <b>${a.tgt} WPM</b> (${Math.round(a.tgt/40*100)}% of your 40 WPM goal) · ${r.passed?'Lesson passed ✔':'Rounds: <b>'+roundDots(r.good||0,n)+'</b>'}</p>`:''}</div>
  <div class="live"><div><b id="lvW">0</b><span>WPM</span></div><div><b id="lvA">100%</b><span>Accuracy</span></div>${a.tgt?`<div><b id="lvG">0%</b><span>of ${a.tgt} WPM target</span></div>`:''}
   <div><b id="lvT">${a.duration?fmtTime(a.duration):'0:00'}</b><span>${a.duration?'Time left':'Time'}</span></div><div class="combo" id="lvC">🔥 0</div><div><button onclick="pauseTyping()" title="Pause (Esc)">Pause</button></div></div></div>
  <div class="prog"><div id="lvP"></div></div>${lanes}
  <div id="capsWarn" class="caps hidden">⚠️ Caps Lock is ON. Please turn it off.</div>
  <div class="textbox" id="tbox"><div id="tinner"></div></div>
  <div class="hint" id="startHint">Put your fingers on the home row. Start typing when you are ready. Press Esc to pause.</div>
  ${a.hideKb?`<p style="text-align:center"><button onclick="toggleSpeedKb()">${hideKb?'⌨️ Show keyboard':'🙈 Hide keyboard'}</button> <small class="muted">${hideKb?'Hidden on purpose: eyes on the screen = more speed!':''}</small></p>`:''}
  <div id="kbWrap" class="${hideKb?'hidden':''}">${kbHTML()}<div class="handrow">${handsSVG()}<div id="fname"></div></div>${legendHTML()}</div>`};
function toggleSpeedKb(){D.settings.showKbSpeed=!D.settings.showKbSpeed;save(true);const a=Object.assign({},CUR.arg);if(TY&&!TY.started){go('type',a)}else{$('#kbWrap').classList.toggle('hidden');guide(TY&&TY.text[TY.pos],TY&&TY.numpad)}}
SCR.typeAfter=a=>{
  TY=Object.assign({},a,{pos:0,errAt:new Set(),started:false,last:0,active:0,elapsed:0,tick:0,keys:{},kt:{},done:false,paused:false,combo:0,maxCombo:0});
  $('#tinner').innerHTML=[...a.text].map(c=>`<span>${esc(c)}</span>`).join('');TY.spans=$('#tinner').children;
  markCur();if(document.activeElement)document.activeElement.blur();TY.timer=setInterval(typerTick,200)};
function markCur(){const sp=TY.spans[TY.pos];if(sp){sp.classList.add('cur');const box=$('#tbox');const lh=sp.offsetHeight||40;box.scrollTop=Math.max(0,sp.offsetTop-lh*0.9)}guide(TY.text[TY.pos],TY.numpad)}
function typerTick(){if(!TY||TY.done||!TY.started||TY.paused)return;const n=performance.now();TY.elapsed+=(n-TY.tick)/1000;TY.tick=n;
  if(TY.duration&&TY.elapsed>=TY.duration){finishTyping(true);return}updateLive()}
function liveNums(){const secs=TY.duration?TY.elapsed:TY.active/1000;const errs=[...TY.errAt].filter(p=>p<TY.pos).length;
  const wpm=secs>=2?Math.round((TY.pos/5)/(secs/60)):0;const acc=TY.pos?Math.round((TY.pos-errs)/TY.pos*100):100;return{secs,wpm,acc,errs}}
function updateLive(){if(!TY)return;const{secs,wpm,acc}=liveNums();$('#lvW').textContent=wpm;$('#lvA').textContent=acc+'%';
  const g=$('#lvG');if(g&&TY.tgt){const pc=Math.round(wpm/TY.tgt*100);g.textContent=Math.min(pc,999)+'%';g.style.color=pc>=100?'var(--good)':'';$('#lvA').style.color=TY.pos>5&&acc<90?'var(--warm)':''}
  $('#lvT').textContent=TY.duration?fmtTime(TY.duration-TY.elapsed):fmtTime(secs);$('#lvP').style.width=(TY.duration?TY.elapsed/TY.duration:TY.pos/TY.text.length)*100+'%';
  const c=$('#lvC');if(c){c.textContent='🔥 '+TY.combo;c.classList.toggle('hot',TY.combo>=25)}
  if($('#meR')){const W=$('#meR').parentElement.clientWidth-90;let me,gh;const gw=TY.pace||TY.ghostWpm||10;
    if(TY.duration){const cap=Math.max(gw*5*TY.duration/60*1.15,TY.pos+20);me=TY.pos/cap;gh=Math.min(1,(gw*5*TY.elapsed/60)/cap)}
    else{me=TY.pos/TY.text.length;gh=Math.min(1,(gw*5*(TY.active/1000)/60)/TY.text.length)}
    $('#meR').style.left=(4+W*clamp(me,0,1))+'px';$('#ghR').style.left=(4+W*clamp(gh,0,1))+'px'}}
function keyStat(ch,err,ms){const k=ch===' '?'space':ch.toLowerCase();TY.keys[k]=TY.keys[k]||[0,0];TY.keys[k][err?1:0]++;
  if(!err&&ms>0&&ms<3000){TY.kt[k]=TY.kt[k]||[0,0];TY.kt[k][0]+=Math.round(ms);TY.kt[k][1]++}}
function typerKey(e){
  if(e.key==='Escape'){e.preventDefault();pauseTyping();return}
  if(e.ctrlKey||e.altKey||e.metaKey||TY.done||TY.paused)return;
  if(e.getModifierState)$('#capsWarn').classList.toggle('hidden',!e.getModifierState('CapsLock'));
  if(e.key.length!==1){if(['Tab','Backspace','Enter'].includes(e.key))e.preventDefault();return}
  e.preventDefault();const now=performance.now();
  if(!TY.started){TY.started=true;TY.last=now;TY.tick=now;TY.keyStart=now;$('#startHint').classList.add('hidden')}
  const d=now-TY.last;if(d<10000)TY.active+=d;TY.last=now;
  const exp=TY.text[TY.pos];const sp=TY.spans[TY.pos];
  if(e.key===exp){if(!TY.errAt.has(TY.pos)){keyStat(exp,0,now-TY.keyStart);TY.combo++;TY.maxCombo=Math.max(TY.maxCombo,TY.combo);
      if(TY.combo===25||TY.combo===50||TY.combo%100===0){SND.combo();const r=sp.getBoundingClientRect();burst(r.left,r.top-10,`🔥 ${TY.combo} in a row!`)}}
    sp.classList.remove('cur','wrong');sp.classList.add(TY.errAt.has(TY.pos)?'e':'d');flashKey(e.code,true);
    TY.pos++;TY.keyStart=now;if(TY.pos>=TY.text.length){updateLive();finishTyping(false);return}markCur()}
  else{if(!TY.errAt.has(TY.pos)){TY.errAt.add(TY.pos);keyStat(exp,1)}TY.combo=0;sp.classList.remove('wrong');void sp.offsetWidth;sp.classList.add('wrong');flashKey(e.code,false);SND.err()}
  updateLive()}
function pauseTyping(){if(!TY||TY.done||TY.paused)return;TY.paused=true;
  showModal(`<div class="result">${avatarSVG(D.profile.avatar,'normal',80)}<h2>Paused</h2><p class="muted">Take a breath. Ready when you are!</p>
  <div class="mbtns"><button class="primary" onclick="closeModal()">▶ Resume</button><button onclick="restartTyping()">↻ Restart</button><button onclick="go('home')">🏠 Quit</button></div></div>`,resumeTyping)}
function resumeTyping(){if(!TY)return;TY.paused=false;TY.last=performance.now();TY.tick=performance.now();TY.keyStart=performance.now()}
function restartTyping(){const a=Object.assign({},CUR.arg);if(a.regen)a.text=a.regen();go('type',a)}
function stopTyping(){if(TY){clearInterval(TY.timer);TY=null}}
const CHEERS=['Lovely work!','Your fingers are learning fast!','Well done! Keep this rhythm.','Nice and steady. That is how speed grows!','Super! One step closer to 40 WPM.','You are doing great. Keep going!'];

function finishTyping(timeUp){
  if(!TY||TY.done)return;TY.done=true;clearInterval(TY.timer);guide(null);
  const{secs,wpm,acc,errs}=liveNums();const a=TY;const kind=a.kind;let stars=0,msg='',extra='';
  const isLesson=kind==='lesson';const L=isLesson?(a.np?NUMPAD_LESSONS[a.idx]:LESSONS[a.idx]):null;
  const tgt=isLesson?targetWpm(L):0;if(isLesson)stars=starsFor(acc,wpm,tgt);
  let xp=Math.round(a.pos/10)+stars*5+(acc>=95?5:0);
  const spd=kind!=='lesson'||(!a.np&&L.type!=='keys');
  let unlocked=false,best=false,rec=null,need=needRounds(),gameBreak=false,canSkip=false,wasPassed=false,medal=null;
  if(isLesson){rec=D.lessons[L.id]||{stars:0,bestWpm:0,bestAcc:0,tries:0,good:0,passed:false};const r=rec;const prev=r.last;wasPassed=!!r.passed;
    r.tries=(r.tries||0)+1;r.stars=Math.max(r.stars||0,stars);best=wpm>(r.bestWpm||0)&&r.tries>1;r.bestWpm=Math.max(r.bestWpm||0,wpm);r.bestAcc=Math.max(r.bestAcc||0,acc);r.last={wpm,acc,errs};
    const good=stars>=2;
    if(good){r.good=(r.good||0)+1;r.miss=0}else{r.miss=(r.miss||0)+1;if(acc>=90&&wpm<tgt)r.slow=(r.slow||0)+1}
    if(!wasPassed&&(r.good||0)>=need){r.passed=true;unlocked=true}
    if(!r.passed&&r.miss>=3){gameBreak=true;r.miss=0}
    canSkip=!r.passed&&(r.slow||0)>=6;D.lessons[L.id]=r;
    if(!good){msg=acc<90?`Aim for the right keys. Slow is fine! (accuracy ${acc}%, a good round needs 90%)`:`So close! You reached ${Math.round(wpm/tgt*100)}% of the ${tgt} WPM target.`}
    else if(prev&&errs<prev.errs)msg=`Good round! ${prev.errs-errs} mistake${prev.errs-errs>1?'s':''} fewer than last time! 👏`;
    else if(prev&&wpm>prev.wpm)msg=`Good round! Your speed went up by ${wpm-prev.wpm} WPM! 🚀`;
    else msg='Good round! '+rnd(CHEERS);
    const last=a.np?a.idx>=NUMPAD_LESSONS.length-1:a.idx>=LESSONS.length-1;
    if(unlocked)extra=L.id==='sp4'?'🎉 You reached 35 WPM! The Numbers & Symbols course is now open!':last?(a.np?'🎉 Number pad complete!':'🎉 You finished the whole journey!'):'🎉 Next lesson unlocked!';
    else if(!r.passed&&good)extra=`${need-r.good} more good round${need-r.good>1?'s':''} to unlock the next lesson!`;
    if(gameBreak)extra=`You've worked hard! 🎮 Take a quick game break, then come back fresh.`}
  else if(kind==='test'){const k='test'+a.dur;best=wpm>(D.bests[k]||0);if(best)D.bests[k]=wpm;msg=best?`New best for ${a.dur} minute${a.dur>1?'s':''}! You beat your ghost! 👻`:(a.ghostWpm?`Your ghost is at ${a.ghostWpm} WPM. You can catch it next time!`:rnd(CHEERS))}
  else if(kind==='race'){const ghostSecs=(a.text.length/5)/(a.ghostWpm||10)*60;const won=secs<ghostSecs;msg=won?'You beat your ghost! 👻🏆':'The ghost won this time. Try again!';
    if(won){earn('ghost');xp+=10}D.bests.race=Math.max(D.bests.race||0,wpm);best=won}
  else if(kind==='sprint'){const b=D.bests.sprint||0;medal=wpm>b?'gold':wpm>=b*.9?'silver':'bronze';if(acc<85)medal='bronze';if(medal==='gold'){D.bests.sprint=wpm;best=true}
    msg=medal==='gold'?'🥇 GOLD! You beat your best sprint!':medal==='silver'?'🥈 Silver! Very close to your best.':'🥉 Bronze! Keep sprinting to beat your best.';xp+=medal==='gold'?15:medal==='silver'?8:4}
  else if(kind==='wordrush'){const b=D.bests.wordrush||0;best=wpm>b;if(best)D.bests.wordrush=wpm;msg=`Longest combo: 🔥 ${a.maxCombo} correct keys in a row!`+(best?' New best speed!':'')}
  else if(kind==='quest'){return questPartDone({wpm,acc,secs})}
  else if(kind==='story'){msg='Page done! '+rnd(CHEERS);storyPageDone(a.chapter,a.page)}
  else msg=rnd(CHEERS);
  const s=recordSession({type:kind==='race'?'game':kind,sub:a.sub||null,lessonId:L?L.id:null,wpm,acc,chars:a.pos,errors:errs,secs:Math.round(secs),xp,spd:kind==='race'?false:spd,keys:a.keys,kt:a.kt,dur:a.dur||null,medal});
  if(stars>=2||best){SND.win();confetti()}
  const happy=isLesson?stars>=2:true;const passed=rec&&rec.passed;
  const nxt=isLesson?(a.np?(a.idx<NUMPAD_LESSONS.length-1?`startNumpad(${a.idx+1})`:''):(a.idx<LESSONS.length-1?`startLesson(${a.idx+1})`:'')):'';
  const tip=buddyTip({kind,acc,wpm,tgt:tgt||a.pace||0,keys:a.keys,kt:a.kt,passed,L});
  let btns='';
  if(isLesson){
    if(passed&&nxt)btns+=`<button class="primary" onclick="${nxt}">Next lesson ➜</button><button onclick="restartTyping()">↻ Practise again</button>`;
    else if(gameBreak)btns+=`<button class="primary" onclick="go('games')">🎮 Game break</button><button onclick="restartTyping()">↻ Practise again</button>`;
    else btns+=`<button class="primary" onclick="restartTyping()">↻ Practise again</button>`;
    if(!gameBreak)btns+=`<button class="green" onclick="go('games')">🎮 Play a game</button>`;
    if(canSkip&&nxt)btns+=`<button onclick="moveOn()" title="Your accuracy is good. These keys will be added to your weak-key practice.">Move on ➜</button>`}
  else if(kind==='story'){const ch=findChapter(a.chapter);const nextP=a.page+1;
    btns+=nextP<ch.pages.length?`<button class="primary" onclick="startStoryPage('${a.chapter}',${nextP})">Next page ➜</button>`:`<button class="primary" onclick="startChapterQuiz('${a.chapter}')">🧠 Chapter quiz ➜</button>`}
  else btns+=`<button class="primary" onclick="restartTyping()">↻ Again</button>${kind==='practice'?`<button class="green" onclick="go('games')">🎮 Play a game</button>`:''}`;
  btns+=`<button onclick="go('home')">🏠 Home</button>`;
  showModal(`<div class="result">${avatarSVG(D.profile.avatar,happy?'happy':'sad',90)}
   ${isLesson?`<div class="stars">${[1,2,3].map(i=>i<=stars?'★':'<span class="off">★</span>').join('')}</div>`:medal?`<div style="font-size:54px">${medal==='gold'?'🥇':medal==='silver'?'🥈':'🥉'}</div>`:`<h2>${kind==='race'?(best?'You won! 🏆':'Ghost won 👻'):'Well done!'}</h2>`}
   <h3>${msg}</h3>${extra?`<p style="font-size:18px;font-weight:600;color:var(--accent2)">${extra}</p>`:''}
   ${isLesson?`<p style="font-size:22px;letter-spacing:4px;margin:6px 0">${passed?'✔ Lesson passed':roundDots(Math.min(rec.good||0,need),need)}</p><p class="muted" style="margin-top:0">${passed?'':'Good rounds done: '+Math.min(rec.good||0,need)+' of '+need+' · '}Target: 90% accuracy and ${tgt} WPM</p>`:''}
   ${canSkip?`<p class="muted">Your accuracy is good, but the speed target is hard right now. You can move on. These keys will be added to your weak-key practice.</p>`:''}
   <div class="resgrid"><div><b>${wpm}</b>WPM${isLesson?` <small>(${Math.round(wpm/tgt*100)}% of target)</small>`:''}</div><div><b>${acc}%</b>Accuracy</div><div><b>${fmtTime(secs)}</b>Time</div></div>
   ${tip?`<div class="buddytip">${avatarSVG(D.profile.avatar,'normal',40)}<div>${tip.text}${tip.action?` <button class="mini" onclick="${tip.action}">${tip.label}</button>`:''}</div></div>`:''}
   <p class="muted">+${xp} XP · ${errs} mistake${errs===1?'':'s'} · best combo 🔥 ${a.maxCombo}</p>
   <div class="mbtns">${btns}</div></div>`)}
function moveOn(){const a=CUR.arg;const L=a.np?NUMPAD_LESSONS[a.idx]:LESSONS[a.idx];const r=D.lessons[L.id];r.passed=true;r.skipped=true;
  const ks=[...(L.nk||L.keys||'')].filter(c=>/[a-z0-9]/.test(c));ks.forEach(k=>{if(!D.focusKeys.includes(k))D.focusKeys.push(k)});save();
  toast('Moving on! Those keys are added to your weak-key practice 💪');if(a.np)startNumpad(a.idx+1);else startLesson(a.idx+1)}

/* ---------- smart buddy tips after a round ---------- */
function buddyTip(r){
  if(r.kind==='quest'||r.kind==='story'&&r.acc>=90)return null;
  if(r.acc<90)return{text:`Your accuracy was ${r.acc}%. Slow down a little and aim for the right key. Speed comes from accuracy.`};
  // slowest key this round
  let slow=null;if(r.kt){const arr=Object.entries(r.kt).filter(([k,[t,c]])=>c>=3&&k!=='space').map(([k,[t,c]])=>({k,ms:t/c}));
    if(arr.length>=4){const avg=sum(arr.map(x=>x.ms))/arr.length;const top=arr.sort((a,b)=>b.ms-a.ms)[0];if(top.ms>avg*1.5)slow=top.k}}
  if(r.tgt&&r.wpm<r.tgt*0.85)return{text:`Accuracy is good! Now build speed: a 30-second sprint helps your fingers move faster.`,action:"startSprint()",label:'⚡ Sprint'};
  if(slow)return{text:`You pause a little before <b>${esc(slow.toUpperCase())}</b>. A quick drill will fix it.`,action:`startKeyDrill('${slow==="'"?"\\'":slow}')`,label:`🎯 ${esc(slow.toUpperCase())} drill`};
  const wf=weakestFinger();if(wf&&Math.random()<.5)return{text:`Your <b>${FNAME[wf.f].toLowerCase()}</b> needs a little love (${wf.x.acc}% accuracy).`,action:`startFingerDrill('${wf.f}')`,label:'✋ Finger drill'};
  if(r.tgt&&r.acc>=97&&r.wpm>=r.tgt*1.3&&!r.passed)return{text:`That was easy for you! You could skip ahead with the Typing Quest.`,action:"startQuest()",label:'🧭 Quest'};
  return null}

/* ---------- starting lessons & practice ---------- */
function startLesson(i){if(!lessonOpen(i)){toast('Finish the lesson before this one to open it.');return}const L=LESSONS[i];
  go('type',{kind:'lesson',lessonId:L.id,idx:i,title:`Lesson ${L.n}: ${L.title}`,tip:L.tip,text:genLesson(L),tgt:targetWpm(L),regen:()=>genLesson(L),
    pace:L.type==='road'?targetWpm(L):0,hideKb:L.type==='road'})}
function startNumpad(i){if(!npOpen(i)){toast('Number pad lessons open after Speed Road 35 WPM.');return}const L=NUMPAD_LESSONS[i];if(D.settings.keyboard!=='desktop')setKb('desktop');
  go('type',{kind:'lesson',np:true,lessonId:L.id,idx:i,title:L.title,tip:L.tip,text:genLesson(L),numpad:true,tgt:targetWpm(L),regen:()=>genLesson(L)})}
function startPractice(kind){const set=currentLetterSet();const full=set.length>=26;let text,title,regen;
  if(kind==='words'){regen=()=>{const pool=wordsFor(set).concat(gkWordsFor(set));return pool.length>=5?fill('',220,()=>rnd(pool)):fill('',160,()=>pseudo(set,set))};title='Word practice'}
  else if(kind==='weak'){const wk=weakKeys().map(x=>x.k);if(!wk.length){toast('Finish a few lessons first, then your weak keys will show here.');return}regen=()=>drillText(wk,180);title='Weak keys: '+wk.join(' ').toUpperCase()}
  else if(kind==='slow'){const sk=slowKeys().map(x=>x.k);if(!sk.length){toast('Type a little more, then your slow keys will show here.');return}regen=()=>drillText(sk,180);title='Slow keys: '+sk.join(' ').toUpperCase()}
  else if(kind==='sentences'){regen=()=>gkSentences(260,numbersOK());title='GK sentences'}
  else{regen=()=>gkParagraph(320,numbersOK());title='GK paragraph'}
  go('type',{kind:'practice',sub:kind,title,tip:full||kind==='words'?'Accuracy first, speed will follow.':'Best after you finish all the letters.',text:regen(),regen})}
function startKeyDrill(k){const regen=()=>drillText([k],150);go('type',{kind:'practice',sub:'keydrill',title:`Key drill: ${k.toUpperCase()}`,tip:'Watch the keyboard guide for the right finger.',text:regen(),regen})}
function startFingerDrill(f){const keys=Object.keys(CHAR).filter(c=>c.length===1&&/[a-z;,./]/.test(c)&&fingerOfChar(c)===f&&currentLetterSet().includes(c));
  if(!keys.length){toast('That finger has no keys in your lessons yet.');return}
  const regen=()=>drillText(keys,170);go('type',{kind:'practice',sub:'finger',title:`Finger drill: ${FNAME[f]}`,tip:`Keys for this finger: ${keys.join(' ').toUpperCase()}`,text:regen(),regen})}
function startWarmup(){const set=currentLetterSet();const pool=wordsFor(set).concat(gkWordsFor(set));const regen=()=>fill('asdf jkl; asdf jkl;',90,()=>pool.length>=5?rnd(pool):pseudo(set,set));
  go('type',{kind:'practice',sub:'warmup',title:'Quick warm-up',tip:'Fingers on the home row. Feel the bumps on F and J, then type slowly.',text:regen(),regen})}
function startTest(m){const regen=()=>gkParagraph(m*60*7,numbersOK());go('type',{kind:'test',title:`${m}-minute speed test`,tip:'Keep going until the timer ends. Accuracy still counts!',text:regen(),regen,duration:m*60,ghostWpm:D.bests['test'+m]||0,dur:m,hideKb:true,sub:m===1?'check':null})}
/* speed tools */
function startSprint(){const set=currentLetterSet();const full=set.length>=26;
  const one=full?typeable(rnd(allLines()),numbersOK()):fill('',45,()=>{const p=wordsFor(set);return p.length?rnd(p):pseudo(set,set)});
  const regen=()=>Array(12).fill(one).join(' ');
  go('type',{kind:'sprint',title:'⚡ Beat Yesterday: 30-second sprint',tip:`Type the same sentence again and again. Best: ${D.bests.sprint||0} WPM. Gold = beat it!`,text:regen(),regen,duration:30,ghostWpm:D.bests.sprint||0})}
function startWordRush(){const set=currentLetterSet();const pool=COMMON200.filter(w=>[...w].every(c=>set.includes(c)));
  if(pool.length<8){toast('Word Rush opens after a few more lessons.');return}
  const regen=()=>fill('',600,()=>rnd(pool));go('type',{kind:'wordrush',title:'🔥 Word Rush: the 200 most used words',tip:'These words make up half of everything you will ever type. Build a big combo!',text:regen(),regen,duration:60})}
function startComboChain(){const set=currentLetterSet();const pool=GROUPS.filter(g=>[...g].every(c=>set.includes(c)));
  if(pool.length<5){toast('Combo Chain opens after the Top Row lessons.');return}
  const regen=()=>fill('',400,()=>{const g=rnd(pool);return g+g+' '+g});go('type',{kind:'practice',sub:'combo',title:'⛓️ Combo Chain: letter groups',tip:'Type each group as one quick movement: th, in, ing, tion...',text:regen(),regen,duration:45})}
function startRace(){const set=currentLetterSet();let regen;
  if(set.length>=26)regen=()=>gkSentences(150,numbersOK());else{regen=()=>{const pool=wordsFor(set);return fill('',90,()=>pool.length>=5?rnd(pool):pseudo(set,set))}}
  go('type',{kind:'race',title:'👻 Ghost Race',tip:'Finish before your ghost reaches the flag!',text:regen(),regen,ghostWpm:D.bests.race||10})}

/* ================= GAMES ================= */
let G=null;
const BCOL=['#FF6B6B','#7C5CFF','#14B39A','#FF8A4C','#4FA3FF','#F25FA8','#F5B301'];
SCR.game=a=>`<div class="ghud"><span class="chip" style="font-size:16px">Score: <b id="gS">0</b></span><span class="chip" style="font-size:16px" id="gX"></span>
  <button onclick="pauseGame()">⏸ Pause</button><span class="muted" style="align-self:center">${a.g==='balloon'?'Press the letter on a balloon to pop it.':'Type a word to clear it. Start typing any word you see.'}</span></div>
  <div class="arena" id="arena"><div class="hint" id="gHint" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px">Press any letter to start!</div></div>`;
SCR.gameAfter=a=>{const set=currentLetterSet();const letters=[...set].filter(c=>/[a-z]/.test(c));
  let words=gkWordsFor(set).concat(wordsFor(set)).filter(w=>w.length<=9);if(words.length<8)words=Array.from({length:30},()=>pseudo(set,set)).filter(Boolean);
  G={g:a.g,score:0,lives:3,time:60,items:[],typed:'',target:null,letters,words,spawn:0,started:false,paused:false,over:false,last:0,elapsed:0};hud()};
function hud(){if(!G)return;$('#gS').textContent=G.score;$('#gX').innerHTML=G.g==='balloon'?`⏱ ${Math.ceil(G.time)}s`:'❤️'.repeat(G.lives)+'🤍'.repeat(3-G.lives)}
function gameLoop(t){if(!G||G.over)return;if(G.paused){G.last=t;requestAnimationFrame(gameLoop);return}
  const dt=Math.min(.05,(t-G.last)/1000||0);G.last=t;G.elapsed+=dt;const ar=$('#arena');if(!ar)return;const H=ar.clientHeight,W=ar.clientWidth;G.spawn-=dt;
  if(G.g==='balloon'){G.time-=dt;if(G.spawn<=0){G.spawn=Math.max(.45,1.15-G.score*.015);const el=document.createElement('div');el.className='balloon';const ch=rnd(G.letters);el.textContent=ch.toUpperCase();el.style.background=rnd(BCOL);
      const it={el,ch,x:Math.random()*(W-80)+8,y:H+10,v:45+G.score*1.6+Math.random()*20};el.style.left=it.x+'px';ar.appendChild(el);G.items.push(it)}
    G.items.forEach(it=>{it.y-=it.v*dt;it.el.style.top=it.y+'px'});G.items=G.items.filter(it=>{if(it.y<-100){it.el.remove();return false}return true});
    if(G.time<=0){endGame();return}}
  else{if(G.spawn<=0){G.spawn=Math.max(1.3,3.2-G.score*.06);const w=rnd(G.words);const el=document.createElement('div');el.className='fword';el.textContent=w;ar.appendChild(el);
      const it={el,w,x:Math.random()*(W-170)+10,y:-40,v:22+G.score*1.3};el.style.left=it.x+'px';G.items.push(it)}
    G.items.forEach(it=>{it.y+=it.v*dt;it.el.style.top=it.y+'px'});
    for(const it of [...G.items])if(it.y>H-40){it.el.remove();G.items=G.items.filter(x=>x!==it);if(G.target===it){G.target=null;G.typed=''}G.lives--;SND.lose();hud();if(G.lives<=0){endGame();return}}}
  hud();requestAnimationFrame(gameLoop)}
function gameKey(e){if(e.key==='Escape'){e.preventDefault();pauseGame();return}
  if(!G||G.over||G.paused||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key.length!==1)return;e.preventDefault();const k=e.key.toLowerCase();
  if(!G.started){G.started=true;$('#gHint').remove();G.last=performance.now();requestAnimationFrame(gameLoop);if(G.g==='balloon')return}
  if(G.g==='balloon'){const c=G.items.filter(it=>it.ch===k).sort((a,b)=>a.y-b.y)[0];
    if(c){c.el.classList.add('pop');setTimeout(()=>c.el.remove(),200);G.items=G.items.filter(x=>x!==c);G.score++;SND.pop()}else SND.err()}
  else{const want=G.typed+k;
    if(!G.target){const c=G.items.filter(it=>it.w.startsWith(want)).sort((a,b)=>b.y-a.y)[0];if(c){G.target=c;c.el.classList.add('tgt')}else{SND.err();return}}
    if(G.target.w.startsWith(want)){G.typed=want;G.target.el.innerHTML=`<i>${esc(want)}</i>${esc(G.target.w.slice(want.length))}`;
      if(want===G.target.w){const t=G.target;t.el.remove();G.items=G.items.filter(x=>x!==t);G.target=null;G.typed='';G.score++;SND.pop()}}else SND.err()}
  hud()}
function pauseGame(){if(!G||G.over||G.paused)return;G.paused=true;showModal(`<div class="result"><h2>Paused</h2><div class="mbtns"><button class="primary" onclick="closeModal()">▶ Resume</button><button onclick="go('games')">Quit</button></div></div>`,()=>{if(G)G.paused=false})}
function stopGame(){if(G){G.over=true;G=null}}
function endGame(){const g=G;g.over=true;const key=g.g;const best=g.score>(D.bests[key]||0);if(best)D.bests[key]=g.score;
  recordSession({type:'game',game:key,secs:Math.round(g.elapsed),xp:g.score*2,wpm:null,acc:null,chars:0,errors:0,spd:false});if(best){SND.win();confetti()}
  showModal(`<div class="result">${avatarSVG(D.profile.avatar,'happy',90)}<h2>${best?'New best score! 🏆':'Game over!'}</h2><div class="resgrid" style="grid-template-columns:1fr 1fr"><div><b>${g.score}</b>${key==='balloon'?'balloons popped':'words cleared'}</div><div><b>${D.bests[key]}</b>best</div></div>
   <p class="muted">+${g.score*2} XP</p><div class="mbtns"><button class="primary" onclick="go('game',{g:'${key}'})">Play again</button><button onclick="go('home')">🏠 Home</button></div></div>`)}

/* ================= TYPING QUEST (placement) ================= */
const QUEST_PARTS=[
 {name:'Level 1: Home Row',set:()=>letterSet(IDX.h6),tgt:8,mark:['h1','h2','r1','h3','h4','r2','h5','h6'],text:()=>{const p=wordsFor(letterSet(IDX.h6));return fill('',400,()=>rnd(p))}},
 {name:'Level 2: All Letters',tgt:14,mark:['t1','t2','r3','t3','t4','r4','t5','t6','b1','b2','r5','b3','b4','r6','b5','b6'],text:()=>fill('',500,()=>rnd(WORDS.concat(allGKWords())))},
 {name:'Level 3: Capitals & Sentences',tgt:18,mark:['c1','c2','c3'],text:()=>gkSentences(600,false)}];
function startQuest(){D.questAsked=true;save(true);QUEST.part=0;QUEST.res=[];questIntro()}
const QUEST={part:0,res:[]};
function questIntro(){const q=QUEST_PARTS[QUEST.part];
  showModal(`<div class="result"><div style="font-size:50px">🧭</div><h2>Typing Quest · ${q.name}</h2><p>Type for <b>45 seconds</b>. Your buddy will see what you already know, so you can skip lessons you don't need.</p>
  <p class="muted">To pass this level: 92% accuracy and ${q.tgt} WPM.</p><div class="mbtns"><button class="primary" onclick="closeModal(true);questGo()">Start</button><button onclick="closeModal()">Not now</button></div></div>`)}
function questGo(){const q=QUEST_PARTS[QUEST.part];go('type',{kind:'quest',title:'🧭 Typing Quest · '+q.name,tip:'Just type naturally. No pressure!',text:q.text(),duration:45})}
function questPartDone(r){stopTyping();const q=QUEST_PARTS[QUEST.part];const pass=r.acc>=92&&r.wpm>=q.tgt;QUEST.res.push({name:q.name,pass,...r});
  recordSession({type:'practice',sub:'quest',wpm:r.wpm,acc:r.acc,chars:0,secs:Math.round(r.secs),xp:10,spd:true});
  if(pass&&QUEST.part<QUEST_PARTS.length-1){QUEST.part++;
    showModal(`<div class="result">${avatarSVG(D.profile.avatar,'happy',80)}<h2>Level passed! 🎉</h2><p>${r.wpm} WPM · ${r.acc}% accuracy</p><p>Ready for the next level?</p><div class="mbtns"><button class="primary" onclick="closeModal(true);questGo()">Next level ➜</button><button onclick="questFinish()">Stop here</button></div></div>`);return}
  questFinish()}
function questFinish(){closeModal(true);let skipped=0;
  QUEST.res.forEach((r,i)=>{if(r.pass)QUEST_PARTS[i].mark.forEach(id=>{const rec=D.lessons[id]||{stars:0,bestWpm:0,bestAcc:0,tries:0,good:0};if(!rec.passed){rec.passed=true;rec.tested=true;rec.stars=Math.max(rec.stars||0,2);D.lessons[id]=rec;skipped++}})});
  D.quest={done:true,ts:nowMs(),res:QUEST.res.map(r=>({name:r.name,pass:r.pass,wpm:r.wpm,acc:r.acc}))};save();checkAwards();
  const ni=nextLessonIdx();
  showModal(`<div class="result">${avatarSVG(D.profile.avatar,'happy',90)}<h2>Quest complete! 🧭</h2>
   ${QUEST.res.map(r=>`<p>${r.pass?'✅':'🔸'} <b>${r.name}</b>: ${r.wpm} WPM, ${r.acc}%</p>`).join('')}
   <p style="font-size:17px">${skipped?`You tested out of <b>${skipped} lessons</b>! 🎉`:'Great start! Your buddy will build your skills from here.'}</p>
   <p class="muted">Your next lesson: <b>${esc(LESSONS[ni].title)}</b></p>
   <div class="mbtns"><button class="primary" onclick="startLesson(${ni})">Start it ➜</button><button onclick="go('home')">🏠 Home</button></div></div>`)}

/* ================= DAILY PLAN, GIFTS, CHALLENGES ================= */
function makePlan(){const tk=todayKey();if(D.plan&&D.plan.day===tk)return D.plan;
  const phone=isPhone();const steps=[];const ni=nextLessonIdx();
  if(phone){
    steps.push(hcMode()?{kind:'daily',label:'High Court round (20)',why:'9 English, 8 GK and 3 Maths, the same mix as the exam.',act:"startDaily()",match:['quiz:daily']}:{kind:'daily',label:'Daily 10 quiz',why:'10 fresh exam questions, every option explained.',act:"startDaily()",match:['quiz:daily']});
    if(hcMode()&&isWeekend()&&writingOpenToday())steps.push({kind:'writing',label:'Writing practice (this week)',why:'Précis, comprehension and essays on paper, like the High Court written test.',act:"go('writing')",match:['writing']});
    const due=dueCount();if(due>=3)steps.push({kind:'review',label:`Review ${due} cards`,why:'These are questions you missed before. Fixing them now makes them stick.',act:"startReview()",match:['quiz:review']});
    else{const ch=nextChapter();if(ch)steps.push({kind:'story',label:`Read: ${ch.title}`,why:'A short story chapter with exam facts inside.',act:`openChapter('${ch.id}')`,match:['quiz:chapter']})}
    steps.push({kind:'fun',label:'Topic quiz on your weakest topic',why:`Your weakest topic is ${GKX.topics[weakestTopic()].name}.`,act:`startTopicQuiz('${weakestTopic()}')`,match:['quiz:topic']});
  }else{
    steps.push({kind:'warmup',label:'Warm-up (2 min)',why:'Wakes up your fingers and reminds them of the home row.',act:'startWarmup()',match:['practice:warmup']});
    const wf=weakestFinger(),sk=slowKeys();const recentL=D.sessions.slice(-2).filter(s=>s.type==='lesson').length===2;
    if(!recentL||!wf)steps.push({kind:'lesson',label:`Lesson: ${LESSONS[ni].title}`,why:'Your next step on the journey.',act:`startLesson(${ni})`,match:['lesson']});
    else steps.push({kind:'finger',label:`Finger drill: ${FNAME[wf.f]}`,why:`This finger has ${wf.x.acc}% accuracy. A short drill helps most.`,act:`startFingerDrill('${wf.f}')`,match:['practice:finger']});
    const boosters=[{label:'⚡ Beat Yesterday sprint',act:'startSprint()',match:['sprint']},{label:hcMode()?'⚖️ High Court round (20)':'🧠 Daily 10 GK quiz',act:'startDaily()',match:['quiz:daily']},{label:'🎮 A game',act:"go('games')",match:['game']}];
    if(currentLetterSet().length>=12)boosters.push({label:'🔥 Word Rush',act:'startWordRush()',match:['wordrush']});
    if(sk.length)boosters.push({label:`🐢 Slow keys: ${sk.map(x=>x.k.toUpperCase()).join(' ')}`,act:"startPractice('slow')",match:['practice:slow']});
    const b=boosters[Math.floor(Date.parse(tk)/864e5)%boosters.length];steps.push(Object.assign({kind:'booster',why:'Something different keeps it fun!'},b))}
  D.plan={day:tk,created:Date.now(),steps,done:steps.map(()=>false),gift:false,phone};save(true);return D.plan}
function sessionTags(s){const t=[s.type];if(s.sub)t.push(s.type+':'+s.sub);return t}
function updatePlanAfter(s){const p=D.plan;if(!p||p.day!==dayKey(s.ts))return;const tags=sessionTags(s);let ch=false;
  p.steps.forEach((st,i)=>{if(!p.done[i]&&st.match.some(m=>tags.includes(m))){p.done[i]=true;ch=true}});
  if(ch&&p.done.every(Boolean)&&!p.gift)setTimeout(()=>{toast('🎁 Today\'s plan complete! Open your mystery gift on the Home screen.',5000)},1500)}
function openGift(){const p=D.plan;if(!p||!p.done.every(Boolean)||p.gift)return;p.gift=true;D.rewards.gifts=(D.rewards.gifts||0)+1;
  const notOwned=OUTFITS.filter(o=>!D.rewards.outfits.includes(o.id));const themes=THEMES.filter(t=>!D.rewards.themes.includes(t.id));let html;
  const roll=Math.random();
  if(notOwned.length&&roll<.5){const o=rnd(notOwned);D.rewards.outfits.push(o.id);D.rewards.outfit=o.id;html=`<div style="font-size:50px">${o.icon}</div><h2>${o.name}!</h2>${avatarSVG(D.profile.avatar,'happy',110,o.id)}<p>Your buddy is wearing it now. Change outfits in Badges.</p>`}
  else if(themes.length&&roll<.65){const t=themes[0];D.rewards.themes.push(t.id);html=`<div style="font-size:50px">🎨</div><h2>New theme: ${t.name}</h2><p>Try it in Settings ➜ Look.</p>`}
  else if(roll<.85){recordSession({type:'bonus',secs:0,xp:50,spd:false});html=`<div style="font-size:50px">✨</div><h2>+50 bonus XP!</h2>`}
  else html=`<div style="font-size:50px">💌</div><h2>A message from ${esc(buddyName())}</h2><p style="font-size:18px">${rnd(['Every key you press today is a step towards the life you want. Proud of you!','You showed up today. That is what winners do, quietly, every day.','Some days are slow, some are fast. You kept going. That is the real skill.','Little by little, a little becomes a lot. Today you added a little more!'])}</p>`;
  save();SND.badge();confetti();showModal(`<div class="result">${html}<div class="mbtns"><button class="primary" onclick="closeModal();render()">Yay! 🎉</button></div></div>`)}
const CHALLENGE_POOL=[
 {id:'words1000',t:'Type 1,000 words this week',goal:1000,val:ss=>Math.round(sum(ss.map(s=>(s.chars||0)/5)))},
 {id:'gold3',t:'Win 3 gold medals in sprints',goal:3,val:ss=>ss.filter(s=>s.medal==='gold').length},
 {id:'quiz50',t:'Answer 50 quiz questions correctly',goal:50,val:ss=>sum(ss.map(s=>s.right||0))},
 {id:'days5',t:'Study on 5 different days',goal:5,val:ss=>new Set(ss.map(s=>dayKey(s.ts))).size},
 {id:'story3',t:'Finish 3 story pages',goal:3,val:ss=>ss.filter(s=>s.type==='story'||s.sub==='chapter').length},
 {id:'mins90',t:'Study for 90 minutes',goal:90,val:ss=>Math.round(sum(ss.map(s=>s.secs||0))/60)}];
function getChallenges(){const wk=weekKey();if(!D.challenges[wk]){const seed=Date.parse(wk)/864e5;const ids=[CHALLENGE_POOL[seed%CHALLENGE_POOL.length].id,CHALLENGE_POOL[(seed+2)%CHALLENGE_POOL.length].id];
    D.challenges[wk]={ids,done:{}};const keys=Object.keys(D.challenges).sort();while(keys.length>8)delete D.challenges[keys.shift()]}
  const c=D.challenges[wk];const ss=D.sessions.filter(s=>dayKey(s.ts)>=wk);
  return c.ids.map(id=>{const def=CHALLENGE_POOL.find(x=>x.id===id);const v=def.val(ss);return{...def,v:Math.min(v,def.goal),done:!!c.done[id]}})}
function checkChallenges(){const wk=weekKey();const list=getChallenges();list.forEach(ch=>{if(!ch.done&&ch.v>=ch.goal){D.challenges[wk].done[ch.id]=nowMs();
  D.sessions.push({id:uid(),ts:nowMs(),type:'bonus',secs:0,xp:100,spd:false});setTimeout(()=>{toast(`🏅 Weekly challenge done: ${ch.t}! +100 XP`,5000);SND.badge();confetti()},1200)}})}
