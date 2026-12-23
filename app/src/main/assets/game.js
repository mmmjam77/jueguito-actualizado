const $=i=>document.getElementById(i),T=THREE;
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.shadowMap.enabled=false;document.body.appendChild(R.domElement);
const cam=new T.PerspectiveCamera(65,1,.1,300);
function size(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}onresize=size;size();
function tex(base){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);
for(let i=0;i<900;i++){g.fillStyle=i%2?'#ffffff22':'#00000025';g.fillRect(Math.random()*128,Math.random()*128,2+Math.random()*5,2+Math.random()*5)}
g.strokeStyle='#0003';g.lineWidth=4;g.strokeRect(0,0,128,128);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const W=[
{n:'Pradera de Luma',sky:0x8fd3ff,top:'#4fae45',side:'#8a5a32',en:0xd84b6b,t:'La noche cayó sobre Luma. El Rey Sombra rompió el Gran Cristal. Vos sos Nilo, el último farolero: recuperá la luz.'},
{n:'Desierto Dorado',sky:0xffc97a,top:'#e3bd63',side:'#a9713d',en:0x7a3fb0,t:'La anciana Sira: «El primer fragmento te dio alas. Tocá Saltar en el aire para un doble salto».'},
{n:'Picos Helados',sky:0xc4def5,top:'#eaf6ff',side:'#6d8fb5',en:0x2f6fd0,t:'Un zorro de nieve te avisa: «Los guardianes de Sombra eran faroleros como vos. Liberalos».'},
{n:'Ruinas Antiguas',sky:0x6fa59a,top:'#7d8f6a',side:'#575d63',en:0xe07b25,t:'En las ruinas leés la verdad: el Rey Sombra rompió el cristal porque le temía a estar solo en la oscuridad.'},
{n:'Fortaleza Sombra',sky:0x2b1c46,top:'#6a4b83',side:'#33263f',en:0xff3b3b,t:'La última puerta. Sira: «No alcanza con vencerlo, Nilo. Llevale luz».'}];
const TYPES='CLCEACLECAEJ',PER=12,TOTAL=W.length*PER;
let lv=0;try{lv=+localStorage.getItem('lv')||0}catch(e){}
let sc,boxes,foes,gems,goal,boss,P,hero,sword,hp,got,pause=true,check;
const grad=new T.DataTexture(new Uint8Array([90,90,90,255,170,170,170,255,255,255,255,255]),3,1);grad.needsUpdate=true;
const lam=o=>new T.MeshToonMaterial({gradientMap:grad,...o}),ink=new T.MeshBasicMaterial({color:0x14101c,side:T.BackSide});
const outline=m=>{const o=new T.Mesh(m.geometry,ink);o.scale.setScalar(1.08);m.add(o);return m};
let legs,arms,cape,type,keys,waves,lava,bars;
function mesh(geo,mat,x,y,z,par){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;(par||sc).add(m);return m}
const ball=(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,16,12),lam({color:c}),x,y,z,p);
const cube=(a,b,c,col,x,y,z,p)=>mesh(new T.BoxGeometry(a,b,c),lam({color:col}),x,y,z,p);
function plat(x,y,z,w,d,mt,move){const m=mesh(new T.BoxGeometry(w,1.5,d),mt,x,y-.75,z);m.receiveShadow=true;const b={m,x,y,z,w,d,move,dx:0};boxes.push(b);return b}
function foe(b,big,c,fly){const g=new T.Group();sc.add(g);const k=big?2.2:.6;
outline(ball(k,c,0,k*.8,0,g)).scale.y*=.85;
for(const i of[-1,1]){ball(k*.24,0xffffff,i*k*.35,k,k*.82,g);ball(k*.12,0x111111,i*k*.35,k,k*1.02,g);
cube(k*.4,k*.1,k*.1,0x14101c,i*k*.35,k*1.3,k*.9,g).rotation.z=i*.4;
const h=mesh(new T.ConeGeometry(k*.2,k*.6,8),lam({color:big?0xffd23f:0xfff3d6}),i*k*.55,k*1.55,0,g);h.rotation.z=-i*.5}
const wings=fly?[-1,1].map(i=>{const q=new T.Group();g.add(q);q.position.set(i*.5,.6,0);outline(cube(1,.08,.55,0x3b2a55,i*.5,0,0,q));return q}):null;
g.position.set(b.x,b.y,b.z);const f={g,b,s:k,fly,wings,hp:big?8+Math.floor(lv/PER)*2:1+(lv>23),big,t:Math.random()*9,inv:0};foes.push(f);return f}
function decor(b,w,n,rnd){for(let j=0;j<4;j++){const x=b.x+(j%2?1:-1)*(b.w/2-.4),z=b.z+(j<2?1:-1)*(b.d/2-.4),y=b.y;if(b.move||b.fall||rnd()<.35)continue;
if(n==1){outline(cube(.35,1.6,.35,0x3f8f4a,x,y+.8,z));cube(.8,.25,.25,0x3f8f4a,x,y+1,z)}
else if(n==2)for(let i=0;i<3;i++)mesh(new T.ConeGeometry(.8-i*.2,.8,8),lam({color:i>1?0xffffff:0x2f6b5a}),x,y+.6+i*.45,z);
else if(n==3){outline(cube(.5,1+rnd()*2,.5,0xb9b6a5,x,y+.8,z))}
else if(n==4)mesh(new T.OctahedronGeometry(.5),new T.MeshBasicMaterial({color:0xc36bff}),x,y+.7,z).scale.y=2;
else{cube(.25,1,.25,0x7a4a28,x,y+.5,z);outline(ball(.7,0x3fae5a,x,y+1.5,z));ball(.18,[0xff6fa8,0xffe04a][j%2],x*.99,y+.15,z)}}}
function build(){
let seed=lv*997+13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const wi=Math.floor(lv/PER),w=W[wi];type=TYPES[lv%PER];
sc=new T.Scene();sc.background=new T.Color(w.sky);sc.fog=new T.Fog(w.sky,35,120);
sc.add(new T.HemisphereLight(0xffffff,0x445566,.7));
const sun=new T.DirectionalLight(0xfff2d0,.7);sun.castShadow=true;sc.add(sun,sun.target);sc.sun=sun;Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});
const M=(t,sd)=>[sd,sd,lam({map:tex(t)}),sd,sd,sd],side=lam({map:tex(w.side)}),mt=M(w.top,side),padM=M('#ff5fa2',side),fallM=M('#b98a5e',side);
boxes=[];foes=[];gems=[];bars=[];keys=[];boss=lava=null;waves=0;
let x=0,y=0,z=0,half=4.5,last=plat(0,0,0,9,9,mt);check=last;
const item=(geo,c,x,y,z,b,list)=>{const m=outline(mesh(geo,new T.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:.35}),x,y,z));m.b=b;list.push(m)};
const gemG=new T.OctahedronGeometry(.4);
const n=type=='A'?0:type=='J'?5:16+wi*2;
if(type=='A'){last=plat(0,0,-17,24,24,mt);z=-17;half=12;waves=3;decor(last,w,wi,rnd)}
for(let i=0;i<n;i++){
const end=i==n-1,r=rnd(),kind=end||type=='J'||i%3==0?'':r<.18?'move':r<.33?'pad':r<.5?'fall':r<.68?'bar':'';
const D=end?(type=='J'?24:9):kind=='bar'?8:4+rnd()*3;
z-=half+D/2+1.8+rnd();half=D/2;x+=(rnd()-.5)*5;y+=type=='E'?.6+rnd()*.7:rnd()*2.2-1;
last=plat(x,y,z,D,D,kind=='pad'?padM:kind=='fall'?fallM:mt,kind=='move'?rnd()*6+1:0);
last.pad=kind=='pad';last.fall=kind=='fall';
if(kind=='bar'){const g=new T.Group();g.position.set(x,y+.5,z);sc.add(g);for(let k=-6;k<=6;k++)ball(.28,k%2?0xff5a1f:0xffc21f,k*.55,0,0,g);bars.push({g,b:last,v:(rnd()<.5?-1:1)*(1.2+wi*.2)})}
decor(last,w,wi,rnd);
if(!end){item(gemG,0x39e6ff,x,y+(last.pad?5:1.2),z,last,gems);
if(!kind&&rnd()<.6)foe(last,false,w.en,rnd()<.3)}
if(type=='L'&&(i==2||i==7||i==12)){const q=i==7?-1:1,isl=plat(x+q*(half+4.5),y+.5,z,4,4,mt);item(new T.TorusKnotGeometry(.35,.12,48,8),0xffc400,isl.x,isl.y+1.3,z,isl,keys);foe(isl,false,w.en,true)}}
for(let i=0;i<50;i++){const c=ball(1+rnd()*3,0xffffff,(rnd()<.5?-1:1)*(18+rnd()*40),rnd()*30-18,-rnd()*200);c.scale.y=.45;c.castShadow=false}
if(type=='E'){lava=mesh(new T.PlaneGeometry(500,500),new T.MeshBasicMaterial({color:0xff4a12,transparent:true,opacity:.85}),0,-14,0);lava.rotation.x=-Math.PI/2}
goal=outline(mesh(new T.TorusGeometry(1.4,.25,10,28),new T.MeshBasicMaterial({color:0xffe08a}),x,y+1.8,z-half+1.5));
if(type=='J')boss=foe(last,true,w.en);
goal.visible=false;
hero=new T.Group();sc.add(hero);
outline(mesh(new T.CylinderGeometry(.3,.45,.75,10),lam({color:0x2457c5}),0,.85,0,hero));outline(ball(.45,0xf2bd8e,0,1.6,0,hero));
outline(mesh(new T.ConeGeometry(.55,.8,12),lam({color:0xd93636}),0,2.2,-.05,hero)).rotation.x=-.2;
for(const i of[-1,1]){ball(.09,0x111111,i*.16,1.65,.4,hero);ball(.1,0xd98c5f,i*.45,1.6,0,hero)}
const limb=(i,px,py,c)=>{const q=new T.Group();q.position.set(i*px,py,0);hero.add(q);outline(cube(.2,.5,.24,c,0,-.25,0,q));return q};
legs=[-1,1].map(i=>limb(i,.18,.52,0x4a2c1a));arms=[-1,1].map(i=>limb(i,.48,1.15,0xf2bd8e));
cape=outline(cube(.7,.85,.08,0xd93636,0,.8,-.45,hero));cube(.8,.12,.75,0xffd23f,0,.7,0,hero);
sword=new T.Group();sword.position.set(.55,.8,0);hero.add(sword);outline(cube(.12,.12,1.3,0xdffcff,0,0,.8,sword));cube(.45,.12,.12,0xffd23f,0,0,.15,sword);
hp=3;got=0;P={p:new T.Vector3(),vy:0,on:null,jumps:0,face:Math.PI,atk:0,inv:0};yaw=0;hud()}
function hud(){$('hud').textContent=`${W[Math.floor(lv/PER)].n}, nivel ${lv+1}/${TOTAL}   ${'❤️'.repeat(hp)}   💎 ${got}/${gems.length+got}${keys.length?'   🗝️ faltan '+keys.length:''}${waves?'   Oleadas: '+waves:''}${boss?'   Guardián: '+boss.hp:''}`}
let ac;function beep(f,d=.1){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function msg(t,fn){pause=true;jx=jy=0;$('m').innerHTML=`<p style="max-width:600px">${t}</p><b>Tocá para seguir</b>`;$('m').style.display='flex';
setTimeout(()=>$('m').onpointerdown=()=>{$('m').onpointerdown=null;$('m').style.display='none';if(fn)fn();else pause=false},500)}
const TIP={C:'Llegá al portal. El rosa rebota, el marrón se cae y el fuego se salta.',L:'Buscá las 3 llaves en las islas del costado para abrir el portal.',E:'¡Sube la lava! Corré hacia arriba.',A:'Sobreviví a 3 oleadas.',J:'Jefe: golpealo y esquivá sus embestidas.'};
function intro(){build();msg((lv%PER?'':`<b>${W[lv/PER].n}</b><br>${W[lv/PER].t}<br><br>`)+TIP[TYPES[lv%PER]]+'<br><small>Dejá apretado Saltar para planear.</small>')}
function hurt(){if(P.inv>0)return;hp--;P.inv=1.5;beep(110,.3);if(hp<=0){msg('Tu farol se apagó. Probemos de nuevo.',intro)}hud()}
function hit(f){if(f.inv>0)return;f.inv=.6;f.hp--;beep(300);if(f.hp<=0){sc.remove(f.g);foes.splice(foes.indexOf(f),1);if(f.big){boss=null;beep(900,.5)}}hud()}
function jump(){if(pause)return;const max=lv>=PER?2:1;if(P.on||P.jumps<max){P.jumps=P.on?1:P.jumps+1;P.vy=11;P.on=null;beep(520)}}
let jh=false,jx=0,jy=0,yaw=0,pitch=.45,move=null,look=null,lx,ly,sx,sy;
$('j').onpointerdown=e=>{e.stopPropagation();jh=true;jump()};$('j').onpointerup=$('j').onpointercancel=$('j').onpointerleave=()=>jh=false;
$('a').onpointerdown=e=>{e.stopPropagation();if(!pause&&P.atk<=0){P.atk=.35;beep(200)}};
R.domElement.onpointerdown=e=>{if(e.clientX<innerWidth*.45){move=e.pointerId;sx=e.clientX;sy=e.clientY}else{look=e.pointerId;lx=e.clientX;ly=e.clientY}};
onpointermove=e=>{if(e.pointerId===move){let a=(e.clientX-sx)/50,b=(e.clientY-sy)/50,l=Math.max(1,Math.hypot(a,b));jx=a/l;jy=b/l}
if(e.pointerId===look){yaw-=(e.clientX-lx)*.007;pitch=Math.max(.1,Math.min(1.2,pitch+(e.clientY-ly)*.005));lx=e.clientX;ly=e.clientY}};
onpointerup=onpointercancel=e=>{if(e.pointerId===move){move=null;jx=jy=0}if(e.pointerId===look)look=null};
function step(dt,t){
for(const b of boxes){if(b.ft>0){b.ft+=dt;b.off=b.ft>.8;b.m.position.y=b.y-.75-(b.off?(b.ft-.8)*15:Math.sin(t*50)*.08);if(b.ft>4){b.ft=0;b.off=false;b.m.position.y=b.y-.75}}if(b.move){const nx=b.x+Math.sin(t*1.2+b.move)*1.8;b.dx=nx-b.m.position.x;b.m.position.x=nx}}
const p=P.p,s=Math.sin(yaw),c=Math.cos(yaw),mx=c*jx+s*jy,mz=-s*jx+c*jy;
if(P.on)p.x+=P.on.dx;
p.x+=mx*8*dt;p.z+=mz*8*dt;if(Math.hypot(mx,mz)>.1)P.face=Math.atan2(mx,mz);
const oy=p.y;P.vy-=28*dt;if(jh&&P.vy<-3)P.vy=-3;p.y+=P.vy*dt;P.on=null;
for(const b of boxes){const dx=p.x-b.m.position.x,dz=p.z-b.z,ex=b.w/2+.3-Math.abs(dx),ez=b.d/2+.3-Math.abs(dz);if(b.off||ex<0||ez<0)continue;
if(P.vy<=0&&oy>=b.y-.25&&p.y<=b.y){p.y=b.y;P.vy=0;P.on=b;P.jumps=0;if(b.pad){P.vy=18;P.on=null;P.jumps=1;beep(660,.2)}else if(b.fall){b.ft=b.ft||.01}else if(!b.move)check=b}
else if(p.y<b.y-.25&&p.y+1.6>b.y-1.5){if(ex<ez)p.x+=Math.sign(dx)*ex;else p.z+=Math.sign(dz)*ez}}
if(p.y<-15){p.set(check.x,check.y+1,check.z);P.vy=0;P.inv=0;hurt()}
P.inv-=dt;P.atk-=dt;
const run=Math.hypot(jx,jy)>.1?Math.sin(t*14)*.9:0;legs[0].rotation.x=run;legs[1].rotation.x=-run;arms[0].rotation.x=-run;arms[1].rotation.x=P.atk>0?-1.5:run;cape.rotation.x=run||!P.on?.6:.1;
for(const q of bars){q.g.rotation.y+=q.v*dt;const a=q.g.rotation.y,dx=p.x-q.b.x,dz=p.z-q.b.z;if(Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<3.6&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<.55&&Math.abs(p.y-q.b.y)<.8)hurt()}
if(lava){lava.position.y+=(.7+lv*.005)*dt;if(p.y<lava.position.y){lava.position.y=-99;msg('Te alcanzó la lava. ¡Otra vez!',intro);return}}
for(const k of[...keys]){k.rotation.y+=dt*3;if(k.position.distanceTo(p)<1.8){sc.remove(k);keys.splice(keys.indexOf(k),1);beep(1200,.3);hud()}}
if(waves&&!foes.length){waves--;if(waves){for(let i=0;i<8-waves*2+Math.floor(lv/PER);i++){const b=boxes[1],f=foe(b,false,W[Math.floor(lv/PER)].en,i%3==0);f.g.position.set(b.x+Math.cos(i*2)*9,b.y,b.z+Math.sin(i*2)*9)}}hud()}
goal.visible=!keys.length&&!waves&&!boss;
hero.position.copy(p);hero.rotation.y=P.face;hero.visible=P.inv<=0||Math.floor(t*12)%2==0;
sword.rotation.y=P.atk>0?(P.atk/.35)*3-1.5:0;
for(const f of[...foes]){f.t+=dt;f.inv-=dt;const g=f.g.position,dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz),r=f.b.w/2-f.s;
const near=d<(f.big||type=='A'?30:6),charge=f.big&&f.t%3>2,v=(charge?9:f.big?2.5:2)*dt;
if(near&&d>.1){g.x+=dx/d*v;g.z+=dz/d*v;f.g.rotation.y=Math.atan2(dx,dz)}
g.x=Math.max(f.b.x-r,Math.min(f.b.x+r,g.x));g.z=Math.max(f.b.z-r,Math.min(f.b.z+r,g.z));
f.g.scale.y=1+Math.sin(f.t*(f.big&&f.t%3>1.4?30:6))*.08;
if(f.fly){g.y=f.b.y+.5+Math.sin(f.t*3)*.5;f.wings.forEach((q,i)=>q.rotation.z=(i?1:-1)*Math.sin(f.t*15)*.6)}const dy=p.y-g.y;
if(P.atk>0&&d<f.s+1.7&&Math.abs(dy)<f.s*2)hit(f);
else if(d<f.s+.35&&dy<f.s*1.7&&dy>-1){if(P.vy<-2&&dy>f.s*.7){hit(f);P.vy=11}else if(f.inv<=0)hurt()}}
for(const m of[...gems]){m.rotation.y+=dt*2;m.position.x=m.b.m.position.x;if(m.position.distanceTo(p)<1.8){sc.remove(m);gems.splice(gems.indexOf(m),1);got++;beep(880);if(got%10==0)hp=Math.min(5,hp+1);hud()}}
goal.rotation.z+=dt;
if(!pause&&goal.visible&&Math.hypot(p.x-goal.position.x,p.z-goal.position.z)<1.5&&Math.abs(p.y+1.8-goal.position.y)<2){
beep(700,.4);lv++;const fin=lv>=TOTAL;if(fin)lv=0;try{localStorage.setItem('lv',lv)}catch(e){}
msg(fin?'Nilo le acercó su farol al Rey Sombra. Ya no estaba solo. Luma volvió a brillar. ¡Fin!':'¡Nivel completado!',intro)}
sc.sun.position.set(p.x+8,p.y+18,p.z+6);sc.sun.target.position.copy(p);
cam.position.set(p.x+s*Math.cos(pitch)*9,p.y+1+Math.sin(pitch)*9,p.z+c*Math.cos(pitch)*9);cam.lookAt(p.x,p.y+1.2,p.z)}
let prev=0;function loop(ms){requestAnimationFrame(loop);const dt=Math.min((ms-prev)/1000,.033);prev=ms;if(!pause)step(dt,ms/1000);$('k').style.transform=`translate(${jx*30}px,${jy*30}px)`;R.render(sc,cam)}
let nt=0;setInterval(()=>{if(pause)return;const m=[0,4,7,12,7,4,2,5,9,14,9,5],i=nt++%48;beep((i%4?330:165)*2**((m[i%12]+[0,0,5,7][i/12|0])/12),.12)},210);
const MD={},NAMES=['Knight','Skeleton_Minion','Skeleton_Warrior'];let mix=[];
function dress(group,name,scale){const src=MD[name];if(!src)return;const o=T.SkeletonUtils.clone(src.scene);
o.traverse(n=>{if(/Offhand|2H_|Badge|Rectangle|Spike/.test(n.name))n.visible=false;if(n.isMesh){n.frustumCulled=false;const map=n.material.map;if(map)map.encoding=T.LinearEncoding;n.material=new T.MeshLambertMaterial({map})}});
while(group.children.length)group.remove(group.children[0]);o.scale.setScalar(scale);group.add(o);
const m=new T.AnimationMixer(o),a={group,m,cur:null,play(re){const c=src.animations.find(c=>re.test(c.name));if(!c||c===this.cur)return;if(this.cur)m.clipAction(this.cur).fadeOut(.15);m.clipAction(c).reset().fadeIn(.15).play();this.cur=c}};a.play(/^Idle$/);mix.push(a);return a}
const foe0=foe;foe=function(b,big,c,fly){const f=foe0(b,big,c,fly);if(!fly){const a=dress(f.g,big?'Skeleton_Warrior':'Skeleton_Minion',f.s*1.1);if(a)a.play(/Walking_A|Running_A/)}return f};
let ha;const build0=build;build=function(){mix=[];build0();ha=dress(hero,'Knight',.85)};
const step0=step;step=function(dt,t){step0(dt,t);if(ha)ha.play(P.atk>0?/1H_Melee_Attack_Slice/:!P.on?/Jump_Idle/:Math.hypot(jx,jy)>.1?/Running_A/:/^Idle$/);for(const a of mix)a.m.update(dt)};
$('hud').textContent='Cargando...';
Promise.all(NAMES.map(n=>new Promise(ok=>new T.GLTFLoader().load(n+'.glb',m=>{MD[n]=m;ok()},undefined,ok)))).then(()=>{intro();requestAnimationFrame(loop)});
