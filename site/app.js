const demo=location.protocol==='file:' && location.hash==='#demo'
const permUpdate=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
const permDate=ms=>new Date(ms).toLocaleDateString('sv-SE',{timeZone:'Asia/Yekaterinburg'})
function render(){
 const now=Date.now(),today=permDate(now),tomorrow=permDate(now+86400000)
 for(const card of document.querySelectorAll('section')){
  const row=card.querySelector('p')
  const snapshot=window.nearest?.[card.id]
  const heading=card.querySelector('article').firstChild
  let days=snapshot?.days??[]
  heading.textContent='Ближайшие даты'
  if(demo){
   heading.textContent='Пример расписания'
   days=['15:00 – 17:00','11:00 – 17:00','11:00 – 20:00'].map((time,i)=>({time,date:permDate(now+i*86400000)}))
  }
  row.replaceChildren()
  for(const {date,time} of days){
   if(!demo && Date.parse(date+'T'+time.slice(-5)+':00+05:00')<=now)continue
   const item=document.createElement('time'),range=document.createElement('small')
   item.dateTime=date
   item.textContent=date===today?'сегодня':date===tomorrow?'завтра':date.slice(8)+'/'+date.slice(5,7)
   range.textContent=time
   item.append(range)
   row.append(item)
  }
  if(!row.children.length){
   row.textContent='Расписание в Slotter'
  }else if(!demo && snapshot.at<=now-1800000){
   heading.textContent='Данные на '+permUpdate.format(snapshot.at)
  }
 }
}
async function refresh(){
 render()
 if(demo||document.hidden)return
 try{
  const response=await fetch('/nearest.json',{cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!response.ok)return
  const incoming=await response.json()
  window.nearest??={}
  for(const card of document.querySelectorAll('section')){
   const snapshot=incoming?.[card.id]
   if(Array.isArray(snapshot?.days) && Number.isFinite(snapshot.at)
      && snapshot.at>=(window.nearest[card.id]?.at??0)){
    window.nearest[card.id]=snapshot
   }
  }
 }catch{return}
 render()
}
refresh()
setInterval(refresh,300000)
document.addEventListener('visibilitychange',refresh)
