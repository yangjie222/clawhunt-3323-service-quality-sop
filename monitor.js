const $=id=>document.getElementById(id)
let feed,pos,seen,pending,values,total,dups,historyRows,offline,paused,overflow,timer
function reset(warm=false){
 feed=streams[$('mode').selectedIndex]
 pos=total=dups=0; seen=new Set(); pending=new Map(); values=[]; historyRows=[]
 offline=overflow=false; paused=!warm
 if(warm) for(let i=0;i<30;i++) ingest()
 refresh()
}
function ingest(){
 const event=feed[pos++]
 if(!event){offline=true;return}
 const [id,n,v]=event
 const before=total
 let label='已入账'
 if(seen.has(id)){dups++;label='重复'}
 else if(n>values.length+1 && pending.size>=200){
   overflow=true;label='溢出拒收'
 }else{
  seen.add(id); pending.set(n,v)
  if(n>values.length+1)label='等待'
  while(pending.has(values.length+1)){
   const x=pending.get(values.length+1)
   values.push(x);total+=x;pending.delete(values.length)
  }
  if(total-before>v)label='补齐'
 }
 historyRows.unshift([id,n,v,total-before,total,label])
 historyRows.length=Math.min(5,historyRows.length)
}
function plot(){
 const el=$('chart'),w=el.clientWidth,h=el.clientHeight
 const a=values.slice(-30),base=h-24,top=Math.max(10,Math.ceil(Math.max(...a)/10)*10)
 const x=i=>32+(w-48)*i/29,y=v=>base-v/top*(base-14)
 let svg='<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#54edd0" stop-opacity=".38"/><stop offset="1" stop-color="#54edd0" stop-opacity=".01"/></linearGradient></defs>'
 for(let j=0;j<=2;j++){
  const v=top*j/2
  svg+='<path stroke="#30425b" stroke-dasharray="4 4" d="M32 '+y(v)+'H'+w+'"/><text x="0" y="'+(y(v)+4)+'">'+v+'</text>'
 }
 const pts=a.map((v,i)=>x(i)+','+y(v))
 if(a.length){
  const end=x(a.length-1)
  svg+='<polygon fill="url(#fade)" points="32,'+base+' '+pts.join(' ')+' '+end+','+base+'"/><polyline fill="none" stroke="#54edd0" stroke-width="3" points="'+pts.join(' ')+'"/>'
  a.forEach((v,i)=>{
   let n=values.length-a.length+i+1
   svg+='<circle fill="#54edd0" cx="'+x(i)+'" cy="'+y(v)+'" r="'+(i===a.length-1?5:2)+'"><title>'+n+' 秒 · '+v+' 件</title></circle>'
   if(i%6===0||i===29)svg+='<text text-anchor="middle" x="'+x(i)+'" y="'+(h-4)+'">'+n+'s</text>'
  })
 }else svg+='<text x="40%" y="50%">等待入账</text>'
 el.innerHTML='<g fill="#a5b8cf" font-size="12">'+svg+'</g>'
 $('peak').textContent='窗口峰值 '+Math.max(0,...a)
}
function refresh(){
 clearTimeout(timer)
 const n=values.length,end=pos===feed.length,blocked=end||overflow
 const state=overflow?'缓冲溢出 · 请重置':offline?'已断线':pending.size?(paused?'暂停 · ':'')+'等待 #'+(n+1):end?'回放完成':paused?'已暂停':'模拟在线'
 const fmt=x=>String(x).padStart(2,'0')
 const fields={total:total.toLocaleString('en-US'),cursor:n,buffer:pending.size,dups,next:end&&!pending.size?'—':n+1,rate:offline||!n?'—':values[n-1],clock:fmt(Math.floor(n/60))+':'+fmt(n%60),progress:pos+' / '+feed.length,status:state,detail:overflow?'拒收 1 条':offline?'恢复后续播':pending.size?'缺口 #'+(n+1):'连续入账 '+n,play:end?'已结束':paused?'▶ 恢复':'Ⅱ 暂停',link:offline?'重连':'断线',note:overflow?'已停止接收':offline?'链路冻结':'业务时间 '+n+' s'}
 for(const [id,v] of Object.entries(fields))$(id).textContent=v
 $('status').style.color=offline||pending.size?'#ffcf74':''
 $('lamp').style.stroke=offline||overflow?'#ffbf57':''
 $('bar').max=feed.length;$('bar').value=pos
 $('step').disabled=$('play').disabled=blocked||offline
 $('link').disabled=blocked
 document.querySelector('tbody').innerHTML=historyRows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="6">选择恢复或单步开始</td></tr>'
 plot()
 if(!blocked&&!paused&&!offline)timer=setTimeout(()=>{ingest();refresh()},1000/parseInt($('speed').value))
}
$('mode').onchange=$('reset').onclick=()=>reset()
$('play').onclick=()=>{paused=!paused;refresh()}
$('step').onclick=()=>{paused=true;ingest();refresh()}
$('link').onclick=()=>{offline=!offline;refresh()}
$('speed').onchange=refresh
window.onresize=plot
reset(true)
