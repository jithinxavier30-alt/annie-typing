// Usage: node tools/validate_pack.js packs/<file>.json   -> exits 1 on any problem
const fs=require('fs');const vm=require('vm');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../js/content.js','utf8'),ctx);
const base=ctx.window.GK;const idx=JSON.parse(fs.readFileSync(__dirname+'/../packs/index.json','utf8'));
const allIds=new Set(base.questions.map(q=>q.id));const errs=[];
// load other packs' ids
for(const p of idx.packs){try{const pk=JSON.parse(fs.readFileSync(__dirname+'/../packs/'+p.file,'utf8'));(pk.questions||[]).forEach(q=>{if(process.argv[2].endsWith(p.file))return;allIds.add(q.id)})}catch(e){errs.push('index lists missing file '+p.file)}}
const pk=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
if(!pk.id||!pk.title||!pk.date)errs.push('pack needs id, title, date');
const topics=Object.assign({},base.topics,pk.topics||{});
const TYPE_OK=/^[A-Za-z0-9 .,'?]*$/;
(pk.questions||[]).forEach(q=>{const w=s=>errs.push(q.id+': '+s);
  if(!q.id||allIds.has(q.id))w('missing or duplicate id');allIds.add(q.id);
  if(!topics[q.t])w('unknown topic '+q.t);if(!q.q||q.q.length<8)w('question text');
  if(!Array.isArray(q.o)||q.o.length!==4||q.o.some(o=>!o))w('needs 4 options');if(new Set(q.o).size!==4)w('duplicate options');
  if(!(q.a>=0&&q.a<=3))w('answer index 0-3');if(!Array.isArray(q.ex)||q.ex.length!==4||q.ex.some(e=>!e||e.length<8))w('needs 4 explanations');
  if(q.img&&/(^| )(Sree|Dr|Mahatma|Gandhi|Nehru|Ambedkar|Guru|King|Queen|Emperor|Sir)( |$)/.test(q.img))w('img looks like a person');});
(pk.series||[]).forEach(s=>(s.chapters||[]).forEach(c=>{const w=x=>errs.push(c.id+': '+x);
  if(!c.id||!c.title||!Array.isArray(c.pages)||!c.pages.length)w('chapter needs id, title, pages');
  (c.pages||[]).forEach((p,i)=>{if(!TYPE_OK.test(p))w('page '+(i+1)+' has characters outside letters, digits and . , \' ?: '+JSON.stringify(p.replace(/[A-Za-z0-9 .,'?]/g,'')))});
  (c.qs||[]).forEach(id=>{if(!allIds.has(id))w('quiz id not found: '+id)});if(!c.card||!Array.isArray(c.card.facts))w('needs card {title,facts}')}));
if(pk.paper){const ids=new Set((pk.questions||[]).map(q=>q.id));if(!Array.isArray(pk.paper.order)||!pk.paper.order.length)errs.push('paper needs order');else pk.paper.order.forEach(id=>{if(!ids.has(id))errs.push('paper order id not in pack: '+id)});if(!pk.paper.title)errs.push('paper needs title')}
(pk.lines||[]).forEach(l=>{if(!TYPE_OK.test(l))errs.push('line has bad chars: '+l)});
(pk.words||[]).forEach(w=>{if(!/^[a-z]+$/.test(w))errs.push('word must be lowercase letters: '+w)});
if(!idx.packs.some(p=>process.argv[2].endsWith(p.file)))errs.push('pack file is not listed in packs/index.json');
if(errs.length){console.error('PACK INVALID:\n'+errs.join('\n'));process.exit(1)}console.log('OK: '+(pk.questions||[]).length+' questions, '+(pk.series||[]).reduce((a,s)=>a+(s.chapters||[]).length,0)+' chapters');
