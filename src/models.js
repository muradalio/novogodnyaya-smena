function product(g,id){
 const p=group(g)
 if(id===0){
 const bucket=group(p,0,-.14,0)
 const badge=group(bucket,0,-.024,.472)
 badge.rotation.x=-.135
 ball(badge,gold,0,0,0,.255,.248,.041,'metal')
 ball(badge,'#9b0622',0,0,.023,.228,.221,.042,'enamel')
 star(badge,ivory,0,0,.071,.168)
 ring(bucket,gold,0,-.439,0,.405,.016)
 ring(bucket,gold,0,.435,0,.523,.015)
 cyl(bucket,ivory,0,0,0,.395,1,1.34)
 for(let i=0;i<8;i++){
 const shape=geom('stripe',()=>new T.CylinderGeometry(.534,.399,1,8,1,true,0,.435))
 mesh(bucket,shape,ruby,0,0,0).rotation.y=i*pi/4-.18
 }
 ring(bucket,ivory,0,.495,0,.528,.038)
 ring(bucket,ivory,0,-.49,0,.396,.023)
 for(let j=0;j<3;j++){
 let n=18-j*6,r=.443-j*.166
 for(let i=0;i<n;i++){
 let a=i*2*pi/n+j,x=sin(a)*r,z=cos(a)*r,h=.52+j*.116+.056*sin(i*8)
 const kernel=geom('kernel',()=>{
 const shape=new T.SphereGeometry(1,14,10),pos=shape.attributes.position
 for(let k=0;k<pos.count;k++){
 const px=pos.getX(k),py=pos.getY(k),pz=pos.getZ(k)
 const s=1+.22*sin(4*px+1)*cos(5*py+.8)*sin(4*pz)+.11*sin(6*py)*cos(6*pz)
 pos.setXYZ(k,px*s,py*s,pz*s)
 }
 shape.computeVertexNormals();return shape
 })
 const puff=mesh(bucket,kernel,['#ffd677','#ffe398','#fff1b1','#ffc85a'][i%4],x,h,z,.122,.129,.125)
 puff.rotation.set(i,j+i*.7,j*2.7)
 ball(bucket,'#fff2bd',x+.046,h+.078,z,.071)
 }
 }
 }else if(id===1){
 cyl(p,'#1174c7',0,-.19,0,.32,1,1.36,'enamel')
 for(let j=0;j<3;j++)ring(p,ivory,0,-.59+j*.045,0,.333+j*.005,.009)
 ring(p,'#6acce9',0,.218,0,.427,.022)
 cyl(p,ivory,0,.415,0,.392,.052,.96)
 ring(p,'#e0e5e9',0,.433,0,.32,.021)
 ring(p,'#bbc7df',.094,.447,0,.085,.016)
 ring(p,'#5adfff',0,-.665,0,.318,.028)
 cyl(p,ivory,0,.346,0,.48,.12,.91)
 ring(p,ivory,0,.31,0,.46,.046)
 const straw=tube(p,ruby,[[.09,.39,0],[.18,.79,0],[.48,.9,0]],.056)
 const path=straw.geometry.parameters.path
 for(let j=0;j<5;j++){
 const u=.18+j*.101
 const band=cyl(p,ivory,0,0,0,.057,.025)
 band.position.copy(path.getPointAt(u))
 band.quaternion.setFromUnitVectors(v(0,1,0),path.getTangentAt(u))
 }
 star(p,ivory,0,-.118,.391,.215).rotateX(-.11)
 }else if(id===2){
 p.rotation.z=.49
 for(let j of [-1,1]){
 const b=group(p,0,-.034,j*.19)
 ball(b,'#df7621',0,0,0,.83,.3,.205)
 ball(b,'#ffb74b',0,.055,0,.804,.274,.204)
 for(let i=0;i<13;i++){
 const x=.618*sin(i*2.39),y=.24*Math.sqrt(1-x*x/.65)+.057
 ball(b,ivory,x,y,j*.113,.034,.012,.014).rotateY(i*.78)
 }
 }
 ball(p,'#ac2720',0,.142,0,.924,.187,.178)
 tube(p,'#ffdf23',Array.from({length:15},(_,i)=>[-.676+i*.096,.319,.103*sin(i*1.6)]),.034)
 p.rotation.x=.58
 }else{
 const ticket=geom('ticket',()=>{
 const s=new T.Shape()
 s.moveTo(-.77,-.44);s.lineTo(.77,-.44);s.lineTo(.77,-.14);s.absarc(.77,0,.14,-pi/2,-1.5*pi,true)
 s.lineTo(.77,.44);s.lineTo(-.77,.44);s.lineTo(-.77,.14);s.absarc(-.77,0,.14,pi/2,-pi/2,true);s.closePath()
 return new T.ExtrudeGeometry(s,{depth:.097,bevelThickness:.03,bevelSize:.034,bevelSegments:4})
 })
 mesh(p,ticket,'#ffbd30',0,0,0,1,1,1,'metal')
 for(const d of [-1,1]){
 block(p,'#a74215',0,d*.362,.141,1.377,.019,.012)
 if(d===1)for(let i=0;i<3;i++)block(p,'#a74215',.556,.154*(i-1),.141,.186,.033,.016)
 }
 star(p,'#af3917',-.153,0,.137,.314)
 for(let i=-2;i<=2;i++)block(p,'#af5714',.349,i*.174,.138,.041,.117,.02)
 p.rotation.z=.31;p.rotation.x=-.19
 }
 return p
}
function icons(){
 const stage=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,12)
 studio(stage);cam.position.set(.56,1.36,5);cam.lookAt(0,0,0)
 renderer.setSize(256,256,false)
 return names.map((_,i)=>{
 const m=product(stage,i)
 if(i===2)m.rotation.x=.88
 renderer.render(stage,cam)
 const el=canvas(256);el.getContext('2d').drawImage(scene,0,0)
 stage.remove(m);return el
 })
}
const food=icons()
const buttons=names.map((name,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<i>'+(i+1)+'</i><img alt="" draggable="false" src="'+food[i].toDataURL()+'">'+name
 $('#keys').append(b);b.onclick=()=>serve(i)
 return b
})

// The silhouettes, faces and outfits stay independent of lane and order.
const cast=[
 {hat:'pom',hairdo:'tuft',outfit:'puffer',coat:'#008b89',trim:'#ffcc28',hair:'#783729',skin:'#ffba88',freckles:true,eyes:'#286052',size:.94,face:[1.03,.96],height:3.02},
 {hat:'beret',hairdo:'bob',outfit:'coat',coat:'#c81751',trim:'#ffe1b0',hair:'#502039',skin:'#ffcab2',glasses:'#72274d',eyes:'#45273a',lashes:true,face:[.94,1.04],height:2.84},
 {hat:'ushanka',hairdo:'short',outfit:'parka',coat:'#3252aa',trim:'#e2b383',hair:'#653021',skin:'#ffd0a8',beard:true,moustache:true,wide:true,eyes:'#314968',face:[1.05,1],height:2.73},
 {hat:'muffs',hairdo:'braids',outfit:'knit',coat:'#f88a16',trim:'#008783',hair:'#b6471c',skin:'#ffbd95',eyes:'#387050',lashes:true,freckles:true,size:.93,face:[.98,1],height:2.65},
 {hat:'cap',hairdo:'short',outfit:'varsity',coat:'#482895',trim:'#fff1d2',hair:'#321f31',skin:'#ffbf90',brows:true,eyes:'#412637',face:[.93,1.05],height:2.73},
 {hat:'bun',hairdo:'waves',outfit:'coat',coat:'#765097',trim:'#ffb2b6',hair:'#c6bccc',skin:'#ffc3a0',glasses:'#542a42',smallEyes:true,wide:true,face:[1,.96],height:2.92},
 {hat:'flat',hairdo:'short',outfit:'jacket',coat:'#6f3727',trim:'#edac2f',hair:'#b6b2b6',skin:'#ffbb8e',moustache:true,smallEyes:true,wide:true,face:[1.03,1.02],height:2.64},
 {hat:'cat',hairdo:'tails',outfit:'puffer',coat:'#e865a1',trim:'#ffd8ed',hair:'#ec9a3e',skin:'#ffd1ab',eyes:'#325d96',lashes:true,size:.88,face:[1.04,.98],height:2.99},
 {hat:'headphones',hairdo:'curls',outfit:'hoodie',coat:'#287155',trim:'#f2f082',hair:'#482026',skin:'#ffbc90',freckles:true,eyes:'#65421b',face:[.94,1.04],height:2.78},
 {hat:'band',hairdo:'waves',outfit:'knit',coat:'#e8f4ff',trim:'#2266b0',hair:'#8b382b',skin:'#ffd1b4',eyes:'#21579b',lashes:true,brows:true,face:[.98,1.02],height:2.71}
]
const uniform={hat:'santa',hairdo:'short',outfit:'coat',coat:ruby,trim:ivory,hair:'#412131',skin:'#ffd0a8',face:[1,1]}
const sides=[-1,1]
function clothing(body,person){
 const {outfit}=person
 const coat=mat(person.coat,outfit==='jacket'?'leather':outfit==='knit'||outfit==='hoodie'?'knit':'velvet')
 const trim=mat(person.trim,'knit')
 const coatBody=group(body)
 coatBody.scale.x=person.wide?1.13:1
 const long=outfit==='coat'||outfit==='parka'
 if(outfit==='puffer'){
 for(let j=0;j<3;j++)ball(coatBody,coat,0,.62+.235*j,0,.497-j*.015,.223,.416)
 }else if(long){
 cyl(coatBody,coat,0,.83,0,.528,.82,.74).scale.z*=.81
 ring(coatBody,coat,0,.445,0,.488,.052).scale.z*=.805
 }else{
 ball(coatBody,coat,0,.902,0,.477,.539,.387)
 ring(coatBody,outfit==='varsity'?trim:coat,0,.594,0,.357,.066).scale.z*=.82
 }
 if(outfit==='coat'){
 for(const d of sides){
 ball(coatBody,trim,d*.152,1.103,.331,.117,.235,.058).rotateZ(-d*.54)
 for(let j=0;j<2;j++)ball(coatBody,gold,d*.127,.598+j*.187,.397,.042,.042,.03,'metal')
 }
 }else if(outfit==='knit'){
 for(const y of [.743,.969])ring(coatBody,trim,0,y,0,.445,.035).scale.z*=.82
 for(let j=-2;j<=2;j++)block(coatBody,trim,j*.15,.856,.397-j*j*.022,.088,.088,.029).rotateZ(pi/4)
 }else if(outfit==='hoodie'){
 ball(coatBody,coat,0,1.192,-.12,.62,.27,.54)
 for(const d of sides)tube(coatBody,trim,[[.13*d,1.23,.373],[.101*d,.991,.391],[.12*d,.876,.406]],.019)
 ball(coatBody,coat,0,.691,.34,.29,.12,.064)
 }else{
 block(coatBody,dark,0,.871,.399,.028,.623,.026)
 if(outfit==='varsity')star(coatBody,gold,.219,.965,.35,.113)
 else if(outfit==='parka'||outfit==='jacket'){
 for(const d of sides)ball(coatBody,trim,d*.283,.727,.331,.124,.038,.045).rotateZ(.69*d)
 }
 for(let j=0;j<3;j++)ball(coatBody,gold,0,.672+j*.162,.413,.033,.036,.027,'metal')
 }
 if(outfit==='parka'||outfit==='jacket'){
 for(let j=0;j<18;j++)ball(coatBody,trim,.447*cos(j*pi/9),1.205,.416*sin(j*pi/9),.121)
 }else if(outfit!=='coat'){
 ring(coatBody,trim,0,1.249,0,.413,outfit==='varsity'?.061:.119)
 if(!['hoodie','varsity'].includes(outfit)){
 const tail=group(coatBody,.24,1.195,.372);tail.rotation.z=.3
 ball(tail,trim,0,-.175,0,.104,.255,.075)
 block(tail,coat,0,-.309,.065,.165,.04,.021)
 }
 }else if(person.glasses)ball(coatBody,gold,0,1.084,.404,.061,.061,.035,'metal')
 if(outfit==='puffer'||outfit==='parka'||outfit==='hoodie'){
 for(const d of sides){
 const x=.282*d
 const pocket=group(coatBody,x,.705,.337)
 pocket.rotation.y=d*.45;pocket.rotation.z=-d*.48
 block(pocket,person.coat,0,0,0,.063,.17,.035)
 for(let i=0;i<5;i++)block(pocket,person.trim,0,.033*i-.07,.023,.011,.018,.012)
 }
 }
 if(outfit==='coat'){
 for(const d of sides)tube(coatBody,trim,[[.393*d,.528,.288],[.343*d,.623,.312],[.3*d,.695,.324]],.014)
 }
 if(outfit==='knit'){
 for(let j=-5;j<=5;j++){
 const a=j*.179
 ball(coatBody,trim,.458*sin(a),.674,.37*cos(a),.016)
 }
 }
 batch(coatBody)
}
function hairStyle(g,{hat,hair,hairdo,trim}){
 const fitted=['flat','cap','cat','ushanka'].includes(hat)
 ball(g,hair,0,.076,-.073,fitted?.652:.682,fitted?.494:.643,.623)
 for(const d of sides){
 ball(g,hair,.533*d,.206,.294,.134,.26,.145)
 if(hairdo==='bob'){
 ball(g,hair,d*.563,-.105,-.069,.191,.532,.429)
 ball(g,hair,d*.572,-.43,-.072,.19,.167,.394)
 }else if(hairdo==='braids'||hairdo==='tails'){
 const long=hairdo==='braids'
 for(let i=0;i<(long?5:3);i++){
 const r=long?.14-i*.012:.201-i*.028
 ball(g,hair,d*(.603+.036*(i%2)+(!long?.09:0)),-.24-i*.121,long?.239:-.12,r,.148,r)
 }
 ball(g,trim,d*(long?.61:.66),long?-.755:-.156,long?.24:-.128,.104,.067,.117)
 }else if(hairdo==='waves'){
 for(let j=0;j<5;j++)ball(g,hair,d*(.49+.084*sin(j)),.232-j*.179,-.038,.209,.204,.328)
 }
 }
 if(hairdo==='curls'){
 for(let j=0;j<9;j++)ball(g,hair,.56*sin((j-4)*.36),.364+.062*cos(j*2.7),.553*cos((j-4)*.36),.171)
 }else if(['waves','bob','tails','braids'].includes(hairdo)){
 for(let i=0;i<3;i++)ball(g,hair,-.304+.198*i,.312+.054*i,fitted?.451:.502,.207,.111,.118).rotateZ(.53)
 ball(g,hair,.373,.351,fitted?.36:.422,.236,.127,.158).rotateZ(-.69)
 }else if(hairdo==='tuft'){
 for(let j=0;j<3;j++)ball(g,hair,-.32+j*.203,.289,.548,.166,.136,.096).rotateZ(.63)
 }
}
function headwear(g,person){
 const {hat,hair}=person
 const coat=mat(person.coat,['cap','flat'].includes(hat)?'velvet':'knit')
 const trim=mat(person.trim,'knit')
 const cap=group(g,0,.326,0)
 if(hat==='pom'||hat==='santa'||hat==='cat'){
 cap.rotation.z=hat==='cat'?.067:-.062
 ball(cap,coat,0,.045,-.043,.693,.556,.687)
 ring(cap,hat==='santa'?ivory:coat,0,.023,0,.618,.134)
 if(hat==='pom'){
 for(let j=0;j<32;j++)ball(cap,coat,.717*sin(j*pi/16),.028,.717*cos(j*pi/16),.071,.108,.071)
 ring(cap,trim,0,.186,-.043,.682,.036)
 for(let j=0;j<20;j++){
 const a=pi*j/10
 ball(cap,trim,.598*sin(a),.306,-.043+.598*cos(a),.039,.044,.039)
 }
 const patch=group(cap,.292,.014,.672)
 patch.rotation.y=.402
 block(patch,'#783422',0,0,0,.176,.162,.065)
 star(patch,gold,0,0,.039,.065)
 ball(cap,trim,0,.67,-.079,.176)
 for(let j=0;j<9;j++)ball(cap,trim,sin(j*2.7)*.127,.67+cos(j*2.7)*.106,sin(j*4)*.101-.075,.081)
 }else if(hat==='cat'){
 for(const d of sides){
 const ear=group(cap,d*.45,.45,0);ear.rotation.z=-d*.35
 cyl(ear,coat,0,0,0,.242,.556,.06)
 cyl(ear,trim,0,.009,.106,.143,.342,.04).rotateX(-.405)
 }
 ball(cap,trim,0,.056,.754,.06,.04,.03)
 }else{
 ball(cap,ruby,-.36,.452,0,.417,.235,.273).rotation.z=.15
 ball(cap,ivory,-.719,.294,.057,.185)
 }
 }else if(hat==='beret'){
 cap.rotation.z=-.215
 ball(cap,coat,.062,.198,-.053,.759,.332,.743)
 ring(cap,coat,0,.036,-.018,.604,.102)
 ball(cap,coat,.105,.515,-.036,.084,.093,.076)
 star(cap,gold,-.386,.18,.61,.104)
 }else if(hat==='ushanka'){
 cyl(cap,coat,0,.127,0,.661,.444,.95)
 ball(cap,coat,0,.311,0,.627,.158,.641)
 for(const d of sides)ball(cap,trim,.635*d,-.22,.014,.161,.405,.326)
 ball(cap,trim,0,.075,.471,.639,.216,.224)
 star(cap,gold,0,.09,.695,.101)
 }else if(hat==='muffs'||hat==='headphones'){
 tube(cap,hat==='muffs'?trim:dark,[[-.679,-.39,0],[-.653,.063,0],[0,.422,0],[.653,.063,0],[.679,-.39,0]],.064)
 for(const d of sides){
 ball(cap,trim,.669*d,-.372,.018,.167,.244,.234)
 if(hat==='headphones')ball(cap,dark,.721*d,-.372,.062,.133,.195,.214)
 }
 }else if(hat==='cap'||hat==='flat'){
 const flat=hat==='flat'
 cap.rotation.z=flat?.057:-.125
 ball(cap,coat,0,.091,flat?.055:-.012,.703,flat?.262:.424,.713)
 ball(cap,flat?coat:trim,0,-.018,.531,.57,.057,.387).rotateX(.131)
 if(!flat)star(cap,trim,0,.174,.652,.116)
 }else if(hat==='bun'){
 ball(cap,hair,0,.428,-.119,.354,.288,.315)
 ring(cap,trim,0,.301,-.1,.283,.052)
 }else if(hat==='band'){
 ring(cap,trim,0,.022,0,.595,.108)
 for(const d of sides)ball(cap,trim,d*.119,.056,.69,.147,.089,.073).rotateZ(d*.38)
 ball(cap,gold,0,.046,.734,.06)
 }
}
function actor(person){
 const {coat,trim,hair,skin,glasses,moustache,beard,smallEyes,lashes,outfit}=person
 const root=group(world),body=group(root),head=group(body,0,1.825,0),fixed=group(head)
 head.scale.set(person.face[0],person.face[1],1)
 const boots=outfit==='parka'||outfit==='coat'?'#673337':'#261e37'
 const arms=[],legs=[],eyes=[],feet=[],knees=[],elbows=[]
 shadow(root,0,.025,1.82,.95,.023)
 for(const j of sides){
 const leg=group(root,j*.195,.592,0);legs.push(leg)
 const denim=mat(outfit==='knit'?'#433259':'#233660','velvet')
 ball(leg,denim,0,-.113,0,.125,.203,.13)
 const knee=group(leg,0,-.235,0);knees.push(knee)
 cyl(knee,denim,0,-.094,0,.115,.213,1.07)
 const foot=group(knee,0,-.235,0);feet.push(foot)
 const leather=mat(boots,'leather')
 ball(foot,leather,0,0,.05,.172,.143,.248)
 ball(foot,outfit==='varsity'?ivory:'#984e38',0,-.069,.056,.18,.068,.25)
 cyl(foot,leather,0,.062,0,.148,.122)
 for(let k=0;k<2;k++)ball(foot,trim,0,.098-k*.042,.186+k*.05,.081,.017,.024)
 batch(foot)
 const arm=group(body,j*(person.wide?.408:.36),1.133,0);arms.push(arm)
 const fabric=mat(outfit==='varsity'?trim:coat,outfit==='jacket'?'leather':'knit')
 ball(arm,fabric,0,-.136,0,.158,.233,.164)
 const elbow=group(arm,0,-.281,0);elbows.push(elbow)
 ball(elbow,fabric,0,-.074,0,.152,.182,.153)
 cyl(elbow,outfit==='varsity'?coat:trim,0,-.187,0,.145,.084)
 ball(elbow,leather,0,-.305,.03,.139,.156,.141)
 ball(elbow,leather,-j*.098,-.278,.105,.07)
 batch(elbow)
 }
 clothing(body,person)
 hairStyle(fixed,person)
 ball(fixed,skin,0,-.017,.086,.636,.568,.569,'skin')
 const spacing=glasses?.222:person.freckles?.266:.239
 for(const d of sides){
 ball(fixed,skin,d*.614,-.038,.052,.115,.155,.137)
 const eye=group(head,d*spacing,-.04,.608);eyes.push(eye)
 const r=smallEyes?.055:lashes?.085:.068
 ball(eye,person.eyes||dark,0,0,0,r,r*1.27,.048,'eye')
 ball(eye,dark,0,.006,.031,r*.65,r*.93,.023,'eye')
 ball(eye,ivory,-.013,.044,.052,r*.32,r*.32,r*.32,'lit')
 if(lashes)ball(eye,dark,d*.068,.048,.009,.014,.049,.016).rotateZ(-d*.78)
 if(glasses){
 ring(fixed,mat(glasses,'enamel'),d*spacing,-.043,.682,.174,.022).rotation.x=0
 tube(fixed,glasses,[[d*.39,-.017,.677],[d*.546,.007,.443],[d*.621,.005,.157]],.02)
 }
 if(!beard)ball(fixed,'#ef8375',d*.368,-.162,.531,.106,.051,.023).rotateY(d*.63)
 if(person.freckles)for(let k=0;k<3;k++){
 const x=.289+k*.065
 ball(fixed,'#a04e37',d*x,-.128-.044*(k%2),.605-.052*k,.017)
 }
 const bold=person.brows||moustache
 const brow=ball(fixed,hair,d*spacing,glasses?.175:.125,.602,bold?.121:.09,bold?.038:.024,.024)
 brow.rotation.z=d*(person.brows?.206:-.113)
 }
 if(glasses)tube(fixed,glasses,[[-.055,-.036,.685],[0,-.012,.692],[.055,-.036,.685]],.019)
 if(beard){
 ball(fixed,hair,0,-.309,.186,.586,.362,.465)
 for(const d of sides)ball(fixed,hair,.477*d,-.248,.242,.138,.273,.211).rotateZ(-d*.435)
 }
 if(moustache)for(const d of sides)ball(fixed,hair,.127*d,-.182,.668,.164,.071,.066).rotateZ(-d*.29)
 ball(fixed,skin,0,-.104,.651,moustache?.098:.064,moustache?.082:.057,.072)
 const y=moustache?-.27:-.217,z=beard?.665:moustache?.58:.619
 const width=person.freckles?.145:.108
 const mouth=tube(head,beard?ivory:'#742b39',[[-width,y,z],[0,y-(smallEyes?.025:.051),z-.011],[width,y,z]],.018)
 const smile=group(head)
 tube(smile,beard?ivory:'#792431',[[-.131,y+.018,z],[0,y-.064,z-.007],[.131,y+.018,z]],.022)
 smile.visible=false
 headwear(fixed,person)
 batch(fixed)
 shaded(root)
 // Tiny facial features and trim look cleaner without sub-pixel shadow acne.
 root.traverse(m=>{
 if(m.isMesh&&(m.geometry===shapes.get('bead')||m.geometry.type==='TorusGeometry'&&m.scale.x<.24))m.castShadow=false
 })
 root.visible=false
 return {root,body,head,arms,legs,knees,feet,elbows,eyes,mouth,smile}
}
const models=new Map(),host=actor(uniform)
function pose(a,time,walk,ok,phase=0,wait=0,reach=0){
 const cycle=2*pi*phase, sway=walk*sin(cycle)
 const bob=.017*sin(2.7*time)-walk*.023*cos(2*cycle)
 a.body.position.set(.03*sway,bob,0)
 a.body.rotation.y=.114*walk*cos(cycle)+.046*sin(time*1.72)
 a.body.rotation.z=.034*sway
 a.head.rotation.x=-.334+.025*sin(time*3.1)+.027*walk*cos(cycle*2)+reach*.19
 a.head.rotation.y=-a.body.rotation.y*.65+.135*sin(time*1.37)+wait*.21*sin(time*4)
 a.head.rotation.z=.047*sin(time*2.23)-.045*sway+.083*wait
 a.mouth.visible=!ok;a.smile.visible=ok
 a.eyes.forEach((eye,i)=>{
 const side=i?1:-1
 const blink=Math.min(1,Math.abs((time+1.32)%3.87-.22)*11)
 eye.scale.y=ok?.14:Math.max(.09,blink)
 // Keep the sole planted during stance. Solve the two equal leg segments at the knee.
 const u=(phase+i*.5)%1, swing=Math.max(0,-sin(u*2*pi))
 const forward=walk*.16*(u<.5?1-4*u:-cos((u-.5)*2*pi))
 const drop=.446-swing*walk*.115+.012*bob
 const bend=Math.acos(Math.min(1,Math.hypot(drop,forward)/.47))
 const thigh=-Math.atan2(forward,drop)-bend
 a.legs[i].position.y=drop+.135+swing*walk*.115
 a.legs[i].rotation.x=thigh
 a.knees[i].rotation.x=2*bend
 a.feet[i].rotation.x=-thigh-2*bend+.18*swing*walk
 const wave=i?wait:0
 a.arms[i].rotation.z=side*(.326+.03*sin(time*3)+wave*.47+reach*.19)
 a.arms[i].rotation.x=-.069+forward*2.38-reach*1.08-wave*1.51
 a.elbows[i].rotation.x=-.24-.19*swing*walk-.56*reach-wave*(.78+.23*sin(time*12))
 })
}

// A reusable model per lane lets several orders travel at once.
const parcels=new Map()
function handOver(a,x,z,scale,age){
 if(age<0||age>.32)return
 const key=a.lane*4+a.type
 if(!parcels.has(key)){
 const pivot=group(world)
 product(pivot,a.type)
 batch(pivot);shaded(pivot)
 parcels.set(key,pivot)
 }
 const obj=parcels.get(key),u=age/.32,k=u*u*(3-2*u)
 obj.visible=true
 obj.position.set(.35+(x-.35)*k,1.32+(scale*1.07-1.32)*k+sin(pi*u)*.29,
 zAt(.811,1)-.37+(z-zAt(.811,1)+.37+scale*.59)*k)
 obj.rotation.set(-.19-.21*sin(pi*u),.62*sin(pi*u)*Math.sign(x),-.27*cos(pi*u))
 obj.scale.setScalar(Math.min(.39,.62*scale)*Math.min(1,u*7,(1-u)*7))
}
