const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const {docs,groups}=source
let cat=-1,raw='',last
const clean=s=>s.toLowerCase().replace(/\s+/g,'')
function near(a,b){
 if(Math.abs(a.length-b.length)>1)return false
 let i=0,j=0,n=0
 while(i<a.length||j<b.length){
  if(a[i]===b[j]){i++;j++;continue}
  if(++n>1)return false
  if(a.length>=b.length)i++
  if(b.length>=a.length)j++
 }
 return n===1
}
function contact(){$('textarea').value=$('output').textContent='';$('dialog').showModal()}
$('.contact').onclick=contact
$('#close').onclick=()=>$('dialog').close()
$('#support').onsubmit=e=>{e.preventDefault();$('output').textContent=$('textarea').value.trim()?'演示完成，未发送任何内容':'请描述问题'}
;['全部文章',...groups].forEach((g,i)=>{
 let b=document.createElement('button')
 b.innerHTML=g+' <span>'+(i?docs.filter(d=>d[0]===i-1).length:docs.length)+'</span>'
 b.onclick=()=>{cat=i-1;render()};$('nav').append(b)
})
function render(){
 raw=$('input').value
 let q=clean(raw),pool=docs.filter(d=>cat<0||d[0]===cat)
 let found=pool.filter(([,t,k,s,a,b])=>[t,a,b].some(x=>clean(x).includes(q))||[k,...s.split(' ')].includes(q))
 all('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',cat===i-1))
 $('.line h2').textContent=(q?'“'+raw+'”':groups[cat]||'全部文章')+' · '+found.length+' 篇'
 $('#list').replaceChildren()
 for(let d of found){
 let b=document.createElement('button');b.className='doc';b.innerHTML=d[1]+'<small>'+groups[d[0]]+'　→</small>'
 b.onclick=()=>{last=b;$('#home').hidden=true;$('article').hidden=false;$('article h1').textContent=d[1];$('#step+p').textContent=d[4];$('#fix+p').textContent=d[5];$('footer div').textContent='';scrollTo(0,0);$('article h1').focus()}
 $('#list').append(b)
 }
 if(!found.length){
 $('#list').innerHTML='<div id="empty"><p>未找到文章，请换个关键词或清除条件。</p><button class="contact">联系人工 ↗</button></div>'
 $('#empty button').onclick=contact
 let match=/^[a-z]{2,12}$/.test(q)&&pool.find(d=>near(q,d[2]))
 if(match){
 let b=document.createElement('button');b.id='suggest';b.textContent='是否搜索 '+match[2]+'？'
 b.onclick=()=>{$('input').value=match[2];render();$('.doc').focus()}
 $('#empty').prepend(b)
 }
 }
}
$('#search').onsubmit=e=>{e.preventDefault();render();($('#suggest')||$('.doc')||$('#empty button')).focus()}
$('#clear').onclick=()=>{cat=-1;$('input').value='';render();$('input').focus()}
$('input').onsearch=()=>{if(!$('input').value)render()}
$('#back').onclick=()=>{$('article').hidden=true;$('#home').hidden=false;last.focus();last.scrollIntoView({block:'center'})}
all('footer button').forEach((b,i)=>b.onclick=()=>{$('footer div').textContent=i?'已记录本页反馈，可从顶部联系人工。':'谢谢你的反馈，已在本页记录。'})
render()