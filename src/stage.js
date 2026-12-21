'use strict'
const $=q=>document.querySelector(q), scene=$('#scene'), fx=$('#fx'), pen=fx.getContext('2d')
const names=['Попкорн','Напиток','Хот-дог','Билет']
const T=THREE, pi=Math.PI, sin=Math.sin, cos=Math.cos
let renderer
try{renderer=new T.WebGLRenderer({canvas:scene,antialias:true,alpha:true,preserveDrawingBuffer:true})}
catch(error){$('#failure').hidden=false;throw error}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const maps=surfaces()
const firFinish=new T.MeshStandardMaterial({color:'#188664',vertexColors:true,side:T.DoubleSide,roughness:.88})
const world=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,65)
const v=(x,y,z)=>new T.Vector3(x,y,z)
camera.position.set(0,7.5,12.99)
camera.rotation.x=-pi/6
const lobby=new T.Scene();lobby.background=new T.Color(0x0b2548)
function light(s,color,intensity,x,y,z){
 const l=new T.DirectionalLight(color,intensity)
 l.position.set(x,y,z);s.add(l);return l
}
function studio(s){
 s.environment=maps.sky
 const roomLight=s===lobby
 s.add(new T.HemisphereLight(0xd8eeff,0x899ac8,roomLight?.44:.79))
 if(roomLight||s===world||s.name==='snacks')shadowRig(s,roomLight?14:8,roomLight?2048:1024)
 else light(s,0xffe6c7,2.55,-4,8,6)
 light(s,0x9ccaff,roomLight?.39:.85,6,3,1)
 light(s,0xffc478,roomLight?1.19:3.76,1,4,-6)
}
studio(world);studio(lobby)
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
const shapes=new Map(),finishes=new Map()
function geom(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
function mat(color,kind){
 if(color.isMaterial)return color
 const key=kind+color
 if(!finishes.has(key))finishes.set(key,applyFinish(color,kind))
 return finishes.get(key)
}
function mesh(g,shape,col,x,y,z,w=1,h=1,d=1,kind='soft'){
 const m=new T.Mesh(shape,mat(col,kind))
 m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
}
function ball(g,col,x,y,z,w,h=w,d=w,kind){
 const small=Math.max(w,h,d)<.176
 const shape=small?geom('bead',()=>new T.SphereGeometry(1,12,8)):geom('sphere',()=>new T.SphereGeometry(1,26,18))
 return mesh(g,shape,col,x,y,z,w,h,d,kind)
}
function block(g,col,x,y,z,w,h,d,kind){
 return mesh(g,geom('box',()=>new T.BoxGeometry()),col,x,y,z,w,h,d,kind)
}
function cyl(g,col,x,y,z,r,h,top=1,kind){
 return mesh(g,geom('c'+top,()=>new T.CylinderGeometry(top,1,1,32)),col,x,y,z,r,h,r,kind)
}
function ring(g,col,x,y,z,r,t){
 const k=t/r
 return mesh(g,geom('r'+k,()=>new T.TorusGeometry(1,k,8,32)),col,x,y,z,r,r,r).rotateX(pi/2)
}
function tube(g,col,pts,r){
 const path=new T.CatmullRomCurve3(pts.map(p=>v(...p)))
 return mesh(g,geom('line'+JSON.stringify(pts)+r,()=>new T.TubeGeometry(path,24,r,8,false)),col,0,0,0)
}
function star(g,col,x,y,z,r){
 const shape=geom('star',()=>{
 const s=new T.Shape()
 for(let j=0;j<10;j++){let a=j*pi/5,q=j%2?.49:1;s[j?'lineTo':'moveTo'](q*sin(a),q*cos(a))}
 s.closePath();return new T.ExtrudeGeometry(s,{depth:.13,bevelThickness:.08,bevelSize:.055,bevelSegments:3})
 })
 return mesh(g,shape,col,x,y,z,r,r,r,'metal')
}
// Merge identical geometry and material within a rigid part.
function batch(g){
 const batches=new Map()
 g.updateWorldMatrix(true,true)
 const inverse=g.matrixWorld.clone().invert()
 g.traverse(m=>{
 if(!m.isMesh||m.isInstancedMesh||m.material.transparent)return
 const k=m.geometry.id+'/'+m.material.id
 if(!batches.has(k))batches.set(k,[])
 batches.get(k).push(m)
 })
 for(const list of batches.values()){
 if(list.length<2)continue
 const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
 list.forEach((m,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));m.removeFromParent()})
 g.add(inst)
 }
}
function canvas(size,h=size){const el=document.createElement('canvas');el.width=size;el.height=h;return el}
function texture(el){
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function radial(stops){
 const el=canvas(128),ctx=el.getContext('2d'),a=ctx.createRadialGradient(64,64,0,64,64,64)
 stops.forEach(([n,c])=>a.addColorStop(n,c));ctx.fillStyle=a;ctx.fillRect(0,0,128,128)
 return texture(el)
}
const glint=new T.SpriteMaterial({map:radial([[0,'#fff9e6'],[.12,'#ffc450ac'],[.46,'#ff912538'],[1,'#ff770000']]),blending:T.AdditiveBlending,depthWrite:false,transparent:true})
function glow(g,x,y,z,r){let s=new T.Sprite(glint);s.position.set(x,y,z);s.scale.setScalar(r);g.add(s)}
const ao=new T.MeshBasicMaterial({map:radial([[0,'#06192fe6'],[.32,'#04162ca6'],[.64,'#061b3345'],[1,'#07162b00']]),depthWrite:false,transparent:true})
function plane(g,material,x,y,z,w,h){
 return mesh(g,geom('plane',()=>new T.PlaneGeometry()),material,x,y,z,w,h,1)
}
function shadow(g,x,z,w,d,y=.018){
 return plane(g,ao,x,y,z,w,d).rotateX(-pi/2)
}
const brandBlue='#1f76d1'
const gold='#f5ab42',ivory='#fff4d9',dark='#19132a',ruby='#c60d30',pine='#026150',bulb='#fff3ad'
const room=group(lobby)
const counterReceiver=plane(world,new T.ShadowMaterial({opacity:.34,color:0x07172e,depthWrite:false}),0,1.049,0,30,1.6)
counterReceiver.rotateX(-pi/2);counterReceiver.receiveShadow=true
const receiver=plane(world,new T.ShadowMaterial({opacity:.325,color:0x05162f,depthWrite:false}),0,.01,0,20,10)
receiver.rotateX(-pi/2);receiver.receiveShadow=true
// Cache the snacks in front of the animated guests, separately from the lobby.
const foreground=new T.Scene(),snacks=group(foreground)
foreground.name='snacks'
 studio(foreground)
 const snackShadow=plane(foreground,new T.ShadowMaterial({opacity:.34,color:0x06182e,depthWrite:false}),0,1.05,0,30,1.6)
 snackShadow.rotation.x=-pi/2;snackShadow.receiveShadow=true
function gift(g,x,z,r,col,ribbon){
 const p=group(g,x,0,z);p.rotation.y=x*3
 block(p,col,0,.4*r,0,r,.8*r,r)
 block(p,col,0,.8*r,0,r*1.07,.15*r,r*1.07)
 for(let j=0;j<2;j++){const b=group(p);b.rotation.y=j*pi/2
 block(b,ribbon,0,.45*r,0,.18*r,.91*r,1.09*r,'metal')
 if(j===0)bow(b,0,.919*r,0,.76*r,ribbon)
 }
 shadow(g,x,z,2*r,1.7*r)
}
function carpetMap(){
 const el=canvas(512),a=el.getContext('2d')
 a.fillStyle='#205b9a';a.fillRect(0,0,512,512)
 a.strokeStyle='#3873b0';a.lineWidth=2
 for(let x=0;x<=512;x+=128)for(let y=0;y<=512;y+=128){
 a.beginPath();a.moveTo(x,y-64);a.lineTo(x+64,y);a.lineTo(x,y+64);a.lineTo(x-64,y);a.closePath();a.stroke()
 a.strokeStyle='#4684c1';a.beginPath()
 a.moveTo(x-15,y);a.lineTo(x,y-15);a.lineTo(x+15,y);a.lineTo(x,y+15);a.closePath();a.stroke()
 a.fillStyle='#76a7d7';a.beginPath()
 for(let j=0;j<8;j++){const r=j%2?3:12;a.lineTo(x+r*cos(j*pi/4),y+r*sin(j*pi/4))}
 a.fill()
 }
 grain(a,27)
 const map=texture(el);map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshStandardMaterial({map,roughness:.98,envMapIntensity:.35})
}
const rug=carpetMap()
let W,H,aspect,rail,compact,unit
const depthAt=(f,h=0)=>(7.5-h)/(.5+(f-.5)*.56278)
const zAt=(f,h=0)=>12.99-depthAt(f,h)*(.8660254-(f-.5)*.32492)
const widthAt=f=>depthAt(f)*.64984*aspect
const signs=[1,2,3].map(n=>{
 const el=canvas(512,128),c=el.getContext('2d')
 c.fillStyle='#ffbe54';c.fillRect(0,0,512,128)
 c.fillStyle='#133f72';c.fillRect(4,4,504,120)
 c.textAlign='center';c.font='900 72px Arial';c.fillStyle='#fff4bc'
 c.shadowColor='#518bd0';c.shadowBlur=15
 c.fillText('ЗАЛ  0'+n,256,89)
 return new T.MeshBasicMaterial({map:texture(el)})
})
function buildRoom(){
 for(const layer of [room,snacks]){
 layer.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
 layer.clear()
 }
 const back=zAt(.297)
 receiver.position.z=zAt(.727)-5
 block(room,'#132d52',0,4,back-.28,80,8,.5)
 block(room,'#182c46',0,-.17,0,80,.3,28)
 for(let i=-16;i<=16;i++)for(let j=-4;j<=4;j++){
 block(room,(i+j)%2?'#182e48':'#264563',i*2,-.048,j*2,1.98,.08,1.98,'floor')
 }
 for(let i=-16;i<=16;i++){
 const x=i*1.73
 block(room,'#102b50',x,2.2,back,1.62,4.4,.13)
 for(const d of [-1,1])block(room,'#785039',x+d*.76,2,back+.08,.028,4,.02,'metal')
 if(i%2===0){
 block(room,gold,x,1.88,back+.16,.32,2.42,.18,'metal')
 block(room,bulb,x,1.88,back+.27,.14,2.21,.1,'lit')
 for(let k of [-1,1]){
 block(room,gold,x,1.88+k*1.036,back+.295,.416,.09,.16,'metal')
 block(room,gold,x,1.88+k*.917,back+.295,.344,.037,.16,'metal')
 }
 for(let j=0;j<4;j++)glow(room,x,1.1+j*.53,back+.39,1.5)
 }
 }
 for(const y of [.12,.26,3.54,3.75])block(room,gold,0,y,back+.17,70,.06,.12,'metal')
 for(let j=-1;j<=1;j++){
 const x=j*6.92
 block(room,'#1b4677',x,1.55,back+.32,3.42,3.1,.38)
 for(const d of [-1,1]){
 block(room,'#1b4c85',x+d*.73,1.39,back+.55,1.42,2.8,.14,'leather')
 const px=x+d*.75
 for(const sign of [-1,1])block(room,gold,px+sign*.523,1.34,back+.64,.018,2.33,.012,'metal')
 for(const y of [.178,2.486])block(room,gold,px,y,back+.64,1.047,.018,.012,'metal')
 for(let j=0;j<3;j++)block(room,'#ad753a',x+d*(1.67+.091*j),1.5,back+.46,.042,3.05-.22*j,.11,'metal')
 for(const y of [.33,2.31])star(room,gold,px,y,back+.643,.068)
 block(room,'#102947',px,1.617,back+.64,.561,.76,.052)
 block(room,gold,px,1.617,back+.676,.501,.704,.021,'metal')
 block(room,'#173f66',px,1.617,back+.691,.442,.641,.01,'enamel')
 block(room,gold,px,1.617,back+.71,.447,.026,.015,'metal')
 block(room,gold,x+d*.19,1.43,back+.7,.055,.65,.1,'metal')
 block(room,gold,x+d*1.55,1.47,back+.6,.054,2.97,.1,'metal')
 }
 block(room,gold,x,2.94,back+.6,3.15,.07,.07,'metal')
 plane(room,signs[j+1],x,2.52,back+.68,1.53,.39)
 star(room,gold,x,3.32,back+.59,.28)
 }
 for(let i=-68;i<=68;i++){
 let x=i*.225,y=3.82-.5*cos(x*1.09)
 ball(room,pine,x,y,back+.95,.23,.145,.186)
 for(let j=0;j<3;j++)branch(room,x,y,back+.946,i*.5+j*2,.24+.4*sin(i+j),.39)
 if(i%14===7)bow(room,x,y-.086,back+1.273,.66,brandBlue)
 if(i%2===0){
 ball(room,bulb,x,y-.14,back+1.2,.063,.063,.063,'lit')
 glow(room,x,y-.14,back+1.27,.68)
 }else ball(room,i%3?brandBlue:gold,x,y-.29,back+1.08,.115,.14,.115,'metal')
 }
 rug.map.repeat.set(rail*.62,5)
 plane(room,rug,0,.002,0,rail*2,18).rotateX(-pi/2)
 for(let d of [-1,1]){
 for(let i=-21;i<21;i++){
 const patch=block(room,gold,d*(rail-.102),.013,i*.35,.063,.008,.063,'metal')
 patch.rotation.y=pi/4
 }
 for(let k of [.03,.171])block(room,gold,d*(rail-k),.008,0,k<.1?.055:.023,.01,18,'metal')
 const x=d*(rail+.19)
 for(let j=0;j<5;j++){
 const z=back+1.22+j*2.35
 cyl(room,gold,x,.56,z,.055,1,.84,'metal')
 cyl(room,gold,x,.062,z,.246,.12,.6,'metal')
 cyl(room,gold,x,.99,z,.098,.16,.9,'metal')
 cyl(room,'#172e4b',x,.51,z,.062,.56,1,'leather')
 for(const y of [.196,.245,.768,.812,.942,1.062])cyl(room,gold,x,y,z,y<.9?.083:.126,.027,1,'metal')
 ball(room,gold,x,.189,z,.105,.094,.105,'metal')
 ball(room,gold,x,1.19,z,.155,.155,.155,'metal')
 shadow(room,x,z,.88,.69)
 if(j<4)tube(room,mat('#2364ac','velvet'),[[0,1,0],[0,.63,1.175],[0,1,2.35]],.059).position.set(x,0,z)
 }
 const tx=Math.min(rail+2.31,widthAt(.5)*.389)
 pineTree(room,d*tx,zAt(.5),Math.min(.878,tx*.186))

 }
 const bar=group(room,0,0,zAt(.811,1))
 block(bar,'#112f54',0,.43,0,40,.98,1.58)
 block(bar,'#ffffff',0,.97,0,40,.15,1.65,'wood')
 for(let z of [-.64,.64])block(bar,'#b67349',0,1.047,z,40,.006,.02,'metal')
 for(let z of [-.78,.78])block(bar,gold,0,.999,z,40,.1,.095,'metal')
 for(let i=-80;i<=80;i++)block(bar,'#2866a1',i*.19,.39,.79,.07,.96,.04)
 block(bar,bulb,0,.86,.801,40,.04,.05,'lit')
 snacks.position.copy(bar.position)
 counterReceiver.position.z=bar.position.z
 if(aspect>.85)for(const d of [-1,1]){
 const x=d*widthAt(.81)*(compact?.33:.305)
 const scale=compact?.76:.91
 const prop=product(snacks,d<0?0:1)
 prop.position.set(x,1.05+.7*scale,-.03);prop.scale.setScalar(scale)
 shadow(bar,x,0,2.1*scale,1.1*scale,1.052)
 if(aspect>1.3){
 const other=product(snacks,d<0?1:0)
 other.position.set(x*1.24,1.52,.04);other.scale.setScalar(.65)
 shadow(bar,x*1.24,0,1.3,.96,1.052)
 }
 }
 for(let sign of [-1,1]){
 const light=new T.PointLight(0xff9a38,13,6)
 light.position.set(sign*3.46,2,back+1.3);room.add(light)
 }
 batch(room);batch(snacks);shaded(snacks)
 snackShadow.position.z=bar.position.z
 shaded(room)
 // Let the carpet receive light without shadowing the tiles underneath.
 room.traverse(o=>{if(o.material===rug)o.castShadow=false})
 for(const [layer,target] of [[lobby,$('#set')],[foreground,$('#counter')]]){
 target.width=scene.width;target.height=scene.height
 if(layer===foreground&&!snacks.children.length)continue
 renderer.render(layer,camera)
 target.getContext('2d').drawImage(scene,0,0)
 }
}
