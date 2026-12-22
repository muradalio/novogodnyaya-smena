const shareBox=$('#share')
const publishForm=$('#publish-form')
const saveResult=$('#publish-result')
const playerName=$('#player-name')
const nameField=$('#name-field')
const savedPlayer=$('#saved-player')
const shareLink=$('#share-link')
const shareStatus=$('#share-status')
const sharingAvailable=['http:','https:'].includes(location.protocol)&&!!globalThis.crypto?.randomUUID
if(['http:','https:'].includes(location.protocol))$('#intro-top').href='/leaderboard'

function loadDeviceId(){
 if(!sharingAvailable)return ''
 try{
  const key='kinobarPlayerId'
  const id=localStorage.getItem(key)
  if(id)return id
  const created=crypto.randomUUID()
  localStorage.setItem(key,created)
  return localStorage.getItem(key)||''
 }catch{
  return ''
 }
}

const deviceId=loadDeviceId()
let player
let resultToPublish
let savedUrl

function isCurrent(result){
 return mode==='end'&&result===resultToPublish
}

function showPlayer(){
 nameField.hidden=!deviceId||!!player
 savedPlayer.hidden=!player
 if(player)savedPlayer.textContent='Игрок в топе — '+player.name
}

function prepareSharing(){
 shareBox.hidden=!sharingAvailable
 if(!sharingAvailable)return
 const result={id:crypto.randomUUID(),score,count,best,mistakes,deviceId}
 resultToPublish=result
 savedUrl=''
 saveResult.disabled=false
 saveResult.textContent='Поделиться результатом'
 playerName.disabled=false
 shareLink.hidden=true
 shareLink.removeAttribute('href')
 shareStatus.hidden=true
 showPlayer()
 if(deviceId)checkRecord(result)
}

async function checkRecord(result){
 try{
  const response=await fetch('/player',{headers:{'X-Player-Id':deviceId}})
  if(!response.ok)return
  const {player:currentPlayer}=await response.json()
  if(!isCurrent(result)||saveResult.disabled||savedUrl)return
  player=currentPlayer
  showPlayer()
  if(player&&result.score>player.bestScore)await publish(result,false)
 }catch{}
}

function announceShare(message){
 shareStatus.textContent=message
 shareStatus.hidden=false
}

async function copyResult(url,result){
 try{
  await navigator.clipboard.writeText(url)
  if(isCurrent(result))announceShare('Ссылка скопирована.')
 }catch{
  if(isCurrent(result))announceShare('Откройте карточку, чтобы поделиться её адресом.')
 }
}

async function publish(result,copy){
 saveResult.disabled=true
 playerName.disabled=true
 announceShare('Сохраняем результат…')
 try{
  const response=await fetch('/results',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify(result)
  })
  const data=await response.json()
  if(!response.ok)throw Error(data.error)
  if(typeof data.path!=='string'||!data.path.startsWith('/result/'))throw Error('unavailable')
  if(!isCurrent(result))return
  player=data.player
  showPlayer()
  savedUrl=new URL(data.path,location.origin).href
  shareLink.href=savedUrl
  shareLink.hidden=false
  saveResult.textContent='Скопировать ссылку'
  if(copy)await copyResult(savedUrl,result)
  else announceShare('Новый рекорд сохранён.')
 }catch(error){
  if(!isCurrent(result))return
  if(error.message==='name_taken'){
   announceShare('Это имя уже есть в топе. Введите другое имя.')
  }else if(error.message==='invalid_name'){
   announceShare('Введите имя до 24 символов. Подойдут буквы, цифры, пробелы, дефис, точка, подчёркивание и апостроф.')
  }else{
   announceShare('Не удалось сохранить результат. Попробуйте ещё раз.')
  }
 }finally{
  if(isCurrent(result)){
   saveResult.disabled=false
   playerName.disabled=false
  }
 }
}

publishForm.onsubmit=event=>{
 event.preventDefault()
 if(saveResult.disabled)return
 if(savedUrl){
  copyResult(savedUrl,resultToPublish)
  return
 }
 const name=deviceId?(player?.name??playerName.value.normalize('NFC').trim().replace(/\s+/g,' ')):''
 if(resultToPublish.name!==undefined&&resultToPublish.name!==name){
  resultToPublish={...resultToPublish,id:crypto.randomUUID()}
 }
 resultToPublish.name=name
 publish(resultToPublish,true)
}
