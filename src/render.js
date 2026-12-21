const clock=$('.clock')
let lastTime='',idle=0
function syncUI(){
 clock.hidden=mode==='intro'||mode==='end'
 const left=Math.ceil(300-5*t),label='0'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 if(label!==lastTime){clock.querySelector('b').textContent=label;lastTime=label}
 clock.classList.toggle('urgent',t>=50)
 const toast=$('#toast')
 toast.hidden=mode!=='play'||t>=until
 if(!toast.hidden&&toast.textContent!==joke)toast.textContent=joke
}
function resize(){
 const s=scene.getBoundingClientRect()
 W=s.width;H=s.height;aspect=W/H;compact=aspect<=1.2
 const ratio=Math.min(2,devicePixelRatio,1800/Math.max(W,H))
 renderer.setSize(W*ratio,H*ratio,false)
 camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 fx.width=W*ratio;fx.height=H*ratio;pen.setTransform(ratio,0,0,ratio,0,0)
 rail=Math.min(5.36,widthAt(.73)*(compact?.45:.365))
 unit=Math.min(.751,rail*.257)
 buildRoom();draw()
}
function badge(x,y,size,a,elapsed){
 const ctx=pen
 ctx.save();ctx.translate(x,y)
 if(a.done!==undefined){
 const fade=Math.min(1,(t-a.done)/.7)
 ctx.globalAlpha=1-fade*fade
 ctx.translate(0,-fade*H*.056)
 ctx.textAlign='center';ctx.shadowColor='#041c37';ctx.shadowBlur=6
 ctx.font='900 '+Math.max(14,size*.36)+'px Arial';ctx.fillStyle=a.ok?'#e6f4ff':'#ffd2c9'
 ctx.fillText(a.ok?'+'+a.points:'0',0,0)
 ctx.font='900 '+Math.max(10,size*.18)+'px Arial';ctx.fillStyle='#fff'
 ctx.fillText(a.ok?a.rating:'Не успели',0,size*.254,size*1.36)
 ctx.restore();return
 }
 const wait=elapsed-a.speed
 if(wait>=0)ctx.rotate(.084*sin(12*t))
 ctx.scale(size,size)
 ctx.shadowBlur=size*.19;ctx.shadowOffsetY=size*.064;ctx.shadowColor='#0b2f5566'
 ctx.beginPath();ctx.roundRect(-.56,-.52,1.12,1.01,.31)
 ctx.moveTo(-.145,.453);ctx.lineTo(0,.622);ctx.lineTo(.145,.453)
 const grad=ctx.createLinearGradient(0,-.52,0,.49);grad.addColorStop(0,'#ffffff');grad.addColorStop(1,'#dfedfe')
 ctx.fillStyle=grad;ctx.fill();ctx.shadowColor='transparent'
 ctx.drawImage(food[a.type],-.48,-.5,.96,.96)
 if(wait>=0){ctx.lineCap='round';ctx.lineWidth=.061
 for(const [color,f] of [['#96aecb',1],['#f53345',1-wait/2]]){
 ctx.beginPath();ctx.moveTo(-.31,.398);ctx.lineTo(-.31+.62*f,.398);ctx.strokeStyle=color;ctx.stroke()
 }}
 ctx.restore()
}
function draw(){
 const intro=mode==='intro',time=intro?idle:t
 syncUI()
 pen.clearRect(0,0,W,H)
 models.forEach(p=>p.root.visible=false)
 const badges=[]
 parcels.forEach(obj=>obj.visible=false)
 for(const a of guests){
 const elapsed=t-a.born,age=t-a.done,done=a.done!==undefined
 const p=intro?0:Math.min(1,((a.done??t)-a.born)/a.speed)
 const end=.71,start=Math.max(.4,Math.min(.526,.256+unit*.293))
 const z=intro?zAt(a.lane===1?.658:.699):zAt(start)+(zAt(end)-zAt(start))*p
 const x=intro?(a.lane===1?-1:1)*Math.min(1.74,widthAt(.71)*.195):rail*(a.lane-1.5)/2
 const person=cast[a.id]
 const scale=(intro?Math.min(compact?.67:.805,widthAt(.72)*.184):unit)*(person.size||1)
 if(!models.has(a.id))models.set(a.id,actor(person))
 const actor3=models.get(a.id)
 const obj=actor3.root
 const waiting=intro?0:Math.min(1,Math.max(0,elapsed-a.speed)*3)
 const gait=intro||done?0:Math.min(1,(1-p)*a.speed*5)
 const phase=intro?0:elapsed*Math.min(2.08,(zAt(end)-zAt(start))/(.64*scale*a.speed))
 const reach=a.ok?Math.min(1,age*5):0
 obj.position.set(x,0,z);obj.rotation.y=-x*(.105-.079*gait)
 obj.scale.setScalar(scale)
 pose(actor3,time+a.lane*1.2,gait,!!a.ok,phase,waiting*(1-reach),reach)
 const top=v(x,scale*person.height,z).project(camera)
 const size=intro?Math.min(H*.113,W*.18):Math.min(H*.1,W*.148)
 const by=H*(1-top.y)*.5-size*.705+sin(time*3+a.lane)*size*.026
 const center=W*(1+top.x)*.5
 const colWidth=Math.max(size*1.22,Math.abs(center-W*.5)/Math.abs(a.lane-1.5))
 const anchor=intro?center:W*.5+(a.lane-1.5)*colWidth
 badges.push([anchor,by,size,a,elapsed])
 if(a.ok)handOver(a,x,z,scale,age)
 obj.visible=!done||age<.53
 if(done){
 const k=Math.max(0,Math.min(1,(age-(a.ok?.25:0))/.28))
 obj.rotation.y+=k*(x<0?-1:1)*1.25
 obj.position.x+=Math.sign(x)*k*k*.55*scale
 obj.position.y=sin(k*pi)*.13*scale
 obj.scale.multiplyScalar(1-k**4)
 }
 }
 host.root.visible=!intro
 if(!intro){
 const s=Math.min(.59,rail*.205)
 host.root.scale.setScalar(s)
 host.root.position.set(0,1.03-1.04*s,zAt(.811,1)+.21)
 host.root.rotation.y=pi+.11*sin(t*2)
 pose(host,t,0,false)
 host.head.rotation.x=.1
 const wave=Math.max(0,1-(t-lastHit)/.36)
 host.arms[0].rotation.x=-.67-1.26*wave
 host.elbows[0].rotation.x=-.43-wave*.54
 host.body.rotation.y=.24*wave
 }
 renderer.render(world,camera)
 for(let i=0;i<32;i++){
 const phase=i*1.77+time*1.44
 const k=Math.pow(Math.max(0,sin(phase)),5)
 if(k<.02)continue
 const x=W*(i%2?.985-(i%10)*.017:.015+(i%10)*.017)
 const y=H*(.07+.6*((i*.323)%1))+.006*H*cos(phase)
 const r=H*.008*k
 pen.fillStyle='rgba(255,235,161,'+k+')';pen.beginPath()
 for(let n=0;n<8;n++){
 const f=n%2?.24:1;pen.lineTo(x+r*f*cos(n*pi/4),y+1.4*r*f*sin(n*pi/4))
 }
 pen.closePath();pen.fill()
 }
 for(const args of badges)badge(...args)

}
function frame(now){
 if(mode==='play'){update();draw()}
 else if(mode==='intro'){idle=now*.001;draw()}
 requestAnimationFrame(frame)
}
$('#save').onclick=()=>{
 downloadPostcard({artwork:postcardArtwork($('#set'),food),score,count})
}
resize()
new ResizeObserver(()=>{if(scene.isConnected&&scene.clientWidth&&scene.clientHeight&&(W!==scene.clientWidth||H!==scene.clientHeight))resize()}).observe(scene)
requestAnimationFrame(frame)
