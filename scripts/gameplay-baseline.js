// Run from any directory: node scripts/gameplay-baseline.js
// Diagnostics only: known balance issues must not prevent baseline capture.
const assert=require('node:assert/strict');
const calibrate=require('./calibrate-economy');
const rows=calibrate();
assert.deepEqual(rows,calibrate(),'Calibration must replay exactly');
if(rows.length!==72) throw Error('Expected 72 baseline runs; update baseline contract explicitly if matrix changes');
const groups=new Map();
for(const r of rows){
 const key=r.level+':'+r.name;
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(r);
}
assert.equal(groups.size,24);
for(const g of groups.values())assert.deepEqual(g.map(r=>r.fiscal).sort(),['cuts-first','defend','tax-first']);
const identical=project=>[...groups.values()].filter(g=>new Set(g.map(r=>JSON.stringify(project(r)))).size===1).length;
const report={runs:rows.length,groups:groups.size,
 identicalResults:identical(r=>[r.completed,r.objectives,r.elections.map(e=>[e.y,e.won])]),
 identicalStateTraces:identical(r=>r.trace),
 cities:[1,2].map(level=>{
 const city=rows.filter(r=>r.level===level);
 assert.equal(city.length,36);
 return {level,peakCash:Math.max(...city.map(r=>r.peakCash)),winningFamilies:[...new Set(city.filter(r=>!r.lost&&r.goalsMet>0).map(r=>r.name))],maxEndingCash:Math.max(...city.map(r=>r.cash)),debtOnlyWins:city.filter(r=>r.name==='bonds'&&!r.lost&&r.goalsMet>0).length};
}),rows};
console.log(JSON.stringify(report,null,2));
