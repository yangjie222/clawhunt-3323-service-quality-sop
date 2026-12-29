const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const {models,faq}=source
let model='基础版',size='小号'
const current=()=>models.find(r=>r[0]===model&&r[1]===size)
$('tbody').innerHTML=models.map(([m,s,c,w,d,p])=>'<tr><td>'+m+' '+s+'</td><td>'+c+' cm</td><td>'+w+' W</td><td>'+d+'</td><td>¥'+p+'</td></tr>').join('')
faq.forEach(([q,a])=>$('#faq').insertAdjacentHTML('beforeend','<details><summary>'+q+'</summary><p>'+a+'</p></details>'))
function render(){
 let adjusted=!current()
 if(adjusted)size='小号'
 let [m,s,c,w,d,p]=current(),pro=m==='专业版'
 all('#models button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===m))
 all('#sizes button').forEach(b=>{b.disabled=!models.some(r=>r[0]===m&&r[1]===b.textContent.slice(0,2));b.setAttribute('aria-pressed',b.textContent.startsWith(s))})
 $('#note').textContent=pro?'两种灯头均适配专业版。':(adjusted?'已自动调整为小号。':'')+'基础版供电仅支持小号。'
 $('#lamp').setAttribute('transform','translate(310 150) scale('+(c===48?1.44:1)+',1) translate(-310 -150)')
 $('#dial').style.display=$('#strip').style.display=pro?'':'none'
 $('#tag').textContent='L01　'+m+'　/　'+c+' CM'
 $('svg').setAttribute('aria-label',$('#tag').textContent+' 桌面灯')
 $('#price').textContent='¥'+p+'　·　'+w+' W　'+d+'调光'
 $('#summary').textContent='L01　'+m+' '+s+'　¥'+p
 all('tbody tr').forEach((r,i)=>r.classList.toggle('active',models[i]===current()))
}
all('#models button').forEach(b=>b.onclick=()=>{model=b.textContent;render()})
all('#sizes button').forEach(b=>b.onclick=()=>{size=b.textContent.slice(0,2);render()})
$('#book').onclick=()=>{
 if(!current())return
 $('#order').textContent=$('#summary').textContent
 $('output').textContent='';$('select').value='';$('#send').disabled=false
 $('dialog').showModal()
}
$('#close').onclick=()=>$('dialog').close()
$('form').onsubmit=e=>{
 e.preventDefault()
 if(!current()||!$('select').value)return
 $('output').textContent='本地预约成功 · '+$('select').value+' · 未发送'
 $('#send').disabled=true
}
$('select').onchange=()=>{$('output').textContent='';$('#send').disabled=false}
render()