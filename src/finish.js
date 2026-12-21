// Maps are built once. Fixed seeds keep materials stable across resizes.
function randomSource(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function repeatMap(el,x=1,y=1){
 const map=texture(el)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(x,y)
 return map
}
function grain(ctx,amount,seed=42){
 const rand=randomSource(seed)
 const data=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height)
 for(let i=0;i<data.data.length;i+=4){
 const n=(rand()+rand()-1)*amount
 for(let c=0;c<3;c++)data.data[i+c]+=n
 }
 ctx.putImageData(data,0,0)
}
function surfaces(){
 const el=canvas(256),c=el.getContext('2d')
 c.fillStyle='#eee';c.fillRect(0,0,256,256)
 for(let y=0;y<=256;y+=16)for(let x=0;x<=256;x+=16){
 c.lineWidth=7;c.lineCap='round';c.strokeStyle='#acacac'
 c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x,y+5);c.lineTo(x+6,y-6);c.stroke()
 c.lineWidth=5;c.strokeStyle='#fff'
 c.beginPath();c.moveTo(x-5,y-7);c.lineTo(x,y+2);c.lineTo(x+5,y-7);c.stroke()
 }
 grain(c,22)
 const knit=repeatMap(el,3,1.7)
 const wood=canvas(1024,256),w=wood.getContext('2d'),rand=randomSource(490)
 w.fillStyle='#672d23';w.fillRect(0,0,1024,256)
 for(let j=0;j<800;j++){
 const y=rand()*256
 w.strokeStyle=j%3?'rgba(234,139,65,.09)':'rgba(31,9,24,.24)'
 w.lineWidth=.2+rand()*2.2;w.beginPath()
 for(let x=0;x<=1024;x+=4)w.lineTo(x,y+4*sin(y*.13+2*pi*x/1024)+1.2*sin(12*pi*x/1024+y*.31))
 w.stroke()
 }
 grain(w,13)
 const walnut=repeatMap(wood,4,1)
 const stone=canvas(256),q=stone.getContext('2d')
 q.fillStyle='#eee';q.fillRect(0,0,256,256);grain(q,65)
 for(let i=0;i<1200;i++){
 q.fillStyle=i%2?'#ffffff66':'#29242733'
 q.fillRect(rand()*256,rand()*256,rand()*3,rand()*2)
 }
 const fleck=repeatMap(stone)
 const env=canvas(512,256),a=env.getContext('2d')
 const g=a.createLinearGradient(0,0,0,256)
 for(const [at,color] of [[0,'#908389'],[.32,'#443451'],[.53,'#11112c'],[.55,'#8e4839'],[1,'#291729']])g.addColorStop(at,color)
 a.fillStyle=g;a.fillRect(0,0,512,256)
 for(let j=0;j<12;j++){
 a.fillStyle=['#fff1c8','#f78941','#aecaff','#fffbee'][j%4]
 a.fillRect(6+j*43,60+21*sin(j),j%3?6:23,73)
 }
 a.fillStyle='#ffebc4';a.fillRect(0,31,512,15);a.fillRect(0,128,512,4)
 const sky=texture(env);sky.mapping=T.EquirectangularReflectionMapping
 return {knit,walnut,fleck,sky}
}
function applyFinish(color,kind){
 if(kind==='lit')return new T.MeshBasicMaterial({color})
 const {knit,walnut,fleck}=maps
 const styles={
 metal:{roughness:.245,metalness:.8,envMapIntensity:2.55},
 enamel:{roughness:.22,metalness:.12,envMapIntensity:1.55},
 wood:{map:walnut,roughness:.32,metalness:.04,envMapIntensity:.85},
 floor:{map:fleck,roughness:.29,metalness:.18,envMapIntensity:.9},
 knit:{map:knit,bumpMap:knit,bumpScale:.0018,roughness:.94},
 velvet:{map:fleck,roughness:.94},
 leather:{map:fleck,roughness:.42},
 skin:{roughness:.64,envMapIntensity:.55},
 eye:{roughness:.13,envMapIntensity:1.6}
 }
 return new T.MeshStandardMaterial({color,roughness:.66,envMapIntensity:.64,...styles[kind]})
}
function shadowRig(s,span,res){
 const key=light(s,0xffddb4,2.6,-5,9,4)
 key.castShadow=true
 const sh=key.shadow
 sh.mapSize.set(res,res)
 Object.assign(sh.camera,{left:-span,right:span,top:span,bottom:-span,near:.2,far:32})
 sh.camera.updateProjectionMatrix()
 sh.bias=-.00032;sh.normalBias=.018
}
function shaded(g){
 g.traverse(m=>{
 if(!m.isMesh||!m.material.isMeshStandardMaterial)return
 m.castShadow=true;m.receiveShadow=true
 })
}
// Cluster of tapered fir sprays. Each bough has three rows of needles.
function firBranch(){
 return geom('fir',()=>{
 const pts=[],colors=[],rand=randomSource(11)
 function tri(a,b,c,k){
 pts.push(...a,...b,...c)
 for(let n=0;n<3;n++)colors.push(.58*k,.95*k,.79*k)
 }
 for(let i=0;i<13;i++)for(const d of [-1,1]){
 const z=i*.069,h=.19*(1-z),r=(.31-.195*z)*(.84+.32*rand())
 const tip=[r*d,h+.06+rand()*.07,z+.21]
 tri([0,h,z],tip,[d*.01,h-.04,z+.26],.64+rand()*.36)
 tri([0,h,z],tip,[d*.014,h+.07,z+.25],.97+rand()*.31)
 tri([d*.06,h,z],[d*r*.64,h+.21,z+.2],[0,h,z+.19],.83+rand()*.4)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 return geo
 })
}
function branch(g,x,y,z,yaw,pitch,size){
 const b=mesh(g,firBranch(),firFinish,x,y,z,size,size,size)
 b.rotation.order='YXZ';b.rotation.y=yaw;b.rotation.x=pitch
}
function bow(g,x,y,z,size,color){
 const knot=group(g,x,y,z);knot.scale.setScalar(size)
 for(const d of [-1,1]){
 tube(knot,color,[[0,0,0],[.28*d,.29,.03],[.46*d,.25,.016],[.43*d,.06,0],[0,0,0]],.069)
 ball(knot,color,.26*d,-.056,.03,.287,.056,.091).rotateZ(-.32*d)
 }
 ball(knot,color,0,.044,.09,.118,.123,.119,'metal')
}
function pineTree(g,x,z,size){
 const p=group(g,x,0,z),rand=randomSource(x>0?82:212)
 p.scale.setScalar(size)
 const facingCamera=Math.atan2(camera.position.x-x,camera.position.z-z)
 shadow(p,0,0,4.7,3.8)
 cyl(p,'#49362e',0,.47,0,.165,.94)
 for(let j=0;j<10;j++){
 const y=.44+.391*j,r=1.255-.114*j,n=19-j
 cyl(p,'#033f36',0,y+.455,0,r*.79,1.24,.082)
 for(let i=0;i<n;i++){
 const a=i*2*pi/n+j*.71
 const b=.25*r
 branch(p,sin(a)*b,y+.36+rand()*.12,cos(a)*b,a,.37+rand()*.26,.78*r+.146)
 }
 if(j%2===0)for(let i=0;i<13;i++){
 const a=facingCamera+(i/12-.5)*pi+.16*sin(j*1.14),dy=.23+.144*cos(a*4+j*.44),q=r+.086-dy*.21
 const X=q*sin(a),Z=q*cos(a),Y=y+dy
 if(i%3===1){
 const b=.095+rand()*.057
 ball(p,(i+j)%4===1?'#e80a24':gold,X,Y-.1,Z,b,b,b,'metal')
 cyl(p,gold,X,Y+b-.09,Z,.042,.054,1,'metal')
 }else{
 ball(p,bulb,X,Y,Z,.043,.043,.043,'lit')
 glow(p,X,Y,Z+.066,.64)
 }
 }
 if(j===3||j===5||j===7){
 const a=facingCamera-.89+.22*sin(j),q=r+.115
 const X=q*sin(a),Z=q*cos(a),Y=y+.21
 const color=j===5?gold:'#e80a24'
 ball(p,color,X,Y,Z,.109,.109,.109,'metal')
 cyl(p,gold,X,Y+.114,Z,.034,.043,1,'metal')
 const lx=X+.122,ly=Y+.11,lz=Z+.028
 ball(p,bulb,lx,ly,lz,.035,.035,.035,'lit')
 glow(p,lx,ly,lz+.045,.49)
 }
 }
 const topper=star(p,'#ffc252',0,4.47,0,.4)
 topper.rotateX(-.4);glow(p,0,4.51,.19,1.34)
 gift(p,-.64,1,.7,ruby,gold);gift(p,.55,.95,.8,'#1c697c',ivory);gift(p,.08,1.4,.51,gold,ruby)
}
