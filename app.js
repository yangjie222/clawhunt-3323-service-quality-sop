const $=id=>document.getElementById(id);
const money=n=>'¥'+(n/100).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const channels=['官网','门店','小程序'],colors=['#5949df','#10a596','#f69a54'];
const dialog=document.querySelector('dialog');
let all=[],rows=[],view=[],page=1,tab=0,groups=[];
const params=new URLSearchParams(location.search);
for(const id of ['month','channel','metric']){
  if(params.has(id)) $(id).value=params.get(id);
  if($(id).selectedIndex<0) $(id).selectedIndex=0;
  $(id).onchange=()=>id==='metric'?plot():render();
}
function sync(){
  const q=new URLSearchParams();
  for(const id of ['month','channel','metric']) if($(id).selectedIndex) q.set(id,$(id).value);
  if(tab) q.set('tab',tab);
  if(page>1) q.set('page',page);
  if(location.protocol!=='file:') history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash);
}
function render(reset=true){
  if(reset){page=1;tab=0}
  const m=$('month').value,c=$('channel').value;
  rows=all.filter(x=>(!m||x.date.slice(5,7)===m)&&(!c||x.channel===c));
  const start=Date.UTC(2027,Number(m||1)-1,1);
  const days=m?new Date(Date.UTC(2027,+m,0)).getUTCDate():90;
  const step=m?3:7;
  const date=i=>new Date(start+i*86400000).toISOString().slice(0,10);
  groups=[];
  for(let i=0;i<days;i+=step){
    const end=date(Math.min(days-1,i+step-1));
    const events=rows.filter(x=>x.date>=date(i)&&x.date<=end);
    groups.push({label:date(i).slice(5).replace('-','/'),end:end.slice(5).replace('-','/'),values:totals(events),n:events.length});
  }
  const sums=totals(rows),n=rows.filter(r=>r.kind==='退款').length;
  const notes=[(rows.length-n)+' 笔订单',n+' 笔退款 · '+rows.filter(r=>r.cross).length+' 笔跨期','销售额 − 退款额'];
  $('cards').innerHTML=['销售额','退款额','净销售额'].map((label,i)=>{
    const v=groups.map(g=>g.values[i]),max=Math.max(1,...v),min=Math.min(0,...v);
    const line=v.map((a,j)=>j*100/(v.length-1)+','+(39-36*(a-min)/(max-min))).join(' ');
    const color=['#5145dd','#e87c40','white'][i];
    return '<div class="kpi"><span><i class="dot" style="--c:'+color+'"></i>'+label+'</span><b>'+(rows.length?money(sums[i]):'—')+'</b><small>'+notes[i]+'</small>'+
    (rows.length?'<svg aria-hidden="true" viewBox="0 0 100 45"><polygon points="0,45 '+line+' 100,45" fill="'+color+'" opacity=".1"/><polyline points="'+line+'" stroke="'+color+'" stroke-width="2" stroke-linejoin="round" fill="none"/></svg>':'')+'</div>';
  }).join('');
  const values=channels.map(ch=>totals(rows.filter(x=>x.channel===ch))[0]);
  let offset=0;
  const arcs=values.map((v,i)=>{
    const percent=sums[0]?v*100/sums[0]:0;
    const s='<circle cx="80" cy="80" r="68" fill="none" stroke="'+colors[i]+'" stroke-width="17" pathLength="100" stroke-dasharray="'+percent+' 100" stroke-dashoffset="'+(-offset)+'"/>';
    offset+=percent;return s;
  }).join('');
  $('share').innerHTML=sums[0]?'<div class="ring"><svg viewBox="0 0 160 160" aria-hidden="true">'+arcs+'</svg><small>销售额</small><b>'+money(sums[0])+'</b></div>'+
    channels.map((ch,i)=>'<button data-ch="'+ch+'" aria-label="筛选'+ch+'，销售额'+money(values[i])+'，占比'+(values[i]*100/sums[0]).toFixed(1)+'%"><span><i class="dot" style="--c:'+colors[i]+'"></i>'+ch+'</span><b>'+money(values[i])+'</b><span>'+(values[i]*100/sums[0]).toFixed(1)+'%</span></button>').join(''):'<p class="empty">当前范围没有销售记录</p>';
  plot();details();
}
$('share').onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  $('channel').value=el.dataset.ch;render();$('channel').focus();
};
function plot(){
  sync();
  const box=$('plot');
  if(!rows.length){box.innerHTML='<p class="empty">本期没有交易，调整月份或渠道后再试。</p>';return}
  const w=Math.max(235,box.clientWidth),h=w<450?190:220,left=49;
  const k=[2,0,1][$('metric').selectedIndex],v=groups.map(g=>g.values[k]/100);
  const lo=Math.floor(Math.min(0,...v)/100)*100,hi=Math.ceil(Math.max(1,...v)/100)*100;
  const x=i=>left+(w-left-20)*i/(v.length-1),y=a=>12+(hi-a)/(hi-lo)*(h-44);
  const points=v.map((a,i)=>x(i)+','+y(a)).join(' ');
  let svg='<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'"><defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#7565fb" stop-opacity=".25"/><stop offset="1" stop-color="#7565fb" stop-opacity=".01"/></linearGradient></defs>';
  for(let i=0;i<=4;i++){
    const a=lo+(hi-lo)*i/4;
    svg+='<path d="M'+left+' '+y(a)+'H'+(w-16)+'" stroke="#dfe3ef" stroke-dasharray="4 4"/><text x="40" y="'+(y(a)+4)+'" text-anchor="end">'+a+'</text>';
  }
  svg+='<polygon fill="url(#wash)" points="'+x(0)+','+y(0)+' '+points+' '+x(v.length-1)+','+y(0)+'"/><polyline fill="none" stroke="#5746dd" stroke-linejoin="round" stroke-width="3" points="'+points+'"/>';
  v.forEach((a,i)=>{
    if(i%Math.ceil(v.length/(w<450?4:7))===0)svg+='<text text-anchor="middle" x="'+x(i)+'" y="'+(h-7)+'">'+groups[i].label+'</text>';
    svg+='<circle cx="'+x(i)+'" cy="'+y(a)+'" r="4" fill="white" stroke="#5847df" stroke-width="2"/>';
  });
  box.innerHTML=svg+'<circle id="marker" r="6" fill="#5042d6" stroke="white" stroke-width="2"/></svg><div class="row"><span id="point"></span><input aria-label="查看各区间金额" type="range" min="0" max="'+(v.length-1)+'"></div><small>单位为元 · 每 '+($('month').value?3:7)+' 天汇总，末段截至期末</small>';
  const range=box.querySelector('input');
  function show(i){
    const g=groups[i];range.value=i;
    $('point').textContent=g.label+' – '+g.end+'　'+money(g.values[k])+' · '+g.n+' 笔';
    range.setAttribute('aria-valuetext',$('point').textContent);
    $('marker').setAttribute('cx',x(i));$('marker').setAttribute('cy',y(v[i]));
  }
  range.oninput=()=>show(+range.value);
  const chart=box.querySelector('svg');
  chart.onpointermove=chart.onclick=e=>show(Math.max(0,Math.min(v.length-1,Math.round((e.clientX-chart.getBoundingClientRect().left-left)/(x(1)-left)))));
  show(v.length-1);
}
function details(){
  view=rows.filter(x=>[true,x.kind==='销售',x.kind==='退款',x.cross][tab]);
  const pages=Math.max(1,Math.ceil(view.length/6));page=Math.min(pages,page);
  Array.from($('tabs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
  $('count').textContent=view.length+' 笔';
  $('list').innerHTML=view.length?'<table aria-label="销售及退款流水"><thead><tr>'+['发生日期','流水编号','渠道','类型','金额（元）','关联订单'].map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+
  view.slice((page-1)*6,page*6).map(r=>{
    const neg=r.kind==='退款'?'neg':'';
    return '<tr><td>'+r.date+'</td><td>'+r.id+'</td><td>'+r.channel+'</td><td><span class="tag '+neg+'">'+(r.cross?'跨期退款':r.kind)+'</span></td><td class="'+neg+'"><b>'+(neg?'−':'')+money(r.amount)+'</b></td><td><button class="link" data-id="'+r.id+'">'+r.source.id+' ↗</button></td></tr>';
  }).join('')+'</tbody></table>':'<p class="empty">没有符合条件的明细</p>';
  $('csv').disabled=!view.length;
  $('summary').textContent='所选明细合计　'+money(totals(view)[2]);
  $('page').textContent=page+' / '+pages;
  $('prev').disabled=page<=1;$('next').disabled=page>=pages;sync();
}
Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>{tab=i;page=1;details()});
$('prev').onclick=()=>{page--;details()};
$('next').onclick=()=>{page++;details()};
$('reset').onclick=()=>{for(const id of ['month','channel','metric'])$(id).selectedIndex=0;render()};
function openInfo(title,html){
  $('info').innerHTML='<h2 id="heading">'+title+'</h2>'+html;dialog.showModal();
}
$('help').onclick=()=>openInfo('统计口径','<p>销售按付款日入账，退款按实际退款日扣减，渠道随原单。跨月退款保留原单日期，不回改上月销售。</p><article>净销售额 = 销售额 − 退款额</article><p>渠道占比按销售额计算。曲线按自然日分段，无交易的区间合计为零。明细标签只筛选下方流水，导出包含该标签下的全部页。</p><small>合成数据 · 北京时间 · 金额按整数分汇总</small>');
$('list').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const current=all.find(x=>x.id===b.dataset.id),o=current.source;
  const history=all.filter(x=>x.source===o).reverse();
  openInfo('订单追溯','<p>'+o.id+'　'+o.channel+' · 全季度记录</p>'+history.map(x=>'<article>'+(current===x?'当前 · ':'')+x.date+'　'+(x.cross?'跨期退款':x.kind)+'<br>'+x.id+'　'+money(x.amount)+'</article>').join('')+'<p>原单扣除全部退款后　<b>'+money(totals(history)[2])+'</b></p><small>此处包含筛选期外的关联事件，关闭后保留当前筛选。</small>');
};
$('csv').onclick=()=>{
  const lines=['日期,流水,渠道,类型,金额分,原单,原单日期',...view.map(x=>[x.date,x.id,x.channel,x.cross?'跨期退款':x.kind,x.kind==='销售'?x.amount:-x.amount,x.source.id,x.source.date].join(','))];
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='sales-2027-'+($('month').value||'Q1')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
try{
  all=ledger(salesData);totals(all);
  tab=[0,1,2,3].includes(+params.get('tab'))?+params.get('tab'):0;
  page=Math.max(1,parseInt(params.get('page'),10)||1);
  render(false);
  window.addEventListener('resize',()=>{if(!$('plot').contains(document.activeElement))plot()});
}catch(e){
  $('error').hidden=false;$('error').textContent='数据校验失败，请检查输入表。'+e.message;
  document.querySelectorAll('main button,main select').forEach(x=>x.disabled=true);
}
