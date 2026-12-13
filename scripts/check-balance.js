// Plays scripted strategies through the game rules and prints approval,
// elections, ratings and goals. Run from the repo root: node scripts/check-balance.js
// Use it after changing budget, credit or approval constants in dist/budget.js.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dist = path.join(__dirname, '..', 'dist');
const ctx = { localStorage: { getItem: () => null, setItem: () => {} }, console };
vm.createContext(ctx);
vm.runInContext(['policies.js', 'preservation.js', 'infrastructure-model.js', 'budget.js', 'simulation.js', 'hearings.js'].map(f => fs.readFileSync(path.join(dist, f), 'utf8')).join('\n') + `
function step(v){return Math.round(v*100)/100}
// Keep next year's budget fundable: raise taxes within legal limits, then cut services.
function balance(){let k=0;while(budgetGap()<0&&k++<40){const c=city();
  if(s.taxRate+TAX_STEP<=Math.min(c.baseRate+TAX_MAX,s.adoptedRate+TAX_MOVE)){s.taxRate=step(s.taxRate+TAX_STEP);continue}
  if(s.serviceCut<0.15){s.serviceCut=SERVICE_CUTS[SERVICE_CUTS.indexOf(s.serviceCut)+1];continue}break}}
// Optionally defend at least an A rating with taxes.
function defend(){const m=millsForCoverage(s,nextBudget(),Math.min(RATING_FLOOR[s.rating],RATING_FLOOR.A));const c=city();
  if(m>0)s.taxRate=Math.min(s.adoptedRate+TAX_MOVE,c.baseRate+TAX_MAX,step(s.taxRate+m))}
function run(level,plan,keep){s=initial(level);
  while(s.year<=city().years){const [i,d]=plan(s);s.d=d;s.proposal=i;if(i!==null&&reason(i))s.proposal=null;if(keep)defend();balance();advanceSimulation()}
  const g=goals(s,completedYears(s)).filter(x=>x.met).map(x=>x.name.split(' ')[0]);
  return 'approval '+s.approvalHistory.map(a=>a.approval).join(',')+' | elections '+(s.elections.map(e=>e.y+(e.won?'W':'L')).join(' ')||'-')+' | '+s.rating+' | '+s.taxRate+' mills | goals '+(g.join('+')||'none')}
this.run=run;`, ctx);
const each = seq => st => seq[(st.year - 1) % seq.length];
const plans = [
  [1, 'Save every year', each([[null, 0]])],
  [1, 'Bond every year', st => [5, (st.year - 1) % 3]],
  [1, 'Bond every year, defend rating', st => [5, (st.year - 1) % 3], true],
  [1, 'Tax credits when affordable', st => st.cash >= 3 ? [1, st.year % 3] : [null, 0]],
  [1, 'Repairs, then vouchers', st => st.risk[2] ? [3, 2] : [0, 1]],
  [1, 'Mixed: credits, repair, two bonds', st => [[1, 0], [3, 2], [5, 1], [0, 1], [5, 2], [1, 2], [3, 2], [0, 1]][st.year - 1]],
  [1, 'Follow town hall option A', st => hearingAgendaFor(st, 0)],
  [2, 'Save every year', each([[null, 0]])],
  [2, 'Bond every year, defend rating', st => [5, (st.year - 1) % 5], true],
  [2, 'Preservation when affordable', st => st.cash >= 4 ? [9, st.year % 5] : [null, 0]],
  [2, 'Follow town hall option A', st => hearingAgendaFor(st, 0)],
];
function hearingAgendaFor(st, k) { const a = vm.runInContext('hearingAgenda()', ctx); return a.candidates[k] || a.candidates[0]; }
for (const [level, name, plan, keep] of plans) console.log((level === 1 ? 'Bayfield   ' : 'Grandhaven ') + name.padEnd(36) + ctx.run(level, plan, keep));
