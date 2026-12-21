// Sample one rounded outline for both the continuous frame and the lights.
function roundedMarquee(vertices, radius){
 const path=new Path2D()
 const samples=[]
 function towards(a,b,d){
  const [dx,dy]=[b[0]-a[0],b[1]-a[1]]
  const scale=Math.min(d/Math.hypot(dx,dy),.48)
  return [a[0]+dx*scale,a[1]+dy*scale]
 }
 for(let i=0;i<vertices.length;i++){
  const corner=vertices[i]
  const before=towards(corner,vertices.at(i-1),radius)
  const after=towards(corner,vertices[(i+1)%vertices.length],radius)
  if(i===0)path.moveTo(...before)
  else path.lineTo(...before)
  path.quadraticCurveTo(...corner,...after)
  for(let n=0;n<=10;n++){
   const k=n/10,j=1-k
   samples.push(before.map((value,axis)=>j*j*value+2*j*k*corner[axis]+k*k*after[axis]))
  }
 }
 path.closePath()
 samples.push(samples[0])
 return {path,samples}
}

function drawMarquee(){
 const frame=document.querySelector('.sign-frame')
 const {width:w,height:h}=frame.getBoundingClientRect()
 if(!w||!h)return
 const sign=frame.parentElement
 const em=Number.parseFloat(getComputedStyle(sign).fontSize)
 const density=Math.min(2,window.devicePixelRatio||1)
 frame.width=Math.round(w*density)
 frame.height=Math.round(h*density)
 const ctx=frame.getContext('2d')
 ctx.scale(density,density)
 ctx.lineJoin='round'
 const bodyTop=h-sign.getBoundingClientRect().height
 const tip=.25*em,end=h-.33*em,edge=.27*em,left=w*.293,right=w*.707
 function perimeter(inset){
  return [
   [edge+inset,bodyTop+inset],[left+inset,bodyTop+inset],
   [left+inset,tip+inset],[right-inset,tip+inset],
   [right-inset,bodyTop+inset],[w-edge-inset,bodyTop+inset],
   [w-edge-inset,end-inset],[edge+inset,end-inset]
  ]
 }
 const rim=roundedMarquee(perimeter(0),.7*em).path
 const face=ctx.createRadialGradient(w*.5,h*.77,em*.32,w*.5,h*.58,w*.58)
 face.addColorStop(0,'#1f76d1')
 face.addColorStop(1,'#08214d')
 ctx.shadowColor='#210f0e90'
 ctx.shadowOffsetY=em*.14
 ctx.shadowBlur=em*.22
 ctx.fillStyle=face
 ctx.fill(rim)
 ctx.shadowBlur=ctx.shadowOffsetY=0
 for(const [color,thickness] of [['#603021',.34],['#bd7139',.23],['#ffcc7c',.12]]){
  ctx.strokeStyle=color
  ctx.lineWidth=em*thickness
  ctx.stroke(rim)
 }

 const points=roundedMarquee(perimeter(em*.45),em*.50).samples
 const distances=[0]
 for(let i=1;i<points.length;i++){
  distances.push(distances.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 }
 const total=distances.at(-1),count=Math.round(total/(em*.73)),dim=em*.39
 const bulb=document.createElement('canvas')
 bulb.width=bulb.height=64
 const light=bulb.getContext('2d')
 const glow=light.createRadialGradient(32,32,0,32,32,32)
 for(const [stop,color] of [[0,'#fffdf1'],[.25,'#fff4bb'],[.43,'#ffde81'],[.64,'#ffad4c80'],[1,'#ff9b3c00']]){
  glow.addColorStop(stop,color)
 }
 light.fillStyle=glow
 light.fillRect(0,0,64,64)
 let j=1
 for(let i=0;i<count;i++){
  const distance=(i+.5)*total/count
  while(distances[j]<distance)j++
  const k=(distance-distances[j-1])/(distances[j]-distances[j-1])
  const [x,y]=points[j-1].map((value,axis)=>value+k*(points[j][axis]-value))
  ctx.drawImage(bulb,x-dim/2,y-dim/2,dim,dim)
 }
}
drawMarquee()
new ResizeObserver(drawMarquee).observe(document.querySelector('.sign-frame'))
