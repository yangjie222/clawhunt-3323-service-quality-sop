window.addEventListener('error',event=>{
 const message=document.createElement('p')
 message.setAttribute('role','alert')
 message.textContent='账簿加载失败 · '+event.message
 document.querySelector('main').replaceChildren(message)
})
const $=id=>document.getElementById(id)
const cats=['材料','人工','场地','能耗'],colors=['#c4de84','#fba477','#b5a3fa','#70c7cf'],names=['制版','印刷','装订']
const yuan=v=>(v/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const sum=a=>a.reduce((s,x)=>s+x,0)
const pct=(v,t)=>t?(v/t*100).toFixed(1)+'%':'—'
function allocate(amount,weights){
 if(weights.length!==3||weights.some(v=>v==null||String(v).trim()===''))throw Error('缺失权重，请填写全部部门')
 if(amount===''||!Number.isInteger(+amount)||amount<0||amount>1e8)throw Error('请输入范围内的非负整数金额')
 const w=weights.map(Number)
 if(w.some(x=>!Number.isInteger(x)||x<0||x>100000))throw Error('权重须为 0 至 100000 的整数，不可为负')
 const den=sum(w)
 if(!den)throw Error('权重不能全零')
 const parts=w.map((x,i)=>({i,base:Math.floor(amount*x/den),rem:amount*x%den,extra:0}))
 const left=amount-sum(parts.map(p=>p.base))
 parts.slice().sort((a,b)=>b.rem-a.rem||a.i-b.i).slice(0,left).forEach(p=>p.extra=1)
 return parts.map(p=>({...p,value:p.base+p.extra,den}))
}
const rows=source.trim().split(/\r?\n/).slice(1).map(line=>{
 const [m,id,c,item,v,...w]=line.split(',')
 return {m,id,c,item,v:+v,w,a:allocate(v,w).map(p=>p.value)}
})
let month='04',cat='',dept=-1
function render(){
 const all=rows.filter(r=>r.m===month),total=sum(all.map(r=>r.v))
 const amounts=cats.map(c=>sum(all.filter(r=>r.c===c).map(r=>r.v)))
 const amountsByDept=names.map((_,i)=>sum(all.map(r=>r.a[i])))
 $('balance').textContent=sum(amountsByDept)===total?'✓ 已平衡':'差额异常'
 $('sum').textContent=yuan(total)
 $('apr').setAttribute('aria-pressed',month==='04')
 $('may').setAttribute('aria-pressed',month==='05')
 let offset=0
 $('pie').innerHTML=total?amounts.map((v,i)=>{
  const length=v/total*100
  const html='<circle cx="120" cy="120" r="98" transform="rotate(-90 120 120)" pathLength="100" fill="none" stroke="'+colors[i]+'" stroke-width="32" stroke-dasharray="'+length+' 100" stroke-dashoffset="'+(-offset)+'" data-i="'+i+'" opacity="'+(!cat||cats[i]===cat?1:.32)+'" style="cursor:pointer"><title>'+cats[i]+' '+yuan(v)+'</title></circle>'
  offset+=length;return html
 }).join(''):''
 $('legend').innerHTML=cats.map((c,i)=>'<button aria-pressed="'+(cat===c)+'"><i style="background:'+colors[i]+'"></i>'+c+'<b>'+yuan(amounts[i])+'</b><span>'+pct(amounts[i],total)+'</span></button>').join('')
 function category(i){cat=cats[i]===cat?'':cats[i];render();$('legend').children[i].focus({preventScroll:true})}
 Array.from($('legend').children).forEach((b,i)=>b.onclick=()=>category(i))
 $('pie').onclick=e=>{if(e.target.hasAttribute('data-i'))category(+e.target.dataset.i)}
 $('bars').innerHTML=names.map((name,i)=>{
 const value=amountsByDept[i]
 return '<button aria-pressed="'+(dept===i)+'"><b>'+'ABC'[i]+'　'+name+'</b><small>'+pct(value,total)+'</small><b>'+yuan(value)+'</b><div class="bar">'+cats.map((c,j)=>{
 const v=sum(all.filter(r=>r.c===c).map(r=>r.a[i]))
 if(!v)return ''
 return '<span title="'+c+' '+yuan(v)+'" style="background:'+colors[j]+';width:'+(value?v/value*100:0)+'%"></span>'
 }).join('')+'</div></button>'
 }).join('')
 Array.from($('bars').children).forEach((b,i)=>b.onclick=()=>{dept=dept===i?-1:i;render();$('bars').children[i].focus({preventScroll:true})})
 const list=all.filter(r=>(!cat||cat===r.c)&&(dept<0||r.a[dept]))
 $('filter').textContent=(cat||'全部类别')+' / '+(names[dept]||'全部门')
 $('sub').textContent=list.length+' 笔　'+(dept<0?'来源':'分摊')+'小计　¥'+yuan(sum(list.map(r=>dept<0?r.v:r.a[dept])))
 document.querySelector('tbody').innerHTML=list.map(r=>'<tr><td><small>#'+r.id+'</small>　'+r.item+'</td><td><i style="background:'+colors[cats.indexOf(r.c)]+'"></i>'+r.c+'</td><td data-name="来源金额">'+yuan(r.v)+'</td>'+r.a.map((v,i)=>'<td data-name="'+names[i]+'" class="'+(dept===i?'active':'')+'">'+yuan(v)+'</td>').join('')+'<td><button aria-label="试算单据 '+r.id+'">'+r.w.join(' : ')+'　↗</button></td></tr>').join('')
 document.querySelectorAll('td button').forEach((b,i)=>b.onclick=()=>openCalc(list[i]))
}
function reset(m){month=m;cat='';dept=-1;render()}
$('apr').onclick=()=>reset('04')
$('may').onclick=()=>reset('05')
$('clear').onclick=()=>reset(month)
const dialog=document.querySelector('dialog')
function calculate(){
 try{
 const amount=$('amount').value
 const a=allocate(amount,Array.from('ABC',k=>$(k).value))
 $('result').innerHTML='<strong>基础份额 + 补分 → 结果（分）</strong>'+a.reverse().map(p=>'<div><span>'+'ABC'[p.i]+'　'+p.base+' + '+p.extra+'</span><small>余 '+p.rem+'/'+p.den+'</small><b>'+p.value+'</b></div>').join('')+'合计 '+sum(a.map(p=>p.value))+' 分'+(+amount?'':' · 零额无占比')
 }catch(e){$('result').textContent=e.message}
}
function openCalc(r={v:10001,w:[1,1,1]}){
 $('caption').textContent=r.id?'单据 #'+r.id+' · 试算':'分摊试算'
 $('amount').value=r.v
 Array.from('ABC').forEach((k,i)=>$(k).value=r.w[i])
 calculate()
 if(!dialog.open)dialog.showModal()
}
dialog.oninput=calculate
$('close').onclick=()=>dialog.close()
$('rules').onclick=$('example').onclick=()=>openCalc()
$('zero').onclick=()=>openCalc({v:0,w:[1,1,1]})
render()


