const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
$('#sea p').textContent=source.intro
const years=source.years.slice().sort((a,b)=>a[0]-b[0])
function choose(index,focus=true){
 index=Math.max(0,Math.min(years.length-1,index))
 all('#years button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===index);b.tabIndex=i===index?0:-1})
 let [y,h,p]=years[index]
 $('strong').textContent=y;$('.story h3').textContent=h;$('.story p').textContent=p
 if(focus)all('#years button')[index].focus()
}
years.forEach(([y],i)=>{
 let b=document.createElement('button');b.textContent=y;b.onclick=()=>choose(i)
 b.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();choose(i+(e.key==='ArrowRight'?1:-1))}}
 $('#years').append(b)
})
choose(0,false)
source.craft.forEach(([name,text],i)=>{
 let rings=Array.from({length:9},(_,k)=>'<ellipse cx="'+(62+k%3)+'" cy="53" rx="'+(5+k*6)+'" ry="'+(4+k*(5-i))+'" transform="rotate('+(i*27+k)+' 62 53)"/>').join('')
 $('.cards').insertAdjacentHTML('beforeend','<div><svg aria-hidden="true" viewBox="0 0 124 110" fill="none" stroke="currentColor">'+rings+'</svg><h3>0'+(i+1)+'　'+name+'</h3><p>'+text+'</p></div>')
 $('select').add(new Option(name,name))
})
$('#visit').onclick=()=>{$('dialog').returnValue='';$('dialog').showModal()}
$('dialog').onclose=()=>{if($('dialog').returnValue==='ok')$('#receipt').textContent='已选「'+$('select').value+'」，本地演示，未预约。'}
function mark(){
 let index=all('section').filter(s=>s.getBoundingClientRect().top<=innerHeight*.37).length-1
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)index=2
 all('nav a').forEach((a,i)=>i===index?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',mark);addEventListener('resize',mark);mark()