const $ = id => document.getElementById(id)
const icons = {
 house:'M3 10l9-8 9 8v11h-6v-7H9v7H3Z',
 right:'M9 5l7 7-7 7', left:'M15 5l-7 7 7 7',
 star:'M12 2l3 6.6 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z',
 bookmark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 gear:'M10 2h4l.6 2.5 2 .9 2.4-1.1 2.1 3.3-1.6 2 .4 2.4 2.1 1.5-1.2 3.7-2.7-.1-1.5 1.5-.2 2.7-4.4.7-1.3-2.3-2.3-.6-2.2 1.3-2.8-3 1-2.4-.8-2.2L1.5 12l.7-4 2.5-.4L6 5.9l-.1-2 3-1.2Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 grid:Array.from({length:9},(_,i)=>'M'+(4+i%3*7)+' '+(4+Math.floor(i/3)*7)+'h2v2h-2Z').join(''),
 cross:'M10 2h4v6h6v4h-6v10h-4V12H4V8h6Z',
 cup:'M5 3h14q0 11-7 11T5 3M6 8h12M12 14v5l5 2H7l5-2',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 people:'M15 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 21v-3a6 6 0 0 1 12 0v3M6 6q-5 3 0 6m12-6q5 3 0 6M5 14q-4 0-4 6m18-6q4 0 4 6',
 music:'M9 17V6l11-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l4 4 6-8',
 erase:'M2 12l7-8h13v16H9ZM11 9l6 6m0-6-6 6'
}
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.icon))

const book = {
 id:'bcp1979', first:1, last:1001, source:'book.pdf',
 shortcuts:[
  [355,'Holy Eucharist, Rite II','cup'],[323,'Holy Eucharist, Rite I','cross'],
  [358,'The Nicene Creed','book'],[383,'Prayers of the People','people'],
  [585,'The Psalter','music'],[5,'Table of Contents','bookmark'],
  ...[383,385,387,388,389,392].map((p,i)=>[p,'Prayers · Form '+['I','II','III','IV','V','VI'][i],'people'])
 ]
}
const valid = n => Number.isInteger(n) && n>=book.first && n<=book.last
const state = {recent:[],favorites:[],guard:false,awake:false,zoom:100}
try {Object.assign(state, JSON.parse(localStorage.getItem(book.id)))} catch {}
function save(){
 try {localStorage.setItem(book.id,JSON.stringify(state))}
 catch {$('storage').textContent='This browser cannot save preferences between visits.'}
}
let page=state.recent[0]||355, entry='', lastTap, lastTime
document.addEventListener('click', e=>{
 const button=e.target.closest('button')
 if(!button || !e.detail)return
 const now=performance.now()
 if(state.guard && button===lastTap && now-lastTime<250){
   e.stopImmediatePropagation()
   return
 }
 lastTime=now
 lastTap=button
},true)

function showList(name){
 const first=document.querySelector('[data-tab="Shortcuts"]')
 first.innerHTML=name==='Shortcuts'?icon('bookmark')+'Shortcuts':icon('house')+'Home'
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===name))
 const items=name==='Shortcuts'?book.shortcuts:state[name.toLowerCase()].filter(valid).map(n=>
  book.shortcuts.find(([p])=>p===n)||[n,'Prayer Book','book'])
 $('list').replaceChildren()
 for(const [n,title,symbol] of items){
  const b=document.createElement('button')
  b.innerHTML=icon(symbol)+title+'<small>Page '+n+'</small>'+icon('right')
  b.onclick=()=>read(n)
  $('list').append(b)
 }
 if(!items.length)$('list').textContent=name==='Recent'?'Your last five pages will appear here.':'Tap the star on a page to save it here.'
 $('resume').hidden=!state.recent.length
 $('resume').textContent='Continue reading · Page '+page
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=b.dataset.tab==='Shortcuts'?home:()=>showList(b.dataset.tab))
function home(){
 $('reader').hidden=true
 $('start').hidden=false
 showList('Shortcuts')
 window.scrollTo(0,0)
 $('start').querySelector('.jump').focus({preventScroll:true})
}
$('home').onclick=$('back').onclick=home
$('resume').onclick=()=>read(page)
showList('Shortcuts')

function promptPage(value=''){
 entry=value
 $('digits').textContent=entry
 $('hint').textContent=entry&&!valid(+entry)?'Choose a page from 1 to 1001':'Pages 1–1001'
 $('go').disabled=!valid(+entry)
 if(!$('pad').open){
  $('pad').showModal()
  $('digits').focus()
 }
}
function key(k){
 if(k==='Go'){if(valid(+entry))read(+entry)}
 else if(k==='erase')promptPage(entry.slice(0,-1))
 else if(entry.length<4)promptPage(entry+k)
}
for(const k of [...'123456789','erase','0','Go']){
 const b=document.createElement('button')
 b.innerHTML=k==='erase'?icon(k):k
 if(k==='erase')b.setAttribute('aria-label','Delete last digit')
 if(k==='Go'){b.id='go';b.className='primary'}
 b.onclick=()=>key(k)
 $('keys').append(b)
}
document.querySelectorAll('.jump').forEach(b=>b.onclick=()=>promptPage())
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('options').open)return
 const k=e.key
 if(/^\d$/.test(k)){
  if(!$('pad').open)promptPage()
  $('digits').focus()
  key(k)
 }else if($('pad').open){
  if(k==='Backspace')key('erase')
  else if(k==='Enter' && entry && document.activeElement===$('digits'))key('Go')
  else return
 }else if(!$('reader').hidden){
  if(k==='ArrowLeft')$('prev').click()
  else if(k==='ArrowRight')$('next').click()
  else if(k==='Escape')home()
  else return
 }else return
 e.preventDefault()
})

// Find the ink instead of assuming that every page has the same margins.
function bounds(buffer){
 const {width:w,height:h}=buffer
 const pixels=buffer.getContext('2d').getImageData(0,0,w,h).data
 let left=w,right=0,top=h,bottom=0
 for(let y=0,i=0;y<h;y++){
  for(let x=0;x<w;x++,i+=4){
   if(pixels[i]>220 && pixels[i+1]>220 && pixels[i+2]>220)continue
   if(x<left)left=x
   if(x>right)right=x
   if(y<top)top=y
   bottom=y
  }
 }
 if(top===h)return null
 const pad=Math.round(w*.025)
 // Limit enlargement on title pages and pages with only a few words.
 left=Math.max(0,Math.min(left-pad,w*.14))
 right=Math.min(w,Math.max(right+pad,w*.78))
 top=Math.max(0,Math.min(top-pad,h*.10))
 bottom=Math.min(h,Math.max(bottom+pad,h*.90))
 return [left,top,Math.ceil(right-left),Math.ceil(bottom-top)]
}

let pdf, generation=0
const embedded=window.portable
const offlineCache='bcp-reader-v8'
const bookBytes=4911934
const offlineInfo=document.createElement('p')
offlineInfo.id='offlineInfo'
offlineInfo.setAttribute('role','status')
$('storage').before(offlineInfo)
let stage='Setup'
function offlineProblem(error){
 const code=error.name||'Error'
 let tip='Reconnect to Wi-Fi and reload the reader.'
 if(!embedded && !window.isSecureContext)tip='Open https://onlinebcp.com in Chrome. Stop if a privacy warning appears.'
 else if(/certificate|SSL/i.test(error.message))tip='The browser rejected the security certificate. Wait for a secure connection before retrying.'
 else if(code==='QuotaExceededError')tip='Free up device space, then reopen the reader. Keep this site’s saved data.'
 else if(code==='SecurityError'||stage==='Browser support')tip='Use a current browser in a regular tab with site storage allowed.'
 else if(stage==='PDF display')tip='Update the browser, then reopen the reader.'
 $('status').textContent='Offline unavailable'
 offlineInfo.textContent='Offline check · '+stage+' ('+code+'). '+tip
}
const essentials=['./','style.css','app.js','icon.svg','hills.svg']
const modules=['vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs']
const offlineAssets=[...essentials,...modules,book.source]

// Read complete local files. A delayed PDF range request or worker download
// must never require a connection after the device goes offline.
async function savedFiles(){
 const cache=await caches.open(offlineCache)
 const files=await Promise.all(offlineAssets.map(async file=>{
  let response=await cache.match(file,{ignoreVary:true})
  if(file===book.source && response){
   const data=await response.arrayBuffer()
   if(data.byteLength===bookBytes)return [file,data]
   response=null
  }
  if(!response?.ok){
   response=await fetch(file,{cache:'reload'})
   if(response.status!==200)throw Error('Cannot restore '+file)
   await cache.put(file,response.clone())
  }
  return [file,file===book.source?await response.arrayBuffer():response]
 }))
 return Object.fromEntries(files)
}
async function openBook(data,libURL,workerURL){
 const lib=await import(libURL)
 lib.GlobalWorkerOptions.workerSrc=workerURL
 const doc=await lib.getDocument({data,isEvalSupported:false}).promise
 if(doc.numPages!==book.last)throw Error('Incomplete prayer book')
 return doc
}
async function loadSaved(){
 if(embedded)return openBook(Uint8Array.from(atob(embedded.pdf),c=>c.charCodeAt(0)),embedded.lib,embedded.worker)
 stage='Browser support'
 if(!window.isSecureContext||!navigator.serviceWorker||!window.caches)throw Error('Offline storage unavailable')
 stage='Service worker'
 const sw=navigator.serviceWorker
 if(!sw.controller){
  await sw.register('./sw.js')
  if(!sw.controller)await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Offline setup timed out')),20000)
   sw.addEventListener('controllerchange',()=>{
    clearTimeout(timer)
    resolve()
   },{once:true})
  })
 }
 stage='Saved files'
 const files=await savedFiles()
 const data=files[book.source]
 if(data.byteLength!==bookBytes)throw Error('Incomplete download')
 stage='PDF display'
 // The controlling worker serves both module URLs from the checked cache.
 // Use the same module loader as online reading on older Android browsers.
 return openBook(data,'./'+modules[0],'./'+modules[1])
}
async function prepare(){
 $('status').textContent='Checking offline…'
 offlineInfo.textContent='Checking offline access…'
 try{
  const doc=await loadSaved()
  const sample=await doc.getPage(355)
  const viewport=sample.getViewport({scale:0.25})
  const test=document.createElement('canvas')
  test.width=viewport.width
  test.height=viewport.height
  await sample.render({canvasContext:test.getContext('2d'),viewport}).promise
  if(!bounds(test))throw Error('Cannot display saved page')
  $('status').innerHTML=icon('check')+'Offline ready'
  offlineInfo.textContent='Offline ready. The reader opened the saved book and displayed a test page.'
  return doc
 }catch(error){
  console.error(error)
  offlineProblem(error)
  if(embedded)throw error
  const response=await fetch(book.source)
  if(!response.ok)throw error
  return openBook(await response.arrayBuffer(),'./'+modules[0],'./'+modules[1])
 }
}
function initialize(){
 pdf=prepare()
 pdf.catch(()=>{pdf=null})
}
const canvas=document.querySelector('canvas')
async function draw(){
 const token=++generation
 canvas.hidden=true
 $('message').textContent='Opening page '+page+'…'
 try{
  if(!pdf)initialize()
  const sheet=await (await pdf).getPage(page)
  if(token!==generation)return
  const viewport=sheet.getViewport({scale:2.75})
  const buffer=document.createElement('canvas')
  buffer.width=viewport.width
  buffer.height=viewport.height
  await sheet.render({canvasContext:buffer.getContext('2d'),viewport}).promise
  if(token!==generation)return
  const box=bounds(buffer)
  if(!box){
   $('message').textContent='Page '+page+' is blank in the prayer book.'
   return
  }
  const text=await sheet.getTextContent()
  if(token!==generation)return
  canvas.width=box[2]
  canvas.height=box[3]
  canvas.getContext('2d').drawImage(buffer,...box,0,0,canvas.width,canvas.height)
  canvas.textContent=text.items.map(item=>item.str).join(' ')
  canvas.hidden=false
  $('message').textContent=''
  $('paper').scrollTo(0,0)
 }catch(error){
  if(token!==generation)return
  pdf=null
  console.error(error)
  offlineProblem(error)
  $('message').textContent='Page unavailable. Reconnect to Wi-Fi and reopen the reader to restore the book.'
 }
}
function read(n){
 if(!valid(n))return
 $('pad').close()
 page=n
 state.recent=[page,...state.recent.filter(p=>p!==page)].slice(0,5)
 save()
 $('start').hidden=true
 $('reader').hidden=false
 $('number').textContent='Page '+page
 $('prev').disabled=n===book.first
 $('next').disabled=n===book.last
 $('favorite').setAttribute('aria-pressed',state.favorites.includes(page))
 window.scrollTo(0,0)
 zoom(0)
 draw()
}
$('prev').onclick=()=>read(page-1)
$('next').onclick=()=>read(page+1)
$('favorite').onclick=()=>{
 state.favorites=state.favorites.includes(page)?state.favorites.filter(n=>n!==page):[page,...state.favorites]
 $('favorite').setAttribute('aria-pressed',state.favorites.includes(page))
 save()
}
function zoom(step){
 state.zoom=step===null?100:Math.max(75,Math.min(250,state.zoom+step))
 canvas.style.width='min('+state.zoom+'%, '+state.zoom*8+'px)'
 $('zoom').textContent=state.zoom+'%'
 $('minus').disabled=state.zoom===75
 $('plus').disabled=state.zoom===250
 save()
}
$('minus').onclick=()=>zoom(-25)
$('plus').onclick=()=>zoom(25)
$('zoom').onclick=()=>zoom(null)
let lock
async function wake(){
 if(!navigator.wakeLock){
  $('awake').disabled=true
  $('power').textContent='Unavailable in this browser.'
  return
 }
 if(!state.awake){
  await lock?.release()
  $('power').textContent='Uses your device’s usual screen timeout.'
 }else if(!document.hidden){
  try{
   if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')
   $('power').textContent='Active while the reader is visible. Your device may override this.'
  }catch{$('power').textContent='Your device declined the request.'}
 }
}
for(const id of ['guard','awake']){
 $(id).checked=state[id]
 $(id).onchange=()=>{state[id]=$(id).checked;save();wake()}
}
$('settings').onclick=()=>{wake();$('options').showModal()}
document.addEventListener('visibilitychange',wake)
wake()
initialize()
window.addEventListener('online',()=>{
 if($('status').textContent==='Offline unavailable')initialize()
})
