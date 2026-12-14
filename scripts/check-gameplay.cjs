const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
let saved=null;
const ctx=vm.createContext({htmlText:String,assert,structuredClone,console,localStorage:{
 getItem:()=>saved,setItem:(key,value)=>{saved=value}
}});
for(const file of ['policies','preservation','infrastructure-model','budget','outlook','simulation','hearings','construction-field','search-field','repair-field','access-field','infrastructure-field','responsive-city','expansion-motion','fieldwork']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file+'.js'),'utf8'),ctx,{filename:file});
}
vm.runInContext(`
s=initial(1);
s.proposal=1;
const result=advanceSimulation();
assert.equal(result.record.y,1);
assert.equal(s.year,2);
assert.equal(s.history.length,1);
assert.equal(s.cash,4);
assert.equal(s.queue[0].due,3);
localStorage.setItem(key,JSON.stringify(s));
s=loadCity();
assert.equal(s.proposal,null);
assert.equal(s.queue.length,1);
advanceSimulation();
assert.equal(s.newHomes[0],0);
advanceSimulation();
assert.equal(s.newHomes[0],24);
assert.equal(s.queue.length,0);
s=initial(1);
s.proposal=5;
const preview=nextBudget();
advanceSimulation();
assert.equal(s.fundedBudget.ds,preview.ds);
assert.equal(s.cash,round3(5+preview.deposit));
assert.equal(s.bonds.length,1);
assert.equal(s.fundedBudget.coverage,preview.coverage);
s.rating='B';
assert.ok(reason(5));
s.cash=0;s.infrastructureReserve=10;
assert.ok(reason(0));
s=initial(1);
for(let year=1;year<=4;year++)advanceSimulation();
assert.equal(s.elections.length,1);
assert.equal(s.elections[0].won,s.approval>=WIN_APPROVAL);
assert.equal(s.approvalHistory.length,4);
s.year=9;
assert.equal(advanceSimulation(),null);
assert.equal(s.history.length,4);
s=initial(1);
s.need=[0,0,0];
assert.equal(goals(s,0).filter(g=>g.met).length,1);
advanceSimulation();
assert.equal(s.unlocked,true);
`,ctx);
if(require.main===module)console.log('Annual timing, construction, saves, credit, restricted cash, elections and goal checks passed');
module.exports=ctx;
