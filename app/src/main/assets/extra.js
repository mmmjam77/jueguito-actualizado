// Modelos CC0, mapas abiertos y mecánicas nuevas
const pick=re=>LIST.find(p=>re.test(p.split('/').pop()));
const WANT={floor:/^floor_tile_large\.gl/i,arch:/^(wall_arched|wall_doorway)[^/]*\.gl/i,spike:/spike/i,gem:/^(gem|crystal)[^/]*\.gl/i,crate:/^(box_large|crate|box_A)[^/]*\.gl/i,key:/^key[^/]*\.gl/i,coin:/^coin[^/]*\.gl/i,pillar:/^(pillar|column)[^/]*\.gl/i,torch:/^torch_lit[^/]*\.gl/i,barrel:/^barrel[^/]*\.gl/i,chest:/^chest[^/]*\.gl/i,tree:/^Tree[^/]*\.gl/i,rock:/^Rock[^/]*\.gl/i,banner:/^banner[^/]*\.gl/i};
const load=(n,url)=>new Promise(ok=>new T.GLTFLoader().load(url,m=>{MD[n]=m;ok()},undefined,ok));
const ready=Promise.all([...Object.entries(WANT).map(([n,re])=>pick(re)&&load(n,pick(re))),load('Skeleton_Mage','Skeleton_Mage.glb')]);
function prop(n,size,x,y,z,par){if(!MD[n])return null;const o=MD[n].scene.clone(true),g=new T.Group(),bb=new T.Box3().setFromObject(o),v=bb.getSize(new T.Vector3()),k=size/Math.max(v.x,v.y,v.z);
o.traverse(m=>{if(m.isMesh){const map=m.material.map;if(map)map.encoding=T.LinearEncoding;m.material=new T.MeshLambertMaterial({map,color:map?0xffffff:m.material.color})}});
o.scale.setScalar(k);o.position.y=-bb.min.y*k;g.add(o);g.position.set(x,y,z);(par||sc).add(g);return g}
function skin(m,n,size){if(prop(n,size,0,-size/2,0,m)){m.material.visible=false;m.children[0].visible=false}}
decor=function(b,w,wi,rnd){if(b.move||b.fall)return;const set=[['tree','rock'],['rock','barrel'],['tree','pillar'],['pillar','torch'],['torch','banner']][wi];
for(let j=0;j<4;j++)if(rnd()<.7)prop(set[j%2],j%2?1.4:3,b.x+(j%2?1:-1)*(b.w/2-.7),b.y,b.z+(j<2?1:-1)*(b.d/2-.7))};
let crates=[],crystals=[],winds=[],shots=[],dashT=0,cool=0,shotCool=0;
TIP.C=TIP.L='Explorá el mapa y juntá las 3 llaves. Empujá cajas, disparale Rayo a los cristales, subí por el viento (dejá apretado Saltar) y cruzá huecos con Dash.';
function hub(){
for(const o of[...sc.children])if(o!==hero&&o!==goal&&!o.isLight&&o!==sc.sun.target)sc.remove(o);
boxes=[];foes=[];gems=[];bars=[];keys=[];
let seed=lv*131+7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const wi=Math.floor(lv/PER),w=W[wi],side=lam({map:tex(w.side)}),mt=[side,side,lam({map:tex(w.top)}),side,side,side];
const h=plat(0,0,0,22,22,mt);check=h;decor(h,w,wi,rnd);
const item=(x,y,z,b,list,n)=>{const m=mesh(new T.OctahedronGeometry(.5),new T.MeshBasicMaterial({color:n=='key'?0xffc400:0x39e6ff}),x,y,z);m.add(new T.Group());m.b=b;list.push(m);skin(m,n,n=='key'?1.3:.9);return m};
for(let i=0;i<5;i++)foe(h,false,w.en,false);
const kinds=['caja','rayo','viento','dash'];kinds.splice(Math.floor(rnd()*4),1);
[[-1,0],[1,0],[0,-1]].forEach(([dx,dz],i)=>{const k=kinds[i],gap={caja:2,rayo:11,viento:4,dash:8.5}[k],dist=11+gap+8,x=dx*dist,z=dz*dist,y=k=='viento'?8:0;
const b=plat(x,y,z,16,16,mt);decor(b,w,wi,rnd);
for(let j=1;j<6;j++)item(dx*(11+gap*j/6),1.5+(k=='viento'?j*1.6:Math.sin(j/6*Math.PI)*1.5),dz*(11+gap*j/6),h,gems,'coin').b={m:{position:{x:dx*(11+gap*j/6)}}};
const key=()=>item(x+dx*4,y+1.5,z+dz*4,b,keys,'key');
if(k=='caja'){const plate=cube(2.4,.15,2.4,0xff5fa2,x+3,.08,z-3),c=cube(2,2,2,0xb9793f,x-3,1,z+3);skin(c,'crate',2);const hold=mesh(new T.BoxGeometry(.1,.1,.1),ink,x+dx*4,-9,z+dz*4);keys.push(hold);crates.push({c,plate,b,hold,key})}
else{key();for(let j=0;j<2+wi/2;j++)foe(b,false,w.en,j==0)}
if(k=='rayo'){const c=mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xb44cff}),dx*14.5-dz*4,2,dz*14.5+dx*4);crystals.push({c,go(){for(let j=0;j<4;j++)plat(dx*(12.4+j*2.75),0,dz*(12.4+j*2.75),3,3,mt)}})}
if(k=='viento'){const q=mesh(new T.CylinderGeometry(2,2,14,16,1,true),new T.MeshBasicMaterial({color:0xbff6ff,transparent:true,opacity:.28,side:T.DoubleSide}),dx*13,3,dz*13);winds.push(q)}});
goal.position.set(0,1.8,-7);if(MD.chest)prop('chest',1.8,3,0,-7);hud()}
const build1=build;build=function(){crates=[];crystals=[];winds=[];shots=[];build1();
if(type=='C'||type=='L')hub();else{for(const m of gems)skin(m,'coin',.9);for(const m of keys)skin(m,'key',1.3)}};
const foe1=foe;foe=function(b,big,c,fly){const f=foe1(b,big,c,fly);if(fly){const a=dress(f.g,'Skeleton_Mage',.7);if(a){a.play(/Walking_A|Running_A/);f.wings=[]}}return f};
function boton(t,r,b,fn){const d=document.createElement('div');d.className='b';d.textContent=t;d.style.cssText=`right:${r}px;bottom:${b}px;width:64px;height:64px`;d.onpointerdown=e=>{e.stopPropagation();if(!pause)fn()};document.body.appendChild(d)}
boton('Dash',30,135,()=>{if(cool<=0){dashT=.2;cool=.9;beep(700)}});
boton('Rayo',120,105,()=>{if(shotCool>0)return;shotCool=.5;let a=P.face,best=18;
for(const o of[...crystals.map(c=>c.c),...foes.map(f=>f.g)]){const d=Math.hypot(o.position.x-P.p.x,o.position.z-P.p.z);if(d<best){best=d;a=Math.atan2(o.position.x-P.p.x,o.position.z-P.p.z)}}
const m=ball(.3,0x8ffcff,P.p.x,P.p.y+1.2,P.p.z);shots.push({m,vx:Math.sin(a)*22,vz:Math.cos(a)*22,t:1});beep(1000)});
const step1=step;step=function(dt,t){const p=P.p;cool-=dt;shotCool-=dt;
if(dashT>0){dashT-=dt;p.x+=Math.sin(P.face)*18*dt;p.z+=Math.cos(P.face)*18*dt;P.vy=28*dt}
for(const q of winds){q.rotation.y+=dt*3;if(jh&&Math.hypot(p.x-q.position.x,p.z-q.position.z)<2.3&&p.y<11)P.vy=8}
step1(dt,t);
for(const q of crates){if(q.done)continue;const c=q.c.position,dx=c.x-p.x,dz=c.z-p.z;
if(Math.abs(dx)<1.35&&Math.abs(dz)<1.35&&Math.abs(p.y-q.b.y)<1.5){if(Math.abs(dx)>Math.abs(dz))c.x=p.x+Math.sign(dx)*1.35;else c.z=p.z+Math.sign(dz)*1.35}
c.x=Math.max(q.b.x-6,Math.min(q.b.x+6,c.x));c.z=Math.max(q.b.z-6,Math.min(q.b.z+6,c.z));
if(Math.hypot(c.x-q.plate.position.x,c.z-q.plate.position.z)<1){q.done=true;sc.remove(q.hold);keys.splice(keys.indexOf(q.hold),1);q.key();beep(1100,.4);hud()}}
for(const s of[...shots]){s.t-=dt;const m=s.m.position;m.x+=s.vx*dt;m.z+=s.vz*dt;
const c=crystals.find(c=>Math.hypot(m.x-c.c.position.x,m.z-c.c.position.z)<1.6),f=foes.find(f=>Math.hypot(m.x-f.g.position.x,m.z-f.g.position.z)<f.s+.6);
if(c){c.go();sc.remove(c.c);crystals.splice(crystals.indexOf(c),1);beep(1300,.4)}if(f)hit(f);
if(c||f||s.t<0){sc.remove(s.m);shots.splice(shots.indexOf(s),1)}}};
const intro1=intro;intro=()=>ready.then(intro1);

// Plataformas, portal, cristales, trampas y lava con recursos CC0
const oculto=new T.MeshBasicMaterial({visible:false});
let baldosa,arco,lavaTex;
const plat1=plat;plat=function(x,y,z,w,d,mt,move){const b=plat1(x,y,z,w,d,mt,move);if(!MD.floor)return b;
if(!baldosa){MD.floor.scene.updateMatrixWorld(true);let src;MD.floor.scene.traverse(m=>{if(m.isMesh&&!src)src=m});
const g=src.geometry.clone().applyMatrix4(src.matrixWorld);g.computeBoundingBox();const map=src.material.map;if(map)map.encoding=T.LinearEncoding;baldosa={g,map,bb:g.boundingBox}}
const nx=Math.max(1,Math.round(w/4)),nz=Math.max(1,Math.round(d/4)),s=baldosa.bb.getSize(new T.Vector3()),c=baldosa.bb.getCenter(new T.Vector3());
const im=new T.InstancedMesh(baldosa.g,new T.MeshLambertMaterial({map:baldosa.map}),nx*nz),o=new T.Object3D();
o.scale.set(w/nx/s.x,1.5/s.y,d/nz/s.z);
for(let i=0;i<nx*nz;i++){o.position.set(-w/2+(i%nx+.5)*w/nx-c.x*o.scale.x,.75-baldosa.bb.max.y*o.scale.y,-d/2+((i/nx|0)+.5)*d/nz-c.z*o.scale.z);o.updateMatrix();im.setMatrixAt(i,o.matrix)}
im.frustumCulled=false;b.m.add(im);b.m.material=oculto;b.tile=im;return b};
function cambiar(m,n,size){if(!prop(n,size,0,-size/2,0,m))return;m.material=oculto;for(const c of m.children)if(c.material===ink)c.visible=false}
const build2=build;build=function(){build2();
for(const b of boxes)if(b.tile&&(b.pad||b.fall))b.tile.material.color.set(b.pad?0xff6fb0:0xc9925a);
arco=prop('arch',4.5,goal.position.x,goal.position.y-1.8,goal.position.z);if(arco){goal.material=oculto;for(const c of goal.children)c.visible=false}
const luz=MD.gem?'gem':'torch';for(const c of crystals)cambiar(c.c,luz,2);
for(const q of bars)for(const s of q.g.children)cambiar(s,MD.spike?'spike':'torch',.8);
if(lava&&lavaTex){lava.material.map=lavaTex;lava.material.color.set(0xffffff);lava.material.needsUpdate=true}};
const step2=step;step=function(dt,t){step2(dt,t);if(arco)arco.visible=goal.visible;if(lava&&lavaTex)lavaTex.offset.x=t*.01};
if(window.LAVA)new T.TextureLoader().load('lava.jpg',x=>{x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(40,40);lavaTex=x});
