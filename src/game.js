const keys=$('#keys')
let mode='intro',t=0,origin,next,score,combo,count,best,totals,record=0
let guests=[{lane:1,type:0,id:0},{lane:2,type:1,id:1}]
let given,lastHit=-1,joke,until=0,mistakes=0
const orderPoints=500
const wrongProductPenalty=200
const endTitle='Сеанс начался!'
const scorePlural=new Intl.PluralRules('ru-RU')
const scoreUnits={one:'очко',few:'очка',many:'очков',other:'очков'}
try{record=Number(localStorage.kinobarCinemaBest)||0}catch{}
const pick=list=>list[Math.floor(Math.random()*list.length)]
const active=()=>guests.filter(a=>a.done===undefined&&a.born<=t)
const recent=[]
function nextViewer(){
 // Leave people who are still walking out in the exclusion list.
 const available=cast.map((_,id)=>id).filter(id=>!guests.some(g=>g.id===id))
 const fresh=available.filter(id=>!recent.includes(id))
 const id=pick(fresh.length?fresh:available)
 recent.push(id)
 if(recent.length>6)recent.shift()
 return id
}
const arrivalsEnd=58
const accelerationStart=12
const firstInterval=1.8
const finalInterval=.18
const deliveryInterval=.22
const lanes=[0,1,2,3]
const laneCapacity=3
const entryDelay=.14
const guestSpacing=.36
const guestExitTime=.53
const guestFeedbackTime=.7

function rushProgress(time){
 return Math.min(1,Math.max(0,(time-accelerationStart)/(arrivalsEnd-accelerationStart)))
}

function arrivalInterval(time){
 return firstInterval*(finalInterval/firstInterval)**(rushProgress(time)**1.65)
}

function walkTime(time){
 return 7-6.5*rushProgress(time)**1.1
}

function approach(a,time){
 return Math.min(1,(time-a.born)/a.speed)
}

function lanePositions(time){
 const positions=new Map(),limits=lanes.map(()=>1)
 // Guests enter each lane in birth order. Leave room behind anyone still in view.
 for(const a of guests){
  if(a.born>time)continue
  const age=time-a.done
  if(age>=guestFeedbackTime)continue
  const limit=limits[a.lane]
  const position=a.exitPosition??Math.min(approach(a,time),limit)
  positions.set(a,position)
  const gap=position-guestSpacing
  const release=age>guestExitTime?(age-guestExitTime)/(guestFeedbackTime-guestExitTime):0
  limits[a.lane]=Math.min(limit,gap+(1-gap)*release)
 }
 return positions
}

function spawn(size,exclude){
 const vacancies=cast.length-guests.length
 if(!vacancies)return
 size=Math.min(size,vacancies)
 const open=lanes.map(lane=>({
  lane,queue:guests.filter(a=>a.lane===lane)
 }))
 const shortest=Math.min(...open.map(({queue})=>queue.length))
 if(t<=accelerationStart&&shortest>0)return
 size=Math.min(size,laneCapacity-shortest)
 if(!size)return
 const {lane,queue}=pick(open.filter(({queue})=>queue.length===shortest))
 const products=[0,1,2,3].filter(type=>type!==exclude)
 const speed=walkTime(t)
 let born=Math.max(t,(queue.at(-1)?.born??-Infinity)+entryDelay)
 for(let i=0;i<size&&born<arrivalsEnd;i++,born+=entryDelay){
  const type=pick(products)
  products.splice(products.indexOf(type),1)
  guests.push({lane,type,id:nextViewer(),born,speed})
 }
}
let audio,on=true,note=0,beat=0
function resumeAudio(){
 if(!on)return Promise.resolve(false)
 try {
  if(!audio||audio.state==='closed'){
   const Context=window.AudioContext||window.webkitAudioContext
   if(!Context)return Promise.resolve(false)
   // Use media playback routing on browsers that provide an audio session.
   try {
    if(navigator.audioSession)navigator.audioSession.type='playback'
   } catch {}
   audio=new Context()
  }
  if(audio.state==='running')return Promise.resolve(true)
  return audio.resume().then(()=>audio?.state==='running',()=>false)
 } catch {
  return Promise.resolve(false)
 }
}
function pauseAudio(){
 if(audio&&audio.state!=='closed')audio.suspend().catch(()=>{})
}
function tone(freq,duration,delay=0,vol=.045,wave='square'){
 if(!on||audio?.state!=='running')return
 const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
 osc.type=wave;osc.frequency.value=freq
 gain.gain.setValueAtTime(vol,start);gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
 osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+duration)
}
$('#sound').onclick=()=>{
 on=!on
 $('#sound').setAttribute('aria-pressed',String(on))
 if(!on)pauseAudio()
 else if(mode!=='paused')resumeAudio().then(ready=>{if(ready)tone(784,.18)})
}
function music(){
 if(!on||audio?.state!=='running'||t<beat)return
 const interval=.23-.11*rushProgress(t)**1.2
 const melody=[523,659,784,0,880,784,659,0,587,698,880,784,659,0,392,0,440,523,659,880,784,659,587,0,494,587,698,587,523,0,392,0]
 if(melody[note])tone(melody[note],Math.min(.22,interval),0,.016)
 if(note%4===0)tone([131,165,147,196,110,165,196,131][note/4],.42,0,.05,'triangle')
 note=(note+1)%melody.length;beat=t+interval
}
function multiplier(n){
 return n>=20?3:n>=10?2:n>=5?1.5:1
}
function stats(){
 $('#factor').textContent='×'+String(multiplier(combo)).replace('.',',')
 document.querySelectorAll('.stats b').forEach((el,i)=>{el.textContent=[score,combo,count][i]})
}
function show(state){
 mode=state
 const play=mode==='play',end=mode==='end'
 document.body.dataset.mode=state
 $('#intro').hidden=true
 keys.hidden=!play
 $('#pause').hidden=!play
 $('.stats').hidden=end
 $('#overlay').hidden=play
 $('#again').hidden=play
 $('#again').textContent=end?'Ещё смену':'Продолжить'
 $('#share').hidden=true
 $('h1').textContent=end?endTitle:'Пауза'
 $('#result').innerHTML=end?'':`<p>Выберите товар внизу, чтобы отдать зрителю.<br>Первым заказ получит тот, кто ближе к стойке.</p><br>${orderPoints} за заказ + от 60 до 600 за скорость<br>Серия умножает бонус за скорость<br>5 подряд — ×1,5 · 10 — ×2 · 20 — ×3<br>−${wrongProductPenalty} за ошибку`
 syncUI()
}
function start(){
 resumeAudio()
 t=score=combo=count=best=note=beat=until=mistakes=0
 $('#score-penalty').classList.remove('show')
 lastHit=-1;next=arrivalInterval(0);totals=[0,0,0,0];guests=[]
 spawn(1);spawn(1,guests[0].type)
 stats();show('play')
 draw()
 origin=performance.now()
}
function resultRank(count){
 if(count>=40)return 'Легенда кинобара'
 if(count>=25)return 'Укротитель очереди'
 if(count>=10)return 'Повелитель попкорна'
 return 'Хранитель мандаринов'
}
function finish(){
 t=60
 record=Math.max(record,score)
 try{localStorage.kinobarCinemaBest=record}catch{}
 show('end')
 const unit=scoreUnits[scorePlural.select(score)]
 $('#result').innerHTML='<h2>'+resultRank(count)+'</h2><p class="result-score"><b>'+score+'</b> '+unit+'</p><p class="result-record">Личный рекорд – '+record+'</p>'
 prepareSharing()
 tone(988,.6,0,.18,'sine');tone(1319,.85,.14,.15,'sine')
}
function say(text){joke=text;until=t+3}
function expire(){
 const deadline=a=>a.born+a.speed+2
 const leaving=active().filter(a=>t>=deadline(a)).sort((a,b)=>deadline(a)-deadline(b))
 for(const a of leaving){
  const done=deadline(a)
  a.exitPosition=lanePositions(done).get(a)
  a.done=done;combo=0;stats()
 }
 guests=guests.filter(a=>a.done===undefined||t-a.done<guestFeedbackTime)
}
function update(){
 const now=(performance.now()-origin)/1000
 if(t<50&&now>=50){joke='Спокойно, там ещё трейлеры!';until=53}
 while(next<arrivalsEnd&&next<=now){
 t=next;expire()
 const size=Math.min(laneCapacity,1+Math.floor(2.5*rushProgress(t)**1.5+Math.random()))
 spawn(size)
 next+=arrivalInterval(t)
 }
 t=Math.min(now,60)
 if(t>=60){finish();return}
 expire();music()
}
function canServe(){
 return lastHit<0||t>=lastHit+deliveryInterval
}
function toggle(){
 if(mode==='play'){
 update()
 if(mode!=='play')return
 pauseAudio()
 show('paused')
 }else if(mode==='paused'){
 origin=performance.now()-1000*t
 resumeAudio()
 show('play')
 }
}
function reaction(seconds, walkTime){
 if(seconds>=walkTime)return [30,'Успели!']
 if(seconds>=walkTime*2/3)return [80,'Успели!']
 const ms=Math.round(seconds*1e6)/1000
 if(ms<1000)return [300,'Идеально!']
 if(ms<2000)return [200,'Отлично!']
 if(ms<=3000)return [150,'Хорошо!']
 return [100,'Успели!']
}
function serve(i){
 if(mode!=='play')return
 if(on&&audio?.state!=='running')resumeAudio()
 update()
 if(mode!=='play')return
 const queue=active()
 if(!queue.length||!canServe())return
 const positions=lanePositions(t)
 const a=queue.filter(a=>a.type===i).sort((a,b)=>positions.get(b)-positions.get(a)||a.lane-b.lane)[0]
 const btn=buttons[i]
 btn.className='';void btn.offsetWidth
 btn.className=a?'down':'bad'
 clearTimeout(btn.timer);btn.timer=setTimeout(()=>btn.className='',a?105:210)
 if(!a){
  combo=0
  mistakes++
  score-=wrongProductPenalty
  const badge=$('#score-penalty')
  badge.textContent='−'+wrongProductPenalty
  badge.classList.remove('show')
  void badge.offsetWidth
  badge.classList.add('show')
  tone(175,.24,0,.09,'triangle')
 }
 else{
 count++;combo++;totals[i]++;best=Math.max(best,combo)
 a.exitPosition=positions.get(a)
 a.done=lastHit=t;a.ok=true;given=i
 const [base,rating]=reaction(t-a.born,a.speed)
 a.rating=rating
 a.points=orderPoints+2*base*multiplier(combo)
 score+=a.points
 tone(1047,.1);tone(1568,.17,.055)
 if(multiplier(combo)>multiplier(combo-1)){tone(1760,.15,.11);tone(2093,.28,.18)}
 if(i===0&&totals[i]===5)say('Сладкий и солёный в одном ведре. Как просили!')
 else if(count===10)say('Последний ряд? Конечно, весь свободен!')
 }
 stats();syncUI()
}
$('#pause').onclick=toggle
$('#start').onclick=start
$('#again').onclick=()=>mode==='paused'?toggle():start()
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.repeat){if(['Enter',' '].includes(e.key))e.preventDefault();return}
 if(e.key==='Escape')toggle()
 const m=/^(?:Digit|Numpad)([1-4])$/.exec(e.code)
 if(m&&mode==='play'){e.preventDefault();serve(+m[1]-1)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')toggle()})
