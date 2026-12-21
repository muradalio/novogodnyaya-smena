const postcardLogo=new Image()
postcardLogo.src='__KINOPLAN_LOGO__'

function makePostcardCanvas(){
 const el=document.createElement('canvas')
 el.width=el.height=1080
 return el
}

function postcardArtwork(background, products){
 const el=makePostcardCanvas(),ctx=el.getContext('2d')
 const g=ctx.createLinearGradient(0,0,0,1080)
 g.addColorStop(0,'#3b122c');g.addColorStop(1,'#111936');ctx.fillStyle=g;ctx.fillRect(0,0,1080,1080)
 const w=background.width,h=background.height,cropH=Math.min(w/1.8,h),cropW=cropH*1.8
 ctx.drawImage(background,(w-cropW)/2,(h-cropH)*.26,cropW,cropH,0,0,1080,600)
 const fade=ctx.createLinearGradient(0,90,0,600)
 fade.addColorStop(0,'#25062066');fade.addColorStop(1,'#251634')
 ctx.fillStyle=fade;ctx.fillRect(0,0,1080,600)
 products.forEach((f,i)=>ctx.drawImage(f,102+i*226,148,190,190))
 return el
}

function postcardRank(count){
 if(count>=40)return 'Легенда кинобара'
 if(count>=25)return 'Укротитель очереди'
 if(count>=10)return 'Повелитель попкорна'
 return 'Хранитель мандаринов'
}

function downloadPostcard({artwork,score,count,name}){
 const el=makePostcardCanvas(),ctx=el.getContext('2d')
 ctx.drawImage(artwork,0,0,1080,1080)
 ctx.textAlign='center'
 function line(str,y,size,col='#fff4d8'){ctx.font='900 '+size+'px Arial';ctx.fillStyle=col;ctx.fillText(str,540,y,990)}
 line('НОВОГОДНЯЯ СМЕНА',100,64)
 line(postcardRank(count),454,72,'#ffdc83')
 if(name)line(name,512,43)
 line(score+' очков',608,117)
 line('Зрителей обслужено — '+count,694,48)
 line('Пусть в новом году залы будут полными,',856,41)
 line('а очереди — короткими!',911,41)
 if(postcardLogo.complete&&postcardLogo.naturalWidth){
  ctx.fillStyle='#f7fbff'
  ctx.beginPath()
  ctx.roundRect(307,950,466,88,22)
  ctx.fill()
  ctx.drawImage(postcardLogo,340,968,400,400*18/140)
 }else line('Киноплан',1015,54,'#ffdc83')
 const link=document.createElement('a')
 link.download='novogodnyaya-smena.png'
 link.href=el.toDataURL('image/png')
 document.body.append(link)
 link.click()
 link.remove()
}
