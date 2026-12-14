// Run with npm run audit [-- --ids --forms]. No learner history is read.
import {loadBank} from '../server.mjs';
import {buildExam,domainTargets} from '../public/engine.js';
import { styleAudit } from './style-audit.mjs';
const bank = await loadBank();
if (bank.errors.length) throw new Error(bank.errors.join('\n'));
const questions = bank.questions.filter(q => (q.select ?? 1) === 1).sort((a,b) => a.id.localeCompare(b.id));
const percent = (n, d) => (100*n/d).toFixed(1)+'%';
const count = (arr, pred) => arr.filter(pred).length;
console.log(bank.questions.length, 'items in bank,', questions.length, 'single-answer.');
const taskCounts = {};
for (const q of bank.questions) taskCounts[q.task] = (taskCounts[q.task] || 0)+1;
console.log(Object.keys(taskCounts).length, 'task codes. Tasks with <=3 items', Object.entries(taskCounts).filter(([,n])=>n<=3).sort());
console.log('\nWhen just one option has the feature, how often is it the key?');
for (const re of [/\(/, /\bso\b/i, /:/]) {
  const hits = questions.filter(q => count(q.options, o => re.test(o.text)) === 1);
  const keys = count(hits, q => q.options.find(o => re.test(o.text)).correct);
  console.log(String(re), keys+'/'+hits.length, hits.length ? percent(keys,hits.length) : 'n/a');
  if (process.argv.includes('--ids')) console.log(hits.map(q=>q.id).join(' '));
}
console.log('\nPredicting the key using only punctuation, a digit indicator, and common words.');
console.log('For each row, train on the other scenarios. Ties split credit equally.');
const audit = styleAudit(questions);
for (const row of audit.rows) console.log(row.scenario, row.correct+'/'+row.total, percent(row.correct,row.total));
const total = audit.correct;
console.log('All single-answer items', total+'/'+questions.length, percent(total,questions.length));
console.log('Chance', percent(questions.reduce((sum,q) => sum + 1/q.options.length,0), questions.length));
console.log('These signals describe this bank. They do not measure human accuracy or exam difficulty.');
if (process.argv.includes('--forms')) await auditForms();

async function auditForms() {

  const index = new Map(bank.questions.map(q=>[q.id,q]));
  const targets = domainTargets(60);
  const exact = form => Object.entries(targets).every(([d,n]) =>
    count(form.items, x=>index.get(x.id).domain===d) === n);
  const pairs = bank.questions.flatMap((q,i) => q.family ? bank.questions.slice(i+1)
    .filter(x => x.family === q.family).map(x => [q.id,x.id]) : []);
  const frequency = pairs.map(()=>0);
  const trials = 1000;
  const stats = {};
  const reached = new Set();
  const add = (name,val) => { (stats[name] ??= []).push(val); };
  console.log('\nRunning', trials, 'seeded sequences. This can take around 30 seconds.');
  for(let seed=1; seed<=trials; seed++) {
    const draw = (i,avoid,totalItems=60) => buildExam(bank, {seed:seed+100003*i,avoid,totalItems});
    const seen = new Set();
    for(let i=0;i<3;i++) {
      const f=draw(i,seen);
      const ids=f.items.map(x=>x.id);
      if (i===0) {
        ids.forEach(id=>reached.add(id));
        for (const level of ['straightforward','applied','demanding']) {
          add('Estimated '+level+' items on fresh form',count(ids,id=>index.get(id).difficulty===level));
        }
        add('Public example analogues on fresh form',count(ids,id=>index.get(id).guideSample));
        const together = pairs.map(p=>p.every(id=>ids.includes(id)));
        together.forEach((v,j)=>frequency[j]+=Number(v));
        add('At least one listed pair on fresh form (0 or 1)',Number(together.some(Boolean)));
        add('Distinct task codes on fresh form',new Set(ids.map(id=>index.get(id).task)).size);
        add('Select TWO items on fresh form',count(ids,id=>index.get(id).select===2));
      } else {
        add('Repeats on consecutive mock '+(i+1),count(ids,id=>seen.has(id)));
      }
      ids.forEach(id=>seen.add(id));
    }
    const practice=[];
    for (let i=0;i<3;i++) {
      const avoid=new Set(practice.slice(-2).flat());
      practice.push(draw(i,avoid,30).items.map(x=>x.id));
    }
    const all=new Set(practice.flat());
    const recent=new Set(practice.slice(-2).flat());
    for(const [label,avoid] of [['current setting',recent],['avoid all prior IDs',all]]) {
      const f=draw(3,avoid);
      add('Repeats on first mock after 3 x 30 practice, '+label,count(f.items,x=>all.has(x.id)));
    }
  }
  console.log('Distinct items on fresh forms', reached.size+'/'+index.size);
  for(const [name,v] of Object.entries(stats)) console.log(name, 'mean', (v.reduce((a,b)=>a+b)/trials).toFixed(3),'range',Math.min(...v),Math.max(...v));
  console.log('Question family overlaps by ID');
  pairs.forEach((p,i)=>console.log(p.join(' + '),frequency[i]+'/'+trials));
  const ids=bank.scenarios.map(s=>s.id);
  if(ids.length !== 6) return;
  const combos=[];
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++) combos.push(ids.filter((_,k)=>k!==i && k!==j));
  let n=0,allExact=0;
  for(const scenarioIds of combos) {
    let ok=0;
    for(let seed=1;seed<=20;seed++) ok+=Number(exact(buildExam(bank,{seed,scenarioIds})));
    n+=ok;
    allExact+=Number(ok===20);
  }
  console.log("Exact domain counts",n+"/300 forms",allExact+"/15 combinations exact for all 20 seeds");
}
