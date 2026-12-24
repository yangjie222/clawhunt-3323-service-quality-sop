// Independent aggregation by event date; no UI or dependencies.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const {orders,refunds}=JSON.parse(read('input/data.js').trim().slice('const salesData = '.length,-1));
const {ledger,totals}=vm.runInNewContext(read('ledger.js')+';({ledger,totals})');
const events=ledger({orders,refunds});
assert.equal(orders.length,24);assert.equal(refunds.length,8);
assert.equal(events.filter(x=>x.cross).length,3);
for(const m of ['','01','02','03'])for(const ch of ['','门店','官网','小程序']){
  const selected=orders.filter(x=>!ch||x.channel===ch);
  const match=x=>!m||x.date.substring(5,7)===m;
  const sum=a=>a.reduce((s,x)=>s+x.amount,0);
  const a=sum(selected.filter(match));
  const b=sum(refunds.filter(r=>match(r)&&selected.some(o=>o.id===r.order)));
  const actual=Array.from(totals(events.filter(x=>match(x)&&(!ch||ch===x.channel))));
  assert.deepEqual(actual,[a,b,a-b]);
  if(!ch&&m==='02')assert.deepEqual(actual,[100000,20000,80000]);
  if(!ch&&!m)assert.deepEqual(actual,[716100,89600,626500]);
  console.log(m||'Q1',ch||'全部',...actual);
}
for(const [change,error] of [[{id:'RF-802'},/重复/],[{order:'SO-2999'},/缺失/],[{date:'2027-01-01'},/早于/],[{amount:18601},/超过/],[{amount:0.1},/整数/],[{date:'2027-02-29'},/无效/]]){
  assert.throws(()=>ledger({orders,refunds:[{...refunds[0],...change},...refunds.slice(1)]}),error);
}
assert.throws(()=>ledger({orders,refunds:[...refunds,{...refunds[0],id:'RF-999',amount:13401}]}),/超过/);
console.log('PASS 16 filter combinations, 7 invalid inputs');
