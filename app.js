const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const {profile,ledger,perks,clock,example}=source,sum=a=>a.reduce((s,n)=>s+n,0)
$('strong').textContent=sum(ledger.map(x=>x[2]))
$('#example').textContent=example.join(' + ').replaceAll('+ -','− ')+' = '+sum(example)
$('select').innerHTML=clock.map(t=>'<option>'+t+'</option>').join('')
function update(){
 let t=Date.parse($('select').value)
 $('[role=status]').textContent=''
 $('#tickets').innerHTML=perks.map(([name,a,b])=>{
 let state=t<Date.parse(a)?'未生效':t>=Date.parse(b)?'已到期':''
 return '<div class="ticket"><div><b>'+name+'</b><small>'+a+' 至 '+b+'</small></div><button aria-label="'+name+' '+(state||'演示使用')+'" '+(state?'disabled':'')+'>'+(state||'演示使用')+'</button></div>'
 }).join('')
 all('.ticket button').forEach((btn,i)=>btn.onclick=()=>{$('[role=status]').textContent=perks[i][0]+' · 演示完成，未实际核销'})
}
$('select').onchange=update;update()
all('#filters button').forEach((btn,i)=>btn.onclick=()=>{
 all('#filters button').forEach(x=>x.setAttribute('aria-pressed',x===btn))
 $('#rows').innerHTML=ledger.filter(x=>!i||(i===1?x[2]>0:x[2]<0)).map(([d,n,v])=>'<div class="row"><small>'+d+'</small><span>'+n+'</span><b class="'+(v>0?'plus">+':'minus">')+v+'</b></div>').join('')
})
$('#filters button').click()
function show([n,m]){
 $('#nick').value=$('h1').textContent=n;$('#mail').value=m
 $('#err').textContent=$('#warn').textContent=''
}
const key='songjian-demo-v1'
show(profile)
try{let v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v)&&v.length===2)show(v)}catch{}
function save(a,msg){
 show(a)
 try{localStorage.setItem(key,JSON.stringify(a))}catch{msg='存储不可用，刷新将丢失修改'}
 $('output').textContent=msg
}
$('#reset').onclick=()=>save(profile,'已恢复初始资料')
$('form').onsubmit=e=>{
 e.preventDefault()
 let n=$('#nick').value.trim(),m=$('#mail').value.trim()
 $('output').textContent=''
 $('#err').textContent=n?'':'请填写昵称'
 $('#warn').textContent=/^[a-z0-9_-]+@example\.invalid$/i.test(m)?'':'请用字母、数字、_ 或 - 加 @example.invalid'
 if(!n||$('#warn').textContent)return $(n?'#mail':'#nick').focus()
 save([n,m],'资料已保存到本机')
}