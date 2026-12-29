const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const {id,capacity,date,time,venue}=source,key='wave-v1-'+id
let queue=[]
try{let a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))queue=[...new Set(a.filter(x=>typeof x==='string'&&/^[A-Z0-9]{1,8}$/.test(x)))]}catch{}
$('#meta').textContent=date+'　'+time+'　'+venue
function render(message){
 let left=Math.max(0,capacity-queue.length)
 $('#seats').textContent='剩余 '+left+' / '+capacity+' 席'
 $('#bars').innerHTML=Array.from({length:capacity},(_,i)=>'<i class="'+(i<queue.length?'taken':'')+'"></i>').join('')
 $('#join').textContent=left?'确认报名 →':'名额已满 · 加入候补 →'
 for(let [sel,count,a] of [['#yes','#n',queue.slice(0,capacity)],['#wait','#m',queue.slice(capacity)]]){
  $(count).textContent=a.length
  $(sel).textContent=a.length?'':'暂无记录'
  a.forEach((x,i)=>{
   let row=document.createElement('div'),btn=document.createElement('button')
   row.className='row';row.textContent=(i+1)+'　'+x;btn.textContent='取消 '+x;btn.onclick=()=>cancelCode(x)
   row.append(btn);$(sel).append(row)
  })
 }
 try{localStorage.setItem(key,JSON.stringify(queue))}catch{message+=' · 存储不可用，仅本页有效'}
 $('#msg').textContent=message
}
function cancelCode(x){
 let pos=queue.indexOf(x),next=queue[capacity]
 if(pos<0)return render(x+' 已取消，名单未变')
 queue.splice(pos,1)
 $('#again').hidden=false;$('#again').textContent='再次取消 '+x;$('#again').onclick=()=>cancelCode(x)
 render(x+' 已取消'+(pos<capacity&&next?'，'+next+' 已递补确认':''))
 $('#again').focus()
}
$('form').onsubmit=e=>{
 e.preventDefault()
 let x=$('#code').value.trim().toUpperCase(),bad=!/^[A-Z0-9]{1,8}$/.test(x)
 $('#err').textContent=bad?'请输入 1–8 位英文字母或数字':''
 $('#tip').textContent=$('#ok').checked?'':'请确认候补告知'
 $('#msg').textContent=''
 if(bad||!$('#ok').checked)return $(bad?'#code':'#ok').focus()
 let i=queue.indexOf(x),dup=i>=0
 if(!dup)i=queue.push(x)-1
 $('#again').hidden=true
 render(x+(dup?' 重复报名，状态不变 · ':' · ')+(i<capacity?'已确认席位':'候补第 '+(i-capacity+1)+' 位'))
}
$('#reset').onclick=()=>{queue=[];$('form').reset();$('#again').hidden=true;$('#err').textContent=$('#tip').textContent='';render('已重置')}
render('仅用虚构代号，不发送通知。')