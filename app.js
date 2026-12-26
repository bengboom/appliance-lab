import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id), pi=Math.PI,V=(...a)=>new T.Vector3(...a), clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const icons={
wall:'M2 5h20v11H2z M5 12h14M8 18v2m4-2v3m4-3v2',tower:'M6 2h12v20H6zM9 6h6m-6 3h6m-3 4v1M8 19h8',central:'M2 5h20v14H2zM6 8h12v8H6zM8 10h8m-8 3h8',fridge:'M5 2h14v19H5zM5 10h14M8 5v2m0 6v4',heater:'M5 5q0-3 7-3t7 3v14q0 3-7 3t-7-3zM5 7h14M9 11h6m-4 4h2',washer:'M3 2h18v20H3zM3 7h18M6 4.5h3M17 4.5h1M17 14a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM7 14q2-2 5 0t5 0',hood:'M9 3h6v7l7 6v2H2v-2l7-6Z M5 14h14M7 21h10',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3q-2 1-2 3M12 17v.1',
cold:'M12 2v20M8 5l4 3 4-3M8 19l4-3 4 3M3 7l18 10M3 17 21 7M3 11l4-2-1-4M18 19l-1-4 4-2M3 13l4 2-1 4M18 5l-1 4 4 2',
heat:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
drop:'M12 2Q5 10 5 14a7 7 0 1 0 14 0Q19 10 12 2M9 14q0 3 3 3',
box:'M12 2 22 7v10l-10 5-10-5V7ZM2 7l10 5 10-5M12 12v10',
inner:'M3 7l9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5',slice:'M5 4h14v16H5zM12 2v20M12 9l5-5m-5 12 7-7m-4 11 4-4',
expand:'M8 3H3v5M3 3l6 6m7-6h5v5m0-5-6 6M3 16v5h5m-5 0 6-6m12 1v5h-5m5 0-6-6',
pause:'M8 5v14M16 5v14',play:'M6 3v18l14-9Z',rotate:'M3 12c0-7 18-7 18 0s-18 7-18 0M2 17l1-5 5 1M12 2v3m0 14v3',
plus:'M4 12h16M12 4v16',minus:'M4 12h16',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',tag:'M3 3h9l10 10-9 9L3 12zM8 8h.2',
mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 7v4',hand:'M10 12V4a2 2 0 0 1 4 0v6m0-2q4-2 4 2v2q4-2 3 4l-3 6H9l-7-8q1-3 4-1l4 3',list:'M4 5h.1M8 5h13M4 12h.1M8 12h13M4 19h.1M8 19h13',down:'M6 9l6 6 6-6',lab:'M8 2h8m-6 0v7L3 20q0 2 2 2h14q2 0 2-2L14 9V2M7 14h10'}
const icon=(k,n=19)=>k?'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>':''
const btn=(txt,f,ico='',on=false,title='')=>{let e=document.createElement('button');e.innerHTML=icon(ico)+txt;e.className=on?'on':'';e.onclick=f;if(title){e.title=title;e.setAttribute('aria-label',title)}return e}
const devs=['壁挂空调','立柜空调','中央空调','冰箱','热泵热水器','洗衣机','油烟机'],titles=['壁挂式空调','立柜式空调','多联式中央空调','风冷冰箱','热泵热水器','滚筒洗衣机','顶吸式油烟机']
let d=0,view=0,mode=0,style=1,part='pan',labels=true,run=true,auto=false,blocked=false,humidity=65,room=27,coil=12,rpm=900,power=800,cop=3.5,liters=150,air=16,area=18,heat=false,wet=true,t=0
const data={
pan:['接水盘','Condensate drain pan','前后两段换热器的下沿各有一条接水槽。水沿翅片滑进槽里，在侧端汇合，再靠重力流进排水管。两槽之间留出的空间，正好让风轮送风。'],
coil:['室内换热器','Indoor heat exchanger','制冷时它是蒸发器。低压制冷剂在铜管内蒸发吸热，铝翅片扩大了与空气的接触面积。翅片表面低于露点时，空气中的水蒸气凝结成水。'],
fan:['贯流风轮','Cross-flow fan','空气从叶轮的一侧进入，穿过中空区域，再从另一侧排出。长筒形的风轮能沿整个出风口送风。叶片凹槽积灰，会改变气流并增加噪声。'],
drain:['排水管','Drain hose','接水槽侧端的排水口与软管相连。软管沿途向下，水就能靠重力流向室外或专用排水点。反坡、弯折或堵塞都会让水在盘里积起来。'],
shell:['机壳与进风格栅','Housing & inlet','机壳把进风与出风区域分开。室内机反复处理房间里的空气，普通分体空调的内外机之间没有运送空气的风管。'],
flap:['导风板','Air deflector','这块长板改变送风角度。冷空气密度较大，容易下沉。制热时向下送风，有助于把热量带到脚边。'],
filter:['过滤网','Air filter','滤网在换热器上游，先截住较大的毛絮。部分细尘仍会穿过滤网，日积月累附着在下游的风轮上。'],
motor:['风轮电机','Fan motor','电机通过轴带动长筒形叶轮。转速影响风量、噪声和换热器表面温度。它与室外压缩机是两台独立的设备。'],
out:['室外换热器','Outdoor heat exchanger','制冷时，高温制冷剂在这里向室外空气放热、冷凝。室外机排出的热量等于房间移走的热量加上系统消耗的电能，忽略其他损失。'],
axial:['轴流风扇','Axial fan','宽叶片带动空气沿转轴方向流动，让室外空气不断扫过换热器。室外机出风来自室外，和房间里的空气不混合。'],
comp:['压缩机','Compressor','压缩机吸入低压蒸气，用电机做功提高蒸气的压力和温度。高温蒸气随后进入放热侧。制热时吸气口和排气口的功能依旧不变。'],
valve:['四通换向阀','Reversing valve','阀内滑块把排气口接向其中一组换热器，同时把另一组接回吸气口。切换制冷和制热，改变的是制冷剂在两组换热器之间的流向。'],
eev:['电子膨胀阀','Expansion valve','高压液体经小孔节流，压力下降，部分液体闪蒸。低温气液混合物进入蒸发器，继续吸热汽化。这里采用可双向节流的简化回路。'],
line:['连接铜管','Refrigerant lines','两条管路构成封闭制冷剂回路。粗管通常走蒸气，细管内的相态取决于节流位置和运行模式。排水软管完全独立。'],
blower:['离心风机','Centrifugal blower','空气沿轴线进入叶轮，再从四周甩出。蜗壳收集气流并引向风道，适合需要克服较大阻力的系统。'],
pump:['冷凝水提升泵','Condensate lift pump','吊顶空间很薄。接水盘先收集凝水，浮子检测水位，再由小泵将水提升至排水干管，后续管段依靠坡度排走。'],
branch:['分歧管','Branch joint','一台室外机能连接多台室内机。本例是两管制热泵多联机，各室内机可以调节制冷剂流量，但一般共享冷暖模式。'],
cold:['蒸发器','Evaporator','低温制冷剂吸收箱内热量，在管中蒸发。风扇把冷空气送到不同隔层。水汽接触低于冰点的翅片会结霜，需要周期化霜。'],
back:['背部冷凝器','Condenser','这里画的是外露式盘管。它把箱内移出的热量和压缩机消耗的功一起释放到厨房。部分冰箱将它埋在两侧箱壁里。'],
capillary:['毛细管','Capillary tube','细而长的管路产生流动阻力，让高压液体降压。部分液体在降压过程中蒸发，剩余液体进入低温蒸发器。'],
melt:['化霜排水盘','Defrost pan','化霜水从蒸发器下方的小槽流向压缩机附近的盘子。废热和环境气流促进水分蒸发，所以一般无需像壁挂空调那样接室外排水管。'],
tank:['保温水箱','Insulated tank','热水密度较小，容易聚集在顶部。冷水从底部补入，顶部取热水。保温层减缓向环境散热，储水也让热泵能以较小功率持续加热。'],
wrap:['冷凝盘管','Condenser coil','高温制冷剂在盘管内冷凝，把从周围空气吸收的热量和电机做功一起传给水箱。两种流体隔着金属壁换热。'],
source:['空气侧蒸发器','Air evaporator','风扇把环境空气送过低温翅片。制冷剂吸热蒸发，周围空气变冷，湿度合适时还会有凝水。'],
drum:['多孔内筒','Perforated drum','内筒旋转，提升筋带着衣物上升再落下，产生摔打与揉搓。脱水时，筒壁给衣物提供向心力，水可经小孔离开内筒。'],
tub:['盛水外筒','Outer tub','外筒包围旋转的内筒，收集从孔中流出的水。弹簧和减振器支撑外筒，减少偏载产生的振动传到机壳。'],
drive:['直驱电机','Direct drive','定子产生旋转磁场，带动与内筒相连的转子。洗涤用低速正反转，脱水用高速旋转。这里选用直驱结构。'],
waste:['排水泵','Drain pump','洗涤水汇集到外筒低处。排水泵把水送入排水管，脱水阶段继续排出从衣物分离出来的水。'],
grease:['金属油网','Grease filter','含油气流经过金属网时反复转向，部分油滴因惯性撞到金属表面，汇成更大的液滴，再沿倾斜面流进油槽。'],
cup:['集油槽','Oil collector','被拦下的油滴在重力作用下流入低处油槽。这里收集的是油脂和液滴，气态污染物还要靠向外排风带走。'],
duct:['排烟管','Exhaust duct','离心风机建立压差，把空气送入烟道。弯头、止回阀和长管会增加阻力，实际风量取决于风机性能和整条管路。']
}
function info(k){
let a=data[k].slice()
if(d<3&&mode===2&&k==='coil')a[2]='除湿模式仍靠蒸发器降温凝水。常见做法是降低风速或间歇制冷，减少室温降幅。这里用较慢的气流示意，是否凝水取决于翅片温度和空气露点。'
if(k==='shell'&&d>2)a=['外壳与支撑结构','Housing','外壳固定内部组件并提供机械防护。切换到内部或拆解视图，观察各个部件之间的位置关系。']
if(k==='shell'&&!d&&view===1)a=['外机机壳','Outdoor housing','侧面和背面允许室外空气进入，正面网罩保护风扇，底板支撑压缩机并留有排水孔。']
if(d===3&&k==='axial')a[2]='箱内风扇把空气送过低温蒸发器，再分配到不同隔层。化霜时通常暂时停转，避免把热空气送进储物区。'
if(d===3&&mode===1&&k==='cold')a[2]='制冷暂停，化霜加热器短时工作，附着在翅片上的霜层吸热融化。融水经下方水槽和导管流向机底。'
if(heat&&k==='coil')a=['室内换热器','Condenser · 冷凝器','制热时它是冷凝器。高温制冷剂从压缩机经换向阀来到这里，向室内空气放热并冷凝。此时翅片通常比室温高，室内不再产生新的凝水。']
if(heat&&k==='out')a=['室外换热器','Evaporator · 蒸发器','制热时，低温制冷剂从室外空气吸热。翅片足够冷且空气潮湿时就会结霜。化霜产生的水从室外机底盘排走，与室内排水管分开。']
if(k==='pan'&&d!==0)a[2]=d===1?'蒸发器下沿是一条窄水槽。冷凝水顺着翅片流入槽内，再经管路排到机外。送风口和回风口不能被水槽封死。':'吊顶机把环形接水盘布置在换热器下方，中央留给回风。冷凝水汇集到提升泵入口，再进入吊顶内的排水管。'
if(k==='pan'&&heat)a[2]='制热时室内换热器是热的，接水盘通常保持干燥。室外换热器在寒冷潮湿时可能结霜，化霜水从室外机底盘排出。'
if(k==='fan'&&d===1)a[2]='这款立式结构把长风轮竖起来，空气从背后经过换热器，再从正面狭长的出风口送出。不同柜机也会采用离心风机。'
if(k==='blower'&&d===2)a[2]='中央回风口向上吸气，叶轮把空气甩向四周。气流穿过环形换热器，从面板四边送回房间。'
return a}

const viewport=$('viewport'),scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,4,-4,.01,150),ray=new T.Raycaster()
let renderer
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));viewport.append(renderer.domElement)}catch(e){$('error').hidden=false}
const orbit=new OrbitControls(camera,viewport)
orbit.enableDamping=true;orbit.dampingFactor=.13;orbit.minZoom=.48;orbit.maxZoom=4;orbit.autoRotateSpeed=1.25
scene.add(new T.HemisphereLight(0xf1faff,0x9bb4d0,1.65))
for(let [x,y,z,int,color] of [[4,7,5,2.1,0xffffff],[-6,1,4,1,0xd5eaff],[0,4,-6,2.3,0xa5dbff]]){let l=new T.DirectionalLight(color,int);l.position.set(x,y,z);scene.add(l)}
let world,anim,marks,span,high,base,items,wetSet,screenW,screenH,ex,closed,side,targets,depthPlane,selected,materials
const white=0xe6f1fb,light=0xb2c6dc,gray=0x738ba4,ink=0x23364c,black=0x102030,copper=0xe18449,gold=0xe7ad57,blue=0x348ace,teal=0x20bbba,water=0x45eaff,red=0xf07146
function group(parent,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
function unit(parent,key,x=0,y=0,z=0){let g=group(parent,x,y,z);g.userData.key=key;items.add(key);return g}
function mat(c,alpha=1,lit=true){let id=c+'/'+alpha+'/'+lit;if(!materials[id]){let m=lit?new T.MeshPhongMaterial({color:c,specular:0x475568,shininess:35,side:T.DoubleSide}):new T.MeshBasicMaterial({color:c});if(alpha<1)Object.assign(m,{transparent:true,opacity:alpha,depthWrite:false});materials[id]=m}return materials[id]}
function mesh(g,geo,c,x,y,z,alpha=1){let m=new T.Mesh(geo,c.isMaterial?c:mat(c,alpha));m.position.set(x,y,z);g.add(m);return m}
function box(g,c,x,y,z,w,h,l,r=0,a=1){return mesh(g,r?new RoundedBoxGeometry(w,h,l,2,r):new T.BoxGeometry(w,h,l),c,x,y,z,a)}
function cyl(g,c,x,y,z,r,h,axis='y',alpha=1,n=48){let m=mesh(g,new T.CylinderGeometry(r,r,h,n),c,x,y,z,alpha);if(axis==='x')m.rotation.z=pi/2;if(axis==='z')m.rotation.x=pi/2;return m}
function ring(g,c,x,y,z,r,b=.025,axis='z'){let m=mesh(g,new T.TorusGeometry(r,b,8,64),c,x,y,z);if(axis==='x')m.rotation.y=pi/2;if(axis==='y')m.rotation.x=pi/2;return m}
function curve(p){return new T.CatmullRomCurve3(p.map(u=>V(...u)),false,'catmullrom',.25)}
function pipe(g,c,p,r=.04,a=1){return mesh(g,new T.TubeGeometry(curve(p),Math.max(p.length*4,12),r,10,false),c,0,0,0,a)}
function flow(g,c,p,r=.032,n=6,speed=.28,drop=false){let path=curve(p),m=new T.InstancedMesh(new T.SphereGeometry(r,8,6),mat(c,1,false),n),dummy=new T.Object3D();g.add(m);m.frustumCulled=false;dummy.scale.set(1,1,drop?1.55:2.9)
anim.push(()=>{for(let j=0;j<n;j++){let a=(t*speed+j/n+.013*n)%1;dummy.position.copy(path.getPointAt(a));dummy.quaternion.setFromUnitVectors(V(0,0,1),path.getTangentAt(a));dummy.updateMatrix();m.setMatrixAt(j,dummy.matrix)}m.instanceMatrix.needsUpdate=true});return m}
function mark(o,k,x,y,z,slot,name){marks.push({o,k,p:V(x,y,z),slot,name:name||info(k)[0]})}
function batch(g){let map=new Map;for(let m of [...g.children]){if(!m.isMesh||m.isInstancedMesh||m.userData.skip)continue
if(!map.has(m.material))map.set(m.material,[]);map.get(m.material).push(m)}
for(let [material,list] of map){if(list.length<3)continue;let geometries=list.map(m=>{m.updateMatrix();let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry;geo.applyMatrix4(m.matrix);g.remove(m);return geo});mesh(g,mergeGeometries(geometries),material,0,0,0)}}
function exchanger(g,w,h,c,count=90,rows=6){
box(g,c,0,0,0,w,h,.12)
for(let i=0;i<=count;i++)box(g,i%6===0?light:c,-w/2+i*w/count,0,0,.018,h,.24)
for(let i=0;i<rows;i++){let y=-h/2+(i+.5)*h/rows;cyl(g,copper,0,y,0,.046,w+.22,'x',1,12)
box(g,ink,0,y,.122,w,.012,.01,0,.55)
if(i%2===0)for(let s of [1,-1]){let x=s*(w/2+.08),u=h/rows;pipe(g,copper,[[x,y,0],[x+s*u*.5,y+.05,0],[x+s*u*.55,y+u*.65,0],[x,y+u,0]],.047)}}
for(let s of [-1,1])box(g,light,s*(w/2+.015),0,0,.035,h+.04,.27)
batch(g)}
function cross(g,w,r){for(let i=0;i<34;i++){let a=i*pi/17,b=box(g,0x23526c,0,r*.9*Math.sin(a),r*.9*Math.cos(a),w,r*.25,.033);b.rotation.x=.48-a}
for(let i=0;i<=8;i++){let x=-w/2+i*w/8;ring(g,ink,x,0,0,r,.033,'x');if(!i||i===8)cyl(g,ink,x,0,0,r,.055,'x')}
cyl(g,gray,0,0,0,.065,w+.44,'x');batch(g);anim.push(()=>g.rotation.x=-t*(mode===2?1:2.5))}
function fan(g,r,n=5){let hub=group(g);cyl(hub,ink,0,0,0,.22*r,.38,'z');cyl(hub,gray,0,0,.215,.15*r,.09,'z')
for(let i=0;i<n;i++){let shape=new T.Shape();shape.moveTo(.12,0);shape.bezierCurveTo(.35,-.06,.58,-.35,.91,-.32);shape.bezierCurveTo(1,.03,.97,.42,.76,.39);shape.bezierCurveTo(.52,.31,.31,.09,.12,.16)
let wing=mesh(hub,new T.ExtrudeGeometry(shape,{depth:.036,bevelThickness:.014,bevelSize:.012,bevelSegments:2}),0x364e65,0,0,0);wing.scale.setScalar(r);wing.rotation.order='ZXY';wing.rotation.z=2*pi*i/n;wing.rotation.x=.30}
batch(hub);anim.push(()=>hub.rotation.z=d===3&&mode?0:-t*2);ring(g,gray,0,0,0,r+.045,.045)}
function pan(g,w,z,y){for(let k of [-1,1]){box(g,teal,0,y+.11,z+k*.185,w,.23,.052,.018,.76);box(g,teal,k*w/2,y+.11,z,.048,.23,.39)}box(g,0x037d91,0,y,z,w,.06,.4,.02);box(g,0x62ffee,0,y+.218,z+.19,w,.019,.05);batch(g)}
function indoor(parent,mini=false){
let fold=unit(parent,'coil',0,ex*.73,0),tray=unit(parent,'pan',0,-ex*.32,ex*.74),rot=unit(parent,'fan',0,-.47,-.03-ex*.42),shell=unit(parent,'shell'),front=unit(parent,'shell',0,ex*1.02,ex*1.52),dr=unit(tray,'drain'),fl=unit(parent,'flap',0,-1.34-ex,.92+ex*.34),mot=unit(parent,'motor',3.62+ex,-.47,-.03),filt=unit(parent,'filter',0,1.49+1.12*ex,0)
let cc=heat?0xe58e4c:0x478abd
for(let s of [-1,1]){let slope=group(fold,0,.68,s*.53);slope.rotation.x=-s*.67;exchanger(slope,6.55,1.64,cc,mini?60:132,8)
pan(tray,6.98,s*1.04,-.36)}
cross(rot,6.52,.52)
box(shell,light,0,0,-1.34,7.78,2.86,.14,.07)
for(let s of [-1,1]){let cheek=group(shell,s*(3.87+ex*.72),0,0);let alpha=s===1&&!closed&&!ex&&!mini?.25:1;box(cheek,white,0,.02,0,.18,2.96,2.9,.088,alpha);box(cheek,gray,-s*.096,.07,0,.014,2.78,2.66,.005,alpha)
for(let j=0;j<4;j++)cyl(cheek,ink,-s*.114,j%2?1.16:-1.16,j<2?1.1:-1.1,.042,.026,'x')
batch(cheek)}
box(shell,light,0,-1.4,-.32,7.72,.13,2.08,.06)
let scroll=group(shell);for(let i=0;i<8;i++){let a=i*.185;box(scroll,gray,0,-.5-.76*Math.sin(a),-.76*Math.cos(a),6.75,.17,.06).rotation.x=-a}batch(scroll)
box(shell,white,0,1.505,-1.25,7.78,.12,.32,.05)
for(let s of [-1,1])box(shell,white,s*3.6,1.505,0,.55,.12,2.65,.05)
for(let i=0;i<42;i++)box(filt,light,-3.25+i*6.5/41,0,0,.024,.032,2.27)
for(let i=0;i<=13;i++)box(filt,i%4?gray:white,0,0,-1.12+i*.174,6.56,.026,i%4?.022:.054)
for(let s of [-1,0,1])box(filt,white,s*3.28,0,0,.058,.05,2.29)
batch(filt)
cyl(mot,ink,0,0,0,.42,.39,'x');cyl(mot,gray,0,0,0,.433,.21,'x');cyl(mot,copper,0,0,0,.437,.08,'x')
box(fl,white,0,0,0,7.42,.1,.79,.049);fl.rotation.x=.35
for(let i=-5;i<=5;i++)box(shell,light,i*.61,-.94,.62,.032,.47,.36,.01).rotation.y=.19
box(front,white,0,.51,1.395,7.82,2.1,.21,.103);box(front,light,0,-.53,1.37,7.72,.045,.2);box(front,ink,2.99,.03,1.504,.65,.27,.022,.01);box(front,teal,3.12,.03,1.52,.21,.05,.02)
front.visible=closed||!!ex
if(!closed&&!ex){box(shell,white,0,1.49,1.35,7.75,.146,.22,.07);box(shell,white,-3.62,.5,1.365,.33,2.05,.2,.065);box(shell,white,3.65,.51,1.365,.33,2.05,.2,.065)}
batch(shell)
let join=[[3.26,-.26,-1.05],[3.52,-.29,-.93],[3.55,-.3,.75],[3.43,-.31,1.02]]
pipe(tray,teal,join,.088,.66)
let hose=[[3.42,-.29,1.03],[3.93,-.32,1.03],[4.23,-.42,1.03],[4.38,-.74,1],[4.48,-1.6,.85],[4.88,-1.97,.76]]
pipe(dr,0x96cfeb,hose,.12,.45);pipe(dr,0x468090,hose,.079,.34)
for(let x of [3.48,3.62,3.76,3.9])ring(dr,light,x,-.31,1.03,.122,.022,'x')
if(!closed&&!ex&&!mini){
let w=group(tray);wetSet.push(w)
for(let s of [-1,1]){let level=box(w,mat(water,.67,false),0,-.3,s*1.04,6.88,.055,.303)
anim.push(()=>{level.scale.y=blocked?3.55:1;level.position.y=blocked?-.23:-.3})
flow(w,0xbaffff,[[-3.38,-.235,1.04*s],[3.4,-.249,s*1.04]],.036,9,.23)
for(let i=0;i<13;i++){let x=-3.1+i*.51;flow(w,0x9affff,[[x,1.3,s*.23],[x,.69,s*.73],[x,.1,s*1.19],[x,-.22,s*1.1]],.036,1+(i%2),.21+i*.019,true)}}
flow(w,water,join,.04,4)
let path=group(w),leak=group(w);anim.push(()=>{path.visible=!blocked;leak.visible=blocked})
flow(path,water,hose,.068,7,.34);flow(path,water,[[4.87,-1.98,.76],[4.97,-2.21,.76],[4.97,-2.73,.76]],.052,2,.86,true)
for(let x of [-2.6,-.2,.8,2.3])flow(leak,0x76edff,[[x,-.11,1.04],[x,-.14,1.32],[x,-.55,1.45],[x,-2.24,1.55]],.052,5,.38,true)
for(let i=-3;i<=3;i++){let x=i*.89;let a=[[x,2.32,-.51],[x,1.58,-.51],[x,.53,-.41],[x,-.62,.06],[x,-.91,1.06],[x,-1.39,1.94],[x,-1.85,2.61]]
pipe(parent,heat?red:0x72bcff,a,.014,.28);flow(parent,heat?0xffbb7f:0x85bdff,a,.027,5,(mode===2?.105:.23)+i*.006)}
}
if(ex){front.traverse(o=>{if(o.isMesh)o.material=mat(o.material.color.getHex(),.19)})}
if(!mini){
if(side){mark(fold,'coil',0,.84,.55,1,heat?'冷凝器':'蒸发器');mark(rot,'fan',0,0,0,3);mark(tray,'pan',0,-.27,-1.04,0,'后接水槽');mark(tray,'pan',0,-.27,1.04,5,'前接水槽');mark(fl,'flap',0,0,0,4)}
else if(!closed){mark(filt,'filter',-2.56,0,-.5,0);mark(fold,'coil',.32,.76,.66,1,heat?'冷凝器':'蒸发器');mark(mot,'motor',0,0,.38,2);mark(rot,'fan',-2.45,-.29,.43,3);mark(tray,'pan',.5,-.23,1.23,4);mark(dr,'drain',4.41,-1.25,.93,5)}
else{mark(filt,'filter',-1,0,0,0);mark(front,'shell',1,.61,1.5,2);mark(fl,'flap',0,0,0,4)}}
if(side){shell.visible=false;sectionDetail(fold,tray,rot,fl,parent)}return {fold,tray,rot}}

function compressor(g,x,y,z,s=1){let m=unit(g,'comp',x,y,z);m.scale.setScalar(s);cyl(m,black,0,0,0,.62,1.86);cyl(m,ink,0,.88,0,.635,.13);cyl(m,ink,0,-.85,0,.637,.09)
let top=mesh(m,new T.SphereGeometry(.619,36,16),black,0,.9,0);top.scale.y=.43
box(m,light,0,-.03,.605,.59,.45,.025,.01);for(let i=0;i<5;i++)box(m,gray,-.04,.09-i*.052,.625,.38-i*.03,.022,.012)
for(let a of [-.5,.5])box(m,ink,a,-.96,0,.46,.11,1.1,.05)
cyl(m,copper,0,1.19,0,.081,.25);batch(m);return m}
function outdoor(parent,mini=false){
let sh=unit(parent,'shell'),a=unit(parent,'axial',-1,0,.39+ex*.75),o=unit(parent,'out',0,0,-.98-ex*1.48),c=compressor(parent,2.07+ex*.84,-.72,.1,1.2),v=unit(parent,'valve',1.9+ex*.84,1.19,.28),e=unit(parent,'eev',.92,.47,.79)
exchanger(o,6.18,3.58,heat?blue:0xc67649,112,14)
fan(a,1.61,4)
for(let s of [-1,1]){box(sh,white,0,s*(1.99+.42*ex),0,6.99,.19,2.54,.08);box(sh,white,s*3.39,0,0,.17,3.98,2.42,.06);box(sh,gray,s*2.42,-2.15,0,.56,.2,2.64,.04)}
box(sh,light,.93,-.1,-.39,.08,3.64,1.3)
for(let i=0;i<24;i++)box(sh,gray,-3.485,-1.65+i*.143,0,.014,.055,1.97)
let cover=group(sh,0,0,ex*2.3);box(cover,white,2.17,0,1.24,2.53,3.9,.14,.065)
for(let i=0;i<10;i++)box(cover,gray,2.2,.83-i*.17,1.315,1.7,.05,.02)
for(let i=1;i<14;i++)ring(cover,light,-1,0,1.27,.131*i,.024)
for(let i=0;i<6;i++)box(cover,white,-1,0,1.286,3.52,.038,.044).rotation.z=pi*i/6
cover.visible=closed||!!ex;batch(cover);batch(sh)
cyl(v,copper,0,0,0,.17,1.34,'x');for(let x of [-.43,0,.43])cyl(v,gold,x,-.17,0,.066,.25)
cyl(e,gold,0,0,0,.155,.55);cyl(e,ink,0,.2,0,.19,.27)
if(!ex){
let hot=[[2.07,.77,.1],[2.07,1.54,.1],[1.9,1.58,.26],[1.9,1.28,.28]],low=[[1.9,.98,.28],[1.87,.65,.85],[2.72,.62,.86],[2.76,-.15,.4],[2.55,-.2,.29]],p=[[1.47,.98,.28],[1.28,.83,-.49],[1.14,1.53,-.97]],q=[[-3.07,-1.64,-.98],[-3.12,-1.77,.33],[.86,-1.76,.74],[.92,.2,.79]]
for(let [pts,col,rev] of [[hot,red,false],[low,blue,false],[p,heat?blue:red,heat],[q,heat?blue:red,heat]]){pipe(parent,copper,pts,.074);if(!closed)flow(parent,col,rev?pts.slice().reverse():pts,.094,4,.28,true)}
}
if(!mini){mark(o,'out',-2,1.64,0,0);mark(a,'axial',0,0,.15,3);if(!closed){mark(c,'comp',0,0,.62,5);mark(v,'valve',0,0,0,2);mark(e,'eev',0,0,.15,4)}else mark(sh,'shell',2,1,1.32,2)}
return {o,a,c,v,e}}
function system(g){
let i=group(g,-3.3,1.29,0),o=group(g,3.53,-.94,0);i.scale.setScalar(.68);o.scale.setScalar(.83)
let inner=indoor(i,true),outer=outdoor(o,true)
let tube=unit(g,'line')
let gas=[[-1.15,1.98,-.35],[.18,2,-.58],[1.54,2.12,-.52],[5.66,2.07,-.5],[5.85,1.75,-.35],[5.69,.0,.17],[5.46,-.18,.24]]
let liquid=[[4.3,-.57,.65],[4.37,-2.81,1.14],[3.98,-3.15,1.22],[-.39,-3.15,1.2],[-.9,-2.76,1.2],[-1.09,1.27,.69]]
for(let pts of [gas,liquid]){pipe(tube,heat?red:blue,pts,.079);if(!ex)flow(tube,heat?0xffdeac:0x9affff,heat?pts.slice().reverse():pts,.101,10,.13,true)}
mark(inner.fold,'coil',0,.8,.6,0,heat?'室内放热':'室内吸热');mark(outer.o,'out',-.86,.87,0,1,heat?'室外吸热':'室外放热');mark(outer.c,'comp',0,0,.62,5);mark(outer.v,'valve',0,0,0,2);mark(outer.e,'eev',0,0,0,4);mark(tube,'line',-.91,-1.86,1.18,3,'连接铜管')}
function cabinet(g){
let sh=unit(g,'shell'),rot=unit(g,'fan',0,0,.22+ex*.6),coil=unit(g,'coil',0,.2,-.8-ex),tray=unit(g,'pan',0,-2.47-ex,-.8-ex)
box(sh,light,0,0,-1.12,2.73,6.7,.17,.08)
for(let s of [-1,1]){box(sh,white,0,3.37*s,0,3,.17,2.55,.08);box(sh,white,s*1.39,0,0,.18,6.72,2.47,.09)}
let v=group(rot);v.rotation.z=pi/2;cross(group(v),5.14,.64)
exchanger(coil,2.11,5.18,heat?0xe78d42:blue,35,18);pan(tray,2.54,0,0);pipe(tray,teal,[[1,-.01,0],[1.8,-.1,0],[2.1,-1.19,0]],.08)
for(let s of [-1,1])box(sh,white,0,s*2.94,1.12,2.7,.82,.18,.08)
let face=group(sh,ex*2.1,0,1.18+ex);for(let s of [-1,1])box(face,white,s*.98,0,0,.83,5.3,.16,.06)
for(let i=0;i<20;i++)box(face,gray,0,2.4-i*.25,0,1.16,.046,.28).rotation.x=.26
face.visible=closed||!!ex;batch(face);batch(sh)
if(!ex)for(let s of [-2,-1,0,1,2])flow(g,heat?0xffbd80:0x75cdff,[[0,s,1],[0,s,2.4],[.31,s-.26,3]],.04,3,.4)
mark(rot,'fan',0,.36,.5,2);mark(coil,'coil',-.98,2.11,0,0);mark(tray,'pan',1,0,0,5);mark(sh,'shell',-1.4,-2,.4,3)}
function central(g){
let sh=unit(g,'shell'),bl=unit(g,'blower',0,0,0),coil=unit(g,'coil',0,ex,0),tr=unit(g,'pan',0,-.79-ex,0),pump=unit(g,'pump',2.56,-.13,1.97),br=unit(g,'branch')
box(sh,light,0,1.01+ex,0,6.06,.15,6.06,.08)
for(let j=0;j<4;j++){let a=j*pi/2,b=group(coil,2.18*Math.sin(a),0,2.18*Math.cos(a));b.rotation.y=a;exchanger(b,4.02,1.29,heat?0xe48244:blue,54,4)
let panG=group(tr,2.18*Math.sin(a),0,2.18*Math.cos(a));panG.rotation.y=a;pan(panG,4.5,0,0)
let l=group(sh,2.89*Math.sin(a),-.9-ex*.94,2.89*Math.cos(a));l.rotation.y=a;box(l,white,0,0,0,5.99,.2,.34,.06)
if(!ex&&!closed)flow(g,heat?0xffb488:0x72bfff,[[0,-2,0],[0,.21,0],[2.58*Math.sin(a),.16,2.58*Math.cos(a)],[2.8*Math.sin(a),-1.59,2.8*Math.cos(a)]],.042,7)}
bl.rotation.x=pi/2;fan(bl,1.64,12);cyl(pump,ink,0,0,0,.24,.8);pipe(pump,teal,[[0,-.5,0],[0,1.6,0],[.2,1.91,0],[1.62,1.8,0]],.079)
for(let s of [-1,1])pipe(br,copper,[[-2,.34,-2],[-3.48,.43,-2],[-3.7,.47,-2+s*.3],[-4.21,.42,-2+s*.47]],.09)
if(closed||ex){let face=group(sh,0,-1.08-ex*1.8,0);for(let i=0;i<24;i++)box(face,white,0,0,-1.9+i*.16,4,.08,.11);batch(face);for(let s of [-1,1]){box(sh,white,s*2.95,0,0,.12,2,6);box(sh,white,0,0,s*2.95,6,2,.12)}}
mark(bl,'blower',0,0,0,1);mark(coil,'coil',-2.2,0,.85,0);mark(tr,'pan',.51,0,2.22,4);mark(pump,'pump',0,.1,0,5);mark(br,'branch',-3.55,.43,-2,3)}
function fridge(g){
let sh=unit(g,'shell'),cold=unit(g,'cold',0,1.82,.56+ex*.81),back=unit(g,'back',-1.85-ex,0,-1.47),cp=compressor(g,.68,-2.73,.02,.69),tray=unit(g,'melt',-.72,-2.38,.06),cap=unit(g,'capillary',-1.47-ex,1.12,.02)
box(sh,light,0,0,-1.25,3.82,7.02,.22,.08)
for(let s of [-1,1]){box(sh,white,0,s*3.45,0,3.96,.18,2.87,.08);box(sh,white,s*1.89,0,0,.19,6.86,2.87,.08)}
for(let y of [-2,-1.09,-.19,.76])box(sh,light,0,y,0,3.64,.1,2.66,.04,.79)
for(let j=0;j<2;j++){let h=j?3.79:3.04;let door=group(sh,-ex*2.75,j?-1.56:1.94,1.52+ex*1.8);door.visible=closed||!!ex;box(door,white,0,0,0,3.93,h,.23,.1);box(door,gray,-1.61,0,.15,.12,1.35,.15,.06)}
exchanger(cold,3.05,1.21,mode?0xf98f48:blue,50,6)
let a=unit(g,'axial',0,2.89,.22);fan(a,.39,6)
for(let i=0;i<9;i++)pipe(back,copper,[[0,-2.9+i*.68,0],[0,-2.9+i*.68,2.38],[0,-2.73+i*.68,2.51],[0,-2.56+i*.68,2.38],[0,-2.56+i*.68,0],[0,-2.22+i*.68,0]],.04)
batch(back);for(let j=0;j<7;j++)ring(cap,gold,0,j*.055,0,.24,.025,'y');batch(cap)
box(tray,teal,0,0,0,1.47,.23,1.98,.05,.77);pipe(tray,teal,[[-.61,3.39,.5],[-.62,3.22,.5],[-.62,.53,.45],[-.5,.22,.44]],.062,.6)
box(tray,teal,.72,3.41,.5,3.25,.12,.38,.05)
if(mode&&!ex&&!closed)flow(tray,water,[[-.61,3.39,.5],[-.62,.53,.45],[-.5,.22,.44]],.068,7)
if(!mode&&!ex&&!closed)for(let s of [-1,1])flow(g,0x99e2ff,[[0,2.8,.48],[s*1.16,1.64,1.39],[s*1.16,-1.7,1.43]],.044,6)
mark(cold,'cold',.32,0,0,2);mark(cp,'comp',0,0,.6,5);mark(tray,'melt',0,0,.7,3);mark(back,'back',0,1.97,2.38,0);mark(cap,'capillary',0,0,.21,1)}
function heater(g){
let sh=unit(g,'shell'),tank=unit(g,'tank',0,-1,0),co=unit(g,'wrap',0,-.94,0),src=unit(g,'source',0,2.35+ex*.88,-.63),cp=compressor(g,1.1+ex,2.19,0,.72),a=unit(g,'axial',-.67,2.38+ex,.44+ex)
cyl(tank,0x66c3f0,0,0,0,1.5,4.48,'y',.48);cyl(tank,0xee946c,0,1.37,0,1.48,1.74,'y',.77)
for(let s of [-1,1]){cyl(sh,white,0,3.4*s,0,1.86,.24);ring(sh,light,0,1.37+ex*.22,0,1.74,.11,'y');pipe(tank,s>0?red:blue,[[s*1.4,s*1.8,0],[s*2.16,s*1.8,0],[s*2.16,s*2.42,0]],.11)}
if(closed||ex)cyl(sh,white,-ex*2.8,0,-ex*2,1.815,6.65,'y',ex?.27:1)
let expansion=unit(g,'eev',-1.6-ex*.8,1.31,0);cyl(expansion,gold,0,0,0,.16,.58);cyl(expansion,ink,0,.21,0,.18,.22);pipe(expansion,copper,[[0,-.21,0],[-.15,-.68,0],[-.17,-4.07,0],[1.6,-4.12,1.57]],.05);let p=[];for(let i=0;i<=252;i++){let u=i/252;p.push([(1.57+ex*.53)*Math.sin(u*pi*24),1.87-u*3.8,(1.57+ex*.53)*Math.cos(u*pi*24)])}
pipe(co,copper,p,.072);if(!ex)flow(co,0xffcf82,p,.08,23,.038)
exchanger(src,2.83,1.54,blue,45);fan(a,.82)
pipe(g,copper,[[1.1,3.06,0],[1.54,3.17,0],[1.66,1.18,0],[1.46,1,1],[0,.93,1.57]],.07)
mark(tank,'tank',0,-.88,1.4,3);mark(co,'wrap',1.25,.11,.9,5);mark(src,'source',-1.15,.53,.06,0);mark(cp,'comp',0,0,.6,2)}

function washer(g){
let sh=unit(g,'shell'),dr=unit(g,'drum',0,0,.4+ex),tub=unit(g,'tub',0,0,-.53),motor=unit(g,'drive',0,0,-1.85-ex*1.19),wp=unit(g,'waste',1.49,-2.21,.81)
box(sh,gray,0,0,-2.04,5.16,5.93,.15,.07)
for(let s of [-1,1]){box(sh,white,0,s*2.96,0,5.4,.19,4.4,.08);box(sh,white,2.61*s,0,0,.18,5.85,4.31,.08)}
box(sh,white,0,2.54,2.02,5.1,.71,.29,.08);box(sh,ink,1.13,2.54,2.17,2.23,.49,.03,.01);cyl(sh,gray,-.41,2.54,2.23,.27,.17,'z')
function hollow(p,c,r,l,a){let o=mesh(p,new T.CylinderGeometry(r,r,l,64,1,true),c,0,0,0,a);o.rotation.x=pi/2}
hollow(tub,0x81b5cc,2.12,3.18,.38);hollow(dr,light,1.78,2.56,1);cyl(dr,gray,0,0,-1.28,1.8,.12,'z');ring(dr,light,0,0,1.28,1.76,.1)
for(let i=0;i<40;i++)for(let j=0;j<8;j++){let a=pi*i/20;let m=cyl(dr,ink,1.777*Math.sin(a),1.777*Math.cos(a),-1+j*.29,.048,.034,'y',1,8);m.rotation.z=-a}
for(let i=0;i<3;i++){let a=i*pi*2/3;box(dr,white,1.61*Math.sin(a),1.61*Math.cos(a),0,.28,.28,2.39,.093).rotation.z=-a}
batch(dr);anim.push(()=>dr.rotation.z=mode?-t*rpm*.006:Math.sin(t*spin*.0375)*2.6)
cyl(motor,ink,0,0,0,1.4,.46,'z');ring(motor,copper,0,0,-.24,1.11,.12);cyl(wp,black,0,0,0,.36,.82,'x');pipe(wp,teal,[[-1.49,.14,-.81],[-1.49,-.28,-.59],[0,0,0],[.78,0,0],[1.51,.01,-1.22],[1.61,2,-1.73]],.13)
let face=group(sh,0,0,2.2+ex*1.73);face.visible=closed||!!ex;box(face,white,0,-.36,-.04,5.2,5.1,.21,.08);ring(face,ink,0,0,.17,1.85,.23);cyl(face,0x446887,0,0,.1,1.68,.13,'z')
if(mode&&!closed&&!ex)for(let i=0;i<14;i++){let a=i*pi/7;flow(g,water,[[1.73*Math.sin(a),1.73*Math.cos(a),1.63],[2.06*Math.sin(a),2.06*Math.cos(a),1.66]],.035,2,.8+i*.04,true)}
mark(dr,'drum',.79,.63,1.21,2);mark(tub,'tub',-1.96,.46,1.45,3);mark(motor,'drive',0,1.11,0,0);mark(wp,'waste',0,0,0,5)}
function hood(g){
let sh=unit(g,'shell'),bl=unit(g,'blower',0,.1,0),gr=unit(g,'grease',0,-1.35-ex,.11),cup=unit(g,'cup',0,-2.12-ex,1.42),du=unit(g,'duct',0,2.09+ex,0)
box(sh,light,0,.25,-1.36,3.65,3.16,.15,.054);box(sh,ink,0,-1.08,-1.32,7.21,.29,.4,.12)
for(let s of [-1,1])box(sh,gray,s*3.48,-1.09,0,.17,.29,3.1,.06)
if(closed||ex){box(sh,gray,0,.28,1.14+ex*2,3.68,3.14,.16,.06);box(sh,ink,0,-1.07,1.53+ex*2,7.12,.39,.2,.08)}
cyl(bl,ink,0,0,-.62,1.34,.14,'z');let h=group(bl)
for(let j=0;j<34;j++){let a=j*pi/17;box(h,light,1.14*Math.sin(a),1.14*Math.cos(a),0,.064,.42,1.25).rotation.z=.35-a}
ring(h,gray,0,0,.65,1.31,.063);cyl(h,black,0,0,0,.37,1.4,'z');batch(h);anim.push(()=>h.rotation.z=-t*air/6)
gr.rotation.x=.38;for(let i=0;i<=44;i++)box(gr,gray,-3.31+i*.15,0,0,.076,.124,2.97).rotation.z=.27
for(let s of [-1,1])box(gr,light,0,0,s*1.48,6.79,.13,.11);batch(gr);box(cup,gold,0,0,0,6.46,.23,.33,.072)
pipe(du,light,[[0,-.72,0],[0,.35,0],[.36,.94,0],[2,.94,0]],.65);for(let i=0;i<8;i++)ring(du,gray,.71+i*.18,.94,0,.656,.023,'x');batch(du)
if(!ex)for(let i=-2;i<=2;i++)flow(g,0xffda8c,[[i,-3.4,0],[i*.94,-1.21,0],[0,.16,0],[0,2.57,0],[.61,3.04,0],[2.29,3.04,0]],.045,6,air/66)
mark(bl,'blower',-.7,.69,.63,0);mark(du,'duct',1,.94,0,2);mark(gr,'grease',-1.86,0,.73,3);mark(cup,'cup',1.49,0,0,5)}
function sectionDetail(fold,tray,rot,fl,parent){
for(let s of [-1,1]){
let b=group(fold,-.327,.68,s*.53)
b.rotation.x=-s*.67
box(b,heat?0xdc793c:0x507fa2,0,0,0,.04,1.64,.235)
for(let i=0;i<8;i++){let y=-.7175+i*.205;cyl(b,copper,-.018,y,0,.072,.012,'x');cyl(b,0x602f20,-.026,y,0,.044,.013,'x')}
batch(b)
let u=group(tray,-.01,-.36,s*1.04)
for(let n of [-1,1])box(u,teal,0,.112,.185*n,.66,.236,.052,.008)
box(u,teal,0,0,0,.66,.06,.42,.015)
let liquid=group(tray,-.313,-.30,s*1.04);wetSet.push(liquid)
box(liquid,mat(water,.76,false),0,0,0,.062,.05,.31);anim.push(()=>{liquid.scale.y=blocked?3.6:1;liquid.position.y=blocked?-.234:-.30})
}
for(let j=0;j<34;j++){let a=j*pi/17;box(rot,0x8abbd0,-.3,.465*Math.sin(a),.465*Math.cos(a),.08,.139,.032,.008).rotation.x=.48-a}
cyl(rot,gray,-.32,0,0,.079,.05,'x')
let duct=unit(parent,'shell')
box(duct,gray,0,.06,-1.35,.67,2.97,.085,.035)
box(duct,light,0,1.49,0,.67,.045,2.7,.02)
box(duct,light,0,.60,1.395,.67,1.8,.084,.04)
box(duct,gray,0,-1.397,-.39,.67,.1,1.93,.042)
let p=[]
for(let i=0;i<=12;i++){let a=i*pi/24;p.push([-.275,-.47-.76*Math.sin(a),-.76*Math.cos(a)])}
p.push([-.275,-1.24,.63]);pipe(duct,0x97afc7,p,.052)
box(fl,white,0,0,0,.676,.103,.784,.048)
batch(rot);batch(duct)
}
let theta=2.6
Object.assign(data,{
roller:['滚动活塞','Rolling piston','圆柱形活塞套在偏心部位上，中心绕主轴公转。活塞与气缸内壁的接触位置跟着移动，一边的容积变大，另一边变小。'],
vane:['滑片','Sliding vane','弹簧与压差使滑片紧贴活塞表面。滑片在槽中往复滑动，与活塞和缸壁一起隔开两腔，限制高低压气体直接串通。'],
shaft:['偏心轴','Eccentric shaft','电机驱动主轴旋转。偏心段的中心与主轴中心错开一小段距离，让滚动活塞的中心沿圆周运动。'],
suction:['吸气腔','Suction chamber','沿当前旋转方向，滑片右侧的空间逐渐扩大。低压制冷剂蒸气从吸气口进入，直到活塞转过一圈，开始下一轮压缩。'],
discharge:['压缩腔','Compression chamber','滑片左侧的空间逐渐缩小。蒸气受到压缩，压力和温度上升。当缸内压力足以顶开排气阀时，蒸气流向高压侧。']
})
function rolling(g){
let housing=unit(g,'comp'),roller=unit(g,'roller',0,0,ex*1.2),vane=unit(g,'vane',0,0,ex*.58),shaft=unit(g,'shaft',0,0,ex*2.04),suction=unit(g,'suction'),discharge=unit(g,'discharge')
let body=mesh(housing,new T.CylinderGeometry(2.42,2.42,1.14,96,1,true),gray,0,0,-.1);body.rotation.x=pi/2
cyl(housing,ink,0,0,-.68,2.43,.13,'z')
mesh(housing,new T.RingGeometry(2,2.43,96),light,0,0,.47)
ring(housing,ink,0,0,.475,2,.04);ring(housing,light,0,0,.48,2.41,.04)
for(let i=0;i<8;i++){let a=2*pi*(i+.5)/8;cyl(housing,gray,2.225*Math.cos(a),2.225*Math.sin(a),.502,.092,.08,'z',1,6)}
if(closed||ex){cyl(housing,light,0,0,.645+ex*3.3,2.44,.24,'z',ex?.17:1);cyl(housing,ink,0,0,.82+ex*3.3,.52,.28,'z')}
cyl(roller,0x55758c,0,0,-.02,1.46,1.01,'z');ring(roller,white,0,0,.5,1.415,.048)
cyl(shaft,gold,0,0,.54,.89,.14,'z')
let core=unit(g,'shaft',0,0,ex*2.04);cyl(core,ink,0,0,.75,.295,.34,'z')
box(vane,0xffcf60,0,.68,0,.156,1.36,1.11,.019)
for(let s of [-1,1]){
let p=s===1?suction:discharge,c=s===1?blue:red
let hose=[[.45*s,1.86,0],[.63*s,2.49,0],[1*s,2.73,0],[3.4*s,2.73,0]]
pipe(p,c,hose,.15)
let stream=group(p);if(!ex)flow(stream,s===1?0xb6edff:0xffcf9a,s===1?hose.slice().reverse():hose,.165,4,.57,true)
if(s<0)anim.push(()=>stream.visible=theta>3.65&&theta<6.04)
let geo=new T.BufferGeometry(),arr=new Float32Array(96*9);geo.setAttribute('position',new T.BufferAttribute(arr,3))
let arc=mesh(p,geo,s===1?0x1668a3:0xb74927,0,0,.36);arc.frustumCulled=false;arc.raycast=()=>{}
anim.push(()=>{for(let j=0;j<96;j++){let a=(s===1?theta:theta-2*pi)/96,b=j*a
arr.set([0,0,0,2*Math.sin(b),2*Math.cos(b),0,2*Math.sin(b+a),2*Math.cos(b+a),0],9*j)}
geo.attributes.position.needsUpdate=true})
geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(arr.length).map((_,i)=>i%3===2?1:0),3))
}
anim.push(()=>{
let x=.54*Math.sin(theta),y=.54*Math.cos(theta)
roller.position.x=shaft.position.x=x;roller.position.y=shaft.position.y=y
vane.position.y=y+Math.sqrt(1.46**2-x*x)
if($('phase')){$('phase').value=Math.round(theta*180/pi);$('phase').style.setProperty('--v',theta*50/pi+'%');$('deg').textContent=$('phase').value+'°'}
})
mark(discharge,'discharge',-1.11,2.73,0,0,'高压排气');mark(vane,'vane',0,.56,.56,1);mark(suction,'suction',1.11,2.73,0,2,'低压吸气');mark(roller,'roller',-.86,-.77,.48,3);mark(core,'shaft',0,0,.92,5)
}


function build(reset=true){
if(world){scene.remove(world);world.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()});Object.values(materials).forEach(m=>m.dispose())}
world=group(scene);anim=[];marks=[];materials={};items=new Set;wetSet=[];targets=[];ex=style===2?1:0;closed=style===0;side=style===3
heat=d<3&&mode===1
let b=d?d+2:view===3?9:view
;[indoor,outdoor,system,cabinet,central,fridge,heater,washer,hood,rolling][b](world)
if(side){world.traverse(o=>{if(o.userData.key==='drain'||o.userData.key==='motor')o.visible=false})}
if(renderer)renderer.clippingPlanes=side?[new T.Plane(V(1,0,0),.36),new T.Plane(V(-1,0,0),.36)]:[]
let sizes=[[10.8,5.35,.42,.24],[9.7,6.6,.5,.31],[15.2,8.2,.28,.25],[8.2,8.7,.63,.24],[11.8,9.5,.56,-.72],[8.1,8.9,-.63,.25],[8,8.9,.46,.19],[10.2,8,.59,.33],[10.7,8,.49,.05],[10.3,8.1,.26,.23]][b]
;[span,high,...base]=side?[6.3,5.8,-pi/2,.0]:sizes
if(ex){span*=1.17;high*=1.34}

world.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh){let p=o;while(p&&!p.userData.key)p=p.parent;if(p){o.userData.hit=p.userData.key;targets.push(o)}}})
$('names').replaceChildren();$('lines').replaceChildren()
for(let m of marks){m.button=btn(m.name,()=>pick(m.k));$('names').append(m.button)
let line=document.createElementNS('http://www.w3.org/2000/svg','path'),circle=document.createElementNS(line.namespaceURI,'circle')
line.setAttribute('fill','none');line.setAttribute('stroke-width','1.25');circle.setAttribute('r','4');circle.setAttribute('stroke-width','2');circle.setAttribute('stroke','#0e2635');$('lines').append(line,circle);m.line=line;m.circle=circle}
if(!items.has(part))part=marks[0].k
if(reset)home()
refresh();resize()}
function home(){let [a,b]=base;orbit.target.set(0,0,0);camera.position.set(36*Math.sin(a)*Math.cos(b),36*Math.sin(b),36*Math.cos(a)*Math.cos(b));camera.zoom=1;camera.updateProjectionMatrix();orbit.update()}
function resize(){screenW=viewport.clientWidth;screenH=viewport.clientHeight;renderer?.setSize(screenW,screenH)
let h=Math.max(high*1.29,span*screenH/screenW);if(screenH<690)h=Math.max(h,high*1.68);if(screenH<550)h=Math.max(h,high*1.86)
camera.top=h*.5;camera.bottom=-h*.5;camera.left=-h*screenW/screenH*.5;camera.right=-camera.left;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(viewport)
function project(){
let w=screenW,h=screenH,small=w<620
for(let m of marks){
let p=m.p.clone().applyMatrix4(m.o.matrixWorld).project(camera),x=(p.x+1)*w/2,y=(1-p.y)*h/2,i=m.slot%3,up=m.slot<3
let bw=m.button.offsetWidth,bh=m.button.offsetHeight
let yy=up?Math.max(103,Math.min(h*.215,h*.5-Math.min(w*.215,h*.31)-20)):Math.min(h-(small?111:130),h*.5+Math.min(w*.255,h*.316)+10)
let xx=(small?[.16,.491,.81]:[.176,.49,.797])[i]*w
if(!up&&i===2)xx=Math.min(xx,w-bw/2-(small?58:87))
xx=clamp(xx,bw/2+6,w-6-bw/2)
m.button.style.transform='translate('+Math.round(xx-bw/2)+'px,'+Math.round(yy-bh/2)+'px)'
m.line.setAttribute('d','M'+x+','+y+' L'+(xx+(x-xx)*.46)+','+yy+' H'+xx)
m.circle.setAttribute('cx',x);m.circle.setAttribute('cy',y)
}}
let down=null
viewport.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];viewport.focus({preventScroll:true})})
viewport.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)return;let r=viewport.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);let hit=ray.intersectObjects(targets,false).find(h=>!side||Math.abs(h.point.x)<=.36);if(hit)pick(hit.object.userData.hit)})
let last=0
function tick(now){requestAnimationFrame(tick);let dt=Math.min(.08,(now-last)/1000);if(dt<.016)return;last=now;if(run){t+=dt;if(!d&&view===3)theta=(theta+dt*1.24)%(pi*2)}
orbit.autoRotate=auto;orbit.update(dt)
for(let fn of anim)fn();for(let group of wetSet)group.visible=wet
world.updateMatrixWorld();camera.updateMatrixWorld();if(labels)project()
renderer?.render(scene,camera)}

function crossArt(){
return '<div class="fig"><div class="row"><span>室内机横截面</span><button id="cut">'+(side?'返回立体视图':'查看侧剖')+'</button></div><svg viewBox="0 0 320 178"><defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path fill="#7fb5ec" d="M0 0L5 3 0 6Z"/></marker></defs>'+
'<g stroke="#516579" stroke-width="2" fill="#1b2a3a"><path d="M73 142V38Q73 21 91 21H219Q247 21 247 52V126H228L216 117H159L192 150H93Q73 150 73 142Z"/><path d="M80 34V135H96V34Z"/><path d="M95 141H181L152 119Q132 113 128 91H103Z"/><path d="M191 148L240 159" stroke="#b8cadd" stroke-width="5"/></g>'+
'<path d="M107 89L153 36 219 91" fill="none" stroke="'+(heat?'#d28b54':'#478fd0')+'" stroke-width="15" stroke-linejoin="round"/><path d="M107 89L153 36 219 91" fill="none" stroke="#bfdded" stroke-width="13" stroke-dasharray="1 4"/>'+
'<g transform="translate(161 98)"><circle r="31" fill="#122434" stroke="#547388" stroke-width="2"/><g id="wheel">'+Array.from({length:24},(_,i)=>'<path d="M0 -29l2.7 7" stroke="#6ca6c6" stroke-width="2.8" transform="rotate('+i*15+')"/>').join('')+'</g><circle r="5" fill="#9baec1"/></g>'+
'<path d="M93 94v13h28V94M205 94v13h28V94" fill="#11303d" stroke="#51e4cc" stroke-width="3"/>'+
'<g stroke="#7fb5ec" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arrow)" fill="none"><path d="M124 4V36"/><path d="M185 4V35"/><path d="M180 117Q200 136 256 147"/></g>'+
'<g id="drops"><path d="M107 91v11m111-11v11M98 102h19m92 0h19" stroke="#47e9ff" stroke-width="3"/><path stroke="#66f2ff" stroke-width="3" stroke-dasharray="4 7" id="rain" fill="none" d="M150 23L98 84 106 99 M155 24L227 85 219 99"/></g>'+
'<g id="leak"><path d="M208 96h25q6 0 6 8v35" fill="none" stroke="#ffab74" stroke-width="3" stroke-dasharray="4 3"/></g>'+
'<g class="label"><text x="6" y="38">墙侧</text><text x="267" y="38">面板</text><text x="7" y="105" fill="#64e9d4">后水槽</text><text x="271" y="105" fill="#64e9d4">前水槽</text><text x="146" y="103" fill="white" stroke="#102030" stroke-width="3" paint-order="stroke">风轮</text><text x="256" y="165">送风</text></g><path stroke="#68879b" d="M55 100h36M237 100h30M40 34h30M249 34h14"/></svg></div>'}
function steps(){
let rows=!d&&view===3?[['suction','吸气','右侧蓝色空间扩大'],['vane','分隔','滑片与滚动活塞相接'],['discharge','压缩','左侧橙色空间缩小'],['shaft','驱动','电机带动偏心轴旋转']]:d===0||d===1||d===2?[['comp','压缩','低压蒸气升温、升压'],[heat?'coil':'out','冷凝',(heat?'室内':'室外')+'放热，逐渐变成液体'],['eev','节流','降压，部分液体闪蒸'],[heat?'out':'coil','蒸发',(heat?'室外':'室内')+'吸热，回到气态']]:
d===3?(mode?[['cold','化霜','暂停制冷，霜层融化'],['melt','排水','融水经导管流入底盘'],['back','蒸发','环境与余热让水蒸发']]:[['comp','压缩','吸入低压蒸气'],['back','散热','向厨房放热、冷凝'],['capillary','节流','细管产生压降'],['cold','吸热','箱内空气降温']]):
d===4?[['source','吸热','从环境空气获取热量'],['comp','压缩','电机做功使蒸气升温'],['wrap','放热','制冷剂冷凝，加热水箱'],['eev','节流','降压后返回蒸发器']]:
d===5?[['drive','驱动',mode?'高速单向旋转':'低速往复翻转'],['drum','内筒',mode?'水穿过筒壁小孔':'衣物提升后落下'],['tub','外筒','收集洗涤水'],['waste','排水','将废水泵至排水管']]:
[['grease','拦截','部分油滴撞上金属网'],['cup','集油','油滴汇集后向下流'],['blower','增压','风机为气流提供能量'],['duct','外排','烟气沿管道流向室外']]
return '<div class="process">'+rows.map(([key,title,txt])=>'<button data-part="'+key+'" class="'+(part===key?'on':'')+'"><b>'+title+'</b><span>'+txt+'</span></button>').join('')+'</div>'}
function pick(k){
part=k
for(let m of targets){if(!m.userData.initial)m.userData.initial=m.material
let a=m.userData.initial
if(m.userData.hit===k&&a.emissive){
let id='highlight'+a.id
if(!materials[id]){let b=a.clone();b.emissive.setHex(0x063535);materials[id]=b}
m.material=materials[id]}else m.material=a}
for(let m of marks){let hit=m.k===k;m.button.classList.toggle('on',hit);m.line.setAttribute('stroke',hit?'#5cf7d8':'#90aec6');m.circle.setAttribute('fill',hit?'#5cf7d8':'#deedff');m.circle.setAttribute('r',hit?5.3:4)}
$('parts').value=k
let [a,b,c]=info(k);$('partname').innerHTML=a+'<em>'+b+'</em>';$('desc').textContent=c
$('graphic').innerHTML=d===0&&view===0?crossArt():steps()
if($('cut'))$('cut').onclick=()=>{style=side?1:3;build()}
for(let el of $('graphic').querySelectorAll('[data-part]'))el.onclick=()=>{
let key=el.dataset.part
if(!items.has(key)&&d<3){d=0;view=2;style=1;part=key;build()}

else pick(key)}
if($('wheel'))animWheel()
document.querySelector('aside').scrollTop=0
}
function animWheel(){if(!$('wheel'))return;$('wheel').setAttribute('transform','rotate('+t*90+')');$('rain').setAttribute('stroke-dashoffset',-t*22);$('drops').style.opacity=wet?1:0;$('leak').style.opacity=blocked&&wet?1:0}
function lab(){
let name,sliders,calc,extra,block=false
if(!d&&view===3){
$('lab').innerHTML='<h3>'+icon('lab')+'滚动活塞的一个周期</h3><div class="row"><label for="phase">曲轴角度</label><output id="deg"></output></div><input id="phase" type="range" min="0" max="360"><p>拖动滑杆逐帧观察。点击模型下方的播放键恢复运动。</p><details><summary>模型假设</summary>以单缸滚动转子压缩机为例，面向剖面顺时针观察。排气时机用于演示，实际取决于压差。省略弹簧、润滑与电机绕组。</details>'
$('phase').oninput=e=>{run=false;player();theta=+e.target.value*pi/180};return}
if(!d&&!view){
name='凝水实验';block=true
sliders=[['室内温度',16,36,1,room,' °C',v=>room=v],['相对湿度',15,95,1,humidity,' %',v=>humidity=v]]
if(!heat)sliders.push(['翅片表面温度',4,25,1,coil,' °C',v=>coil=v])
calc=()=>{let u=Math.log(humidity/100)+17.62*room/(243.12+room),dew=243.12*u/(17.62-u)
wet=!heat&&coil<dew
let txt=heat?'室内翅片按 42 °C 示意，高于露点。切回制冷，观察哪个湿度下开始凝水。':!wet?'翅片温度没有低于露点，不再产生新水滴。试着提高湿度。':blocked?'假设水盘已经蓄满。新水无法排出，开始从前槽边缘溢向室内。':'水汽遇冷凝结，水沿翅片滑入前后水槽，最后从右侧软管流出。'
return ['露点 '+dew.toFixed(1)+' °C · '+(wet?blocked?'积水溢出':'正在凝水':'无新凝水'),txt,blocked&&wet]}
extra='按 Magnus 近似式计算露点。令 γ = ln(RH/100) + 17.62T/(243.12 + T)，露点为 243.12γ/(17.62 − γ)。温度单位为 °C。翅片温度独立设定，水滴数量和积水速度只作示意。'
}else if(d<4){
name='热量去了哪里？';let h=d!==3&&heat
sliders=[['输入电功率',50,2200,50,power,' W',v=>power=v],[(h?'制热':'制冷')+'性能系数',1.2,6,.1,cop,'',v=>cop=v]]

calc=()=>{let q=Math.round(power*cop);return d===3&&mode?['正在化霜','制冷循环暂时停止，制冷性能系数不适用于此过程。']:[(h?'室内得到 ':d===3?'箱内移走 ':'室内移走 ')+q+' W',(h?'从室外吸收 '+(q-power)+' W，加上输入的 '+power+' W，合计送进房间。':(d===3?'厨房':'室外')+'共得到 '+(q+power)+' W，包含输入的 '+power+' W 电功。')]}
if(d===3&&mode)sliders=[]
extra='稳态近似，忽略管路损失和储热。放热功率 = 吸热功率 + 输入功率。性能系数 COP 是所需冷量或热量与电功之比，不能直接用全年能效 APF 代替。'
}else if(d===4){name='一箱热水要用多少电？';sliders=[['储水量',50,300,10,liters,' L',v=>liters=v],['制热性能系数',1.2,6,.1,cop,'',v=>cop=v]]
calc=()=>{let q=liters*4.186*35/3600;return ['约 '+(q/cop).toFixed(2)+' kWh 电','从 15 °C 加热至 50 °C，水吸收 '+q.toFixed(2)+' kWh 热量，约 '+(q-q/cop).toFixed(2)+' kWh 来自空气。']}
extra='Q = mcΔT，1 L 水按 1 kg 计算，比热容取 4.186 kJ/(kg·K)。假设性能系数不变，忽略水箱散热。'
}else if(d===5){name='筒壁处的向心加速度';sliders=[['内筒转速',mode?400:10,mode?1600:70,10,mode?rpm:40,' rpm',v=>mode?rpm=v:spin=v]]
calc=()=>{let g=.25*((mode?rpm:spin)*pi/30)**2/9.81;return ['约 '+g.toFixed(1)+' g','按半径 25 cm 计算。转速翻倍，所需向心加速度变成 4 倍。动画已放慢。']};extra='a = ω²r，ω = 2πn/60。数值指随筒壁转动的点。洗涤时衣物会落下，并不始终贴着筒壁。'
}else{name='排烟管内风速';sliders=[['实际风量',5,25,1,air,' m³/min',v=>air=v],['管道内径',12,24,1,area,' cm',v=>area=v]];calc=()=>['平均风速 '+(air/60/(pi*(area/200)**2)).toFixed(1)+' m/s','在风量相同时，管径越小，平均风速越高。实际风量也会随着管道阻力变化。'];extra='连续性关系 v = Q/A。用每秒流量除以圆管的截面积，忽略空气密度变化。'}
let lab=$('lab');lab.innerHTML='<h3>'+icon('lab',21)+name+'</h3>'+sliders.map(([txt,min,max,step,v,u],i)=>'<div class="row"><label for="slide'+i+'">'+txt+'</label><output id="val'+i+'">'+v+u+'</output></div><input type="range" id="slide'+i+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'">').join('')+(block&&!heat?'<div class="row"><label for="block">模拟排水管堵塞</label><button class="switch" role="switch" id="block" aria-label="模拟排水管堵塞"></button></div>':'')+'<div class="result" id="result" aria-live="polite"></div><details><summary>计算依据与假设</summary>'+extra+'</details>'
function recalc(){let [a,b,warn]=calc();$('result').innerHTML='<strong>'+a+'</strong>'+b;$('result').classList.toggle('warn',!!warn);if($('block')){$('block').classList.toggle('on',blocked);$('block').setAttribute('aria-checked',blocked)}}
sliders.forEach((row,i)=>{let r=$('slide'+i);function fill(){r.style.setProperty('--v',(r.value-r.min)/(r.max-r.min)*100+'%')}fill();r.oninput=()=>{fill();row[6](+r.value);$('val'+i).textContent=r.value+row[5];recalc()}})
if($('block'))$('block').onclick=()=>{blocked=!blocked;recalc()};recalc()}
let spin=40
function refresh(){
for(let [i,b] of [...$('nav').children].entries())b.classList.toggle('on',i===d)
$('heading').textContent=titles[d]
$('views').style.display=d?'none':'flex'
$('views').replaceChildren(...['室内机','室外机','整机循环','压缩机'].map((n,i)=>btn(n,()=>{view=i;style=1;part=['pan','comp','valve','roller'][i];build()},'',view===i)))
$('controls').style.display=!d&&view===3?'none':'flex';let modes=d<3?['制冷','制热','除湿']:d===3?['制冷','化霜']:d===4?['加热']:d===5?['洗涤','脱水']:['排烟']
$('controls').replaceChildren(...modes.map((n,i)=>{let b=btn(n,()=>{mode=i;spin=40;if(mode===2&&d<3)part='coil';if(!d&&view===1&&mode===2)part='out';if(d===3)part=i?'melt':'cold';build(false)},d<4?['cold','heat','drop'][i]:d===4?'heat':'',mode===i);if(i===1||d===4)b.classList.add('heat');return b}))
$('styles').replaceChildren(...['外观','内部','拆解',...(!d&&!view?['侧剖']:[])].map((n,i)=>btn(n,()=>{style=i;if(closed&&i!==0)part=(!d&&!view)?'pan':part;build()},['box','inner','expand','slice'][i],style===i)))
let legend=!d&&view===3?[['吸气腔','#71c6ff'],['压缩腔','#f48656']]:!d&&!view?(heat?[['暖风','#ffae78'],['接水槽','#53e0ca']]:[['空气流动','#86beff'],['冷凝水','#52eaff'],['制冷剂铜管','#e88e4f']]):d<3&&view?[['高温侧','#f58859'],['低温侧','#57b6ff']]:d===5?[['洗涤水','#54d9ff']]:d===6?[['含油气流','#ffda8c']]:[['低温侧','#65b9ff'],['高温侧','#f48b55']]
$('legend').innerHTML=ex?'零件已分离 · 流动路径已隐藏':legend.map(([n,c])=>'<span><b style="--col:'+c+'"></b>'+n+'</span>').join('')
$('parts').replaceChildren(...[...items].map(k=>new Option(info(k)[0],k)))
$('partcap').innerHTML=icon('box')+'部件解析';$('list').innerHTML=icon('list',16)+'部件目录'+icon('down',15)
pick(part);lab();anim.push(animWheel)}
$('parts').onchange=e=>pick(e.target.value)
$('nav').replaceChildren(...devs.map((n,i)=>btn(n,e=>{d=i;view=0;style=1;mode=i===5?1:0;part=['pan','fan','pump','cold','wrap','drum','blower'][i];power=i===3?150:800;cop=i===3?2:3.5;blocked=false;build();e.currentTarget.scrollIntoView({inline:'center',block:'nearest'})},['wall','tower','central','fridge','heater','washer','hood'][i])))
function zoom(f){camera.zoom=clamp(camera.zoom*f,.48,4);camera.updateProjectionMatrix()}
$('tools').append(btn('',()=>zoom(1.18),'plus',false,'放大'),btn('',()=>zoom(.84),'minus',false,'缩小'),document.createElement('i'),btn('',home,'reset',false,'视角复位'),btn('',e=>{labels=!labels;e.currentTarget.classList.toggle('on',labels);$('pins').hidden=!labels},'tag',true,'显示或隐藏标注'))
function player(){let b=$('play');b.innerHTML=icon(run?'pause':'play');b.title=run?'暂停动画':'播放动画';b.setAttribute('aria-label',b.title)}
$('play').onclick=()=>{run=!run;player()};player()
$('auto').innerHTML=icon('rotate');$('auto').onclick=()=>{auto=!auto;$('auto').classList.toggle('on',auto)}
$('hint').innerHTML='<span>'+icon('mouse',16)+'拖动旋转</span><span>滚轮 / 双指缩放</span><span>'+icon('hand',15)+'点击部件</span>'
$('help').innerHTML=icon('help',22);$('help').onclick=()=>$('modal').showModal();$('close').onclick=()=>$('modal').close()
document.addEventListener('keydown',e=>{if($('modal').open||/INPUT|SELECT|BUTTON/.test(e.target.tagName))return
if(e.code==='Space'){$('play').click();e.preventDefault()}
if(e.key==='0')home();if(e.key==='+'||e.key==='=')zoom(1.13);if(e.key==='-')zoom(.89)
if(e.key.startsWith('Arrow')){let s=new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));s.theta+=e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0;s.phi=clamp(s.phi+(e.key==='ArrowUp'?-.12:e.key==='ArrowDown'?.12:0),.1,pi-.1);camera.position.setFromSpherical(s).add(orbit.target);orbit.update();e.preventDefault()}})
function openChapter(){
let chapter=location.hash.slice(1)
if(['section','cycle','compressor','indoor'].includes(chapter)){
d=0;mode=0;view=chapter==='cycle'?2:chapter==='compressor'?3:0;style=chapter==='section'?3:1
part=view===3?'roller':view===2?'valve':'pan'
}
build()
}
window.addEventListener('hashchange',openChapter)
openChapter();requestAnimationFrame(tick)
