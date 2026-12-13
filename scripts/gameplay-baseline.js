// Run from any directory: node scripts/gameplay-baseline.js
// Diagnostics only: known balance issues must not prevent baseline capture.
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const rows=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'calibrate-economy.js')],{encoding:'utf8'}));
if(rows.length!==72) throw Error('Expected 72 baseline runs; update baseline contract explicitly if matrix changes');
const groups=new Map();
for(const r of rows){
 const key=r.level+':'+r.name;
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(r);
}
const outcomes=r=>JSON.stringify([r.completed,r.goalsMet,r.lost,r.approval,r.rating,r.tax,r.cuts,r.cash,r.homes,r.need,r.debt,r.infrastructure,r.restricted]);
const report={runs:rows.length,insensitivePairs:[...groups.values()].filter(g=>new Set(g.map(outcomes)).size===1).length,groups:groups.size,cities:[1,2].map(level=>{
 const city=rows.filter(r=>r.level===level);
 return {level,winningFamilies:[...new Set(city.filter(r=>!r.lost&&r.goalsMet>0).map(r=>r.name))],maxEndingCash:Math.max(...city.map(r=>r.cash)),debtOnlyWins:city.filter(r=>r.name==='bonds'&&!r.lost&&r.goalsMet>0).length};
}),rows};
console.log(JSON.stringify(report,null,2));
