const {chromium}=require('playwright')
const fs=require('node:fs')
const target=require('node:path').resolve(__dirname,'../data/nearest.js')
const zone='Asia/Yekaterinburg'
async function read(browser,slug){
 const page=await browser.newPage()
 try{
  await page.goto('https://slotter.app/'+slug,{waitUntil:'commit',timeout:45000})
  await page.waitForFunction(() => {
   const [, schedule] = document.body?.innerText.split('Ближайшее свободное время') ?? []
   return /\d{2}\.\d{2}\s+\d{2}:\d{2}/.test(schedule?.split('Услуги')[0] ?? '')
  }, null, {timeout:50000})
  const block=(await page.locator('body').innerText()).split('Ближайшее свободное время')[1].split('Услуги')[0]
  const at=Date.now(),today=new Date(at).toLocaleDateString('sv-SE',{timeZone:zone})
  const days=[]
  for(const [,d,m,time] of block.matchAll(/(\d{2})\.(\d{2})\s+(\d\d:\d\d(?:\s*[–—-]\s*\d\d:\d\d)?)/g)){
   let year=+today.slice(0,4)
   if(m<today.slice(5,7))year++
   const date=year+'-'+m+'-'+d
   if(date>=today)days.push({date,time:time.replace(/\s*[–—-]\s*/,' – ')})
  }
  if(!days.length)throw Error('Нет распознанных дат')
  console.log(slug,days)
  return {at,days:days.slice(0,3)}
 }finally{await page.close()}
}
async function run(){
 const browser=await chromium.launch({})
 try{
  const context=await browser.newContext({locale:'ru-RU',timezoneId:zone})
  await Promise.all(['masteronyx','solomennyi'].map(async slug=>{
   try{
    const result=await read(context,slug).catch(()=>read(context,slug))
    const data=JSON.parse(fs.readFileSync(target,'utf8').split('=')[1])
    data[slug]=result
    const tmp=target+'.'+process.pid
    fs.writeFileSync(tmp,'window.nearest='+JSON.stringify(data))
    fs.renameSync(tmp,target)
   }catch(e){console.error(slug,e.message);process.exitCode=1}
  }))
 }finally{await browser.close()}
}
run()
