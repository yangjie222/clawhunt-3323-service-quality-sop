function ledger({orders,refunds}) {
  const index = new Map(), ids = new Set(), used = new Map();
  function check(x,pattern) {
    if(!pattern.test(x.id)) throw Error('编号格式错误');
    if(ids.has(x.id)) throw Error('重复编号 '+x.id);
    ids.add(x.id);
    if(!/^2027-0[123]-[0-9]{2}$/.test(x.date) || isNaN(Date.parse(x.date)) || new Date(x.date).toISOString().slice(0,10)!==x.date) throw Error('日期无效 '+x.id);
    if(!Number.isSafeInteger(x.amount)||x.amount<=0) throw Error('金额应为正整数分 '+x.id);
  }
  const result=orders.map(x=>{
    check(x,/^SO-\d{4}$/);
    if(!['官网','门店','小程序'].includes(x.channel)) throw Error('未知渠道');
    index.set(x.id,x);
    return {...x,source:x,kind:'销售'};
  });
  for(const r of refunds){
    check(r,/^RF-\d{3}$/);
    const source=index.get(r.order);
    if(!source||source.date>r.date) throw Error('原单缺失或退款早于付款 '+r.id);
    const sum=(used.get(r.order)||0)+r.amount;
    if(sum>source.amount) throw Error('累计退款超过原单 '+r.id);
    used.set(r.order,sum);
    result.push({...r,source,channel:source.channel,kind:'退款',cross:r.date.slice(0,7)!==source.date.slice(0,7)});
  }
  return result.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
function totals(rows){
  let gross=0,refund=0;
  for(const r of rows) if(r.kind==='销售') gross+=r.amount; else refund+=r.amount;
  if(!Number.isSafeInteger(gross)||!Number.isSafeInteger(refund)) throw Error('汇总金额超限');
  return [gross,refund,gross-refund];
}
