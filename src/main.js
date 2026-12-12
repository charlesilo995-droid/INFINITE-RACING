import * as THREE from 'three';
import './style.css';

const app=document.querySelector('#app');
app.innerHTML='<canvas id="game"></canvas><div class="hud"><div class="top"><div><div class="brand">INFINITE <span>RACING</span></div><div class="hint">OPEN ROAD · ENDLESS DRIVE</div></div><div class="stats"><div class="panel stat"><small>DISTANCE</small><strong id="distance">0 m</strong></div><div class="panel stat"><small>LEVEL</small><strong id="level">01</strong></div></div></div><div class="center" id="welcome"><div class="panel intro"><div class="eyebrow">THE ROAD NEVER ENDS</div><h1>INFINITE<br>RACING</h1><p>A clear, wide-open racing road. Steer freely, build speed and explore the distance ahead.</p><button class="btn" id="start">START ENGINE</button></div></div><div class="controls"><div class="steer"><button class="control" id="left" aria-label="Steer left">←</button><button class="control" id="right" aria-label="Steer right">→</button></div><div class="hint control-hint">DRAG LEFT OR RIGHT TO STEER</div><button class="control brake" id="brake" aria-label="Brake">↓</button></div></div>';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x83c9f2);
scene.fog=new THREE.Fog(0x83c9f2,260,950);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,1400);
camera.position.set(0,9,19);
camera.lookAt(0,1,-30);

scene.add(new THREE.HemisphereLight(0xe5f6ff,0x536b42,2.1));
const sun=new THREE.DirectionalLight(0xfff1d2,3.1);
sun.position.set(-35,65,25);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;
scene.add(sun);

const roadWidth=30, roadLength=720, roadCenter=-330;
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.MeshStandardMaterial({color:0x75a94c,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.set(0,-.12,-330);ground.receiveShadow=true;scene.add(ground);

const roadMat=new THREE.MeshStandardMaterial({color:0x303944,roughness:.88,metalness:.02});
const road=new THREE.Mesh(new THREE.PlaneGeometry(roadWidth,roadLength),roadMat);
road.rotation.x=-Math.PI/2;road.position.set(0,.015,roadCenter);road.receiveShadow=true;scene.add(road);

const shoulderMat=new THREE.MeshStandardMaterial({color:0xd5d7d1,roughness:.95});
for(const x of [-16.1,16.1]){
 const shoulder=new THREE.Mesh(new THREE.BoxGeometry(2.2,.12,roadLength),shoulderMat);
 shoulder.position.set(x,.02,roadCenter);scene.add(shoulder);
}
const edgeMat=new THREE.MeshStandardMaterial({color:0x00f0c0,emissive:0x00a985,emissiveIntensity:1.1});
for(const x of [-14.85,14.85]){
 const edge=new THREE.Mesh(new THREE.BoxGeometry(.22,.08,roadLength),edgeMat);
 edge.position.set(x,.12,roadCenter);scene.add(edge);
}
const dashMat=new THREE.MeshStandardMaterial({color:0xf8fbff,emissive:0x252d38});
const dashes=[];
for(let z=35;z>-roadLength;z-=22){
 const dash=new THREE.Mesh(new THREE.BoxGeometry(.22,.045,9),dashMat);
 dash.position.set(0,.07,z);scene.add(dash);dashes.push(dash);
}
for(const x of [-5,5]){
 const laneDashes=[];
 for(let z=35;z>-roadLength;z-=22){
  const dash=new THREE.Mesh(new THREE.BoxGeometry(.13,.035,8),new THREE.MeshStandardMaterial({color:0xcbd5df}));
  dash.position.set(x,.065,z);scene.add(dash);laneDashes.push(dash);
 }
 dashes.push(...laneDashes);
}

function makeCar(color=0x12d6ad){
 const g=new THREE.Group();
 const paint=new THREE.MeshStandardMaterial({color,metalness:.48,roughness:.24});
 const dark=new THREE.MeshStandardMaterial({color:0x111923,metalness:.25,roughness:.35});
 const glass=new THREE.MeshStandardMaterial({color:0x9fe4ff,metalness:.32,roughness:.12});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.05,.62,4.05),paint);
 body.position.y=.82;body.castShadow=true;g.add(body);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.82,.16,1.2),paint);hood.position.set(0,1.12,-1.28);g.add(hood);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.48,.72,1.9),glass);
 cabin.position.set(0,1.38,.15);cabin.castShadow=true;g.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.45,.12,1.15),paint);roof.position.set(0,1.77,.25);g.add(roof);
 const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.08,.22,.22),dark);bumper.position.set(0,.55,-2.05);g.add(bumper);
 const grille=new THREE.Mesh(new THREE.BoxGeometry(.75,.18,.035),dark);grille.position.set(0,.76,-2.08);g.add(grille);
 const lampMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:2});
 for(const x of [-.72,.72]){
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.38,.16,.06),lampMat);lamp.position.set(x,.94,-2.08);g.add(lamp);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.42,.15,.06),new THREE.MeshStandardMaterial({color:0xff2525,emissive:0xb00000,emissiveIntensity:1.5}));tail.position.set(x,.91,2.06);g.add(tail);
 }
 const wheels=[];
 for(const x of [-1.05,1.05])for(const z of [-1.32,1.32]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,24),dark);
  wheel.rotation.z=Math.PI/2;wheel.position.set(x,.48,z);wheel.castShadow=true;g.add(wheel);wheels.push(wheel);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.25,16),new THREE.MeshStandardMaterial({color:0xc9d4df,metalness:.8,roughness:.2}));
  hub.rotation.z=Math.PI/2;hub.position.set(x,.48,z);g.add(hub);
 }
 g.userData.wheels=wheels;
 return g;
}
const player=makeCar();player.position.set(0,0,8);scene.add(player);

const scenery=[];
const treeTrunk=new THREE.MeshStandardMaterial({color:0x70462b,roughness:1});
const leafMats=[0x168c4d,0x2eb85c,0x5bc85b,0x137a58].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
const rockMats=[0x8a9aab,0xa9b4bf,0x647789].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
const signMat=new THREE.MeshStandardMaterial({color:0x075b76,emissive:0x032b42,emissiveIntensity:.5});
function addTree(x,z,scale){
 const group=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.5,8),treeTrunk);trunk.position.y=1.25;group.add(trunk);
 for(let i=0;i<3;i++){
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.45-i*.18,2.5,9),leafMats[(Math.random()*leafMats.length)|0]);
  crown.position.y=2.7+i*.82;group.add(crown);
 }
 group.position.set(x,0,z);group.scale.setScalar(scale);group.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 scene.add(group);scenery.push({group,z,kind:'tree'});
}
function addRock(x,z,scale){
 const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1.8,1),rockMats[(Math.random()*rockMats.length)|0]);
 rock.position.set(x,1,z);rock.scale.set(scale,scale*.8,scale*1.3);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;
 scene.add(rock);scenery.push({group:rock,z,kind:'rock'});
}
function addSign(x,z){
 const group=new THREE.Group();
 const post=new THREE.Mesh(new THREE.BoxGeometry(.18,5,.18),darkenMat);post.position.y=2.5;group.add(post);
 const board=new THREE.Mesh(new THREE.BoxGeometry(5.4,2.1,.25),signMat);board.position.y=5.1;group.add(board);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(4.5,.12,.28),new THREE.MeshStandardMaterial({color:0x00f2c2,emissive:0x00a889,emissiveIntensity:1.4}));stripe.position.set(0,5.1,.16);group.add(stripe);
 group.position.set(x,0,z);scene.add(group);scenery.push({group,z,kind:'sign'});
}
const darkenMat=new THREE.MeshStandardMaterial({color:0x293746,metalness:.35,roughness:.5});
for(let i=0;i<44;i++){
 const z=25-i*19;
 const side=i%2===0?-1:1;
 addTree(side*(23+Math.random()*22),z,.8+Math.random()*.9);
 if(i%3===0)addRock(-side*(24+Math.random()*18),z-8,.8+Math.random()*.7);
 if(i%8===0)addSign(side*21,z-12);
}
// Distant mountain silhouettes give the horizon depth without entering the driving lane.
const mountainMat=new THREE.MeshStandardMaterial({color:0x718d9b,roughness:1});
for(let i=0;i<18;i++){
 const m=new THREE.Mesh(new THREE.ConeGeometry(28+Math.random()*20,45+Math.random()*35,5),mountainMat);
 m.position.set((i-9)*85,12,-540-Math.random()*120);m.rotation.y=Math.random()*Math.PI;scene.add(m);
}

let running=false,speed=0,distance=0,steer=0,braking=false;
const keys={};
const $=id=>document.getElementById(id);
function setSteer(v){steer=v;}
function bindHold(id,down,up){
 const el=$(id);
 el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);down();});
 const release=e=>{if(e)e.preventDefault();up();};
 el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);
}
bindHold('left',()=>setSteer(-1),()=>setSteer(0));
bindHold('right',()=>setSteer(1),()=>setSteer(0));
bindHold('brake',()=>braking=true,()=>braking=false);

let dragPointer=null,dragX=0;
canvas.style.touchAction='none';
canvas.addEventListener('pointerdown',e=>{if(!running)return;dragPointer=e.pointerId;dragX=e.clientX;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==dragPointer)return;setSteer(THREE.MathUtils.clamp((e.clientX-dragX)/90,-1,1));});
function stopDrag(e){if(e.pointerId===dragPointer){dragPointer=null;setSteer(0);}}
canvas.addEventListener('pointerup',stopDrag);canvas.addEventListener('pointercancel',stopDrag);canvas.addEventListener('lostpointercapture',stopDrag);

addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(k))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
function start(){
 running=true;distance=0;speed=0;steer=0;braking=false;player.position.set(0,0,8);
 for(const item of scenery){item.z=item.group.position.z;}
 $('welcome').classList.add('hidden');$('welcome').querySelector('h1').innerHTML='INFINITE<br>RACING';
 $('welcome').querySelector('p').textContent='A clear, wide-open racing road. Steer freely, build speed and explore the distance ahead.';
 $('start').textContent='START ENGINE';
}
$('start').addEventListener('click',start);

const clock=new THREE.Clock();
let last=0;
function animate(t){
 requestAnimationFrame(animate);
 const dt=Math.min((t-last)/1000,.04)||0;last=t;
 if(running){
  const keyDirection=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);
  const direction=keyDirection||steer;
  const targetSpeed=braking||keys.s||keys.arrowdown?0:keys.w||keys.arrowup?48:34;
  speed=THREE.MathUtils.lerp(speed,targetSpeed,dt*(targetSpeed<speed?3.8:1.15));
  player.position.x=THREE.MathUtils.clamp(player.position.x+direction*(7.8+speed*.13)*dt,-12.2,12.2);
  player.rotation.z=THREE.MathUtils.lerp(player.rotation.z,-direction*.11,dt*5);
  player.rotation.y=THREE.MathUtils.lerp(player.rotation.y,-direction*.075,dt*4);
  for(const wheel of player.userData.wheels)wheel.rotation.x-=speed*dt*.18;
  const travel=speed*dt;
  distance+=travel/3;
  for(const d of dashes){d.position.z+=travel;if(d.position.z>30)d.position.z-=roadLength;}
  for(const item of scenery){
   item.z+=travel;
   if(item.z>35){item.z=-roadLength- Math.random()*90;item.group.position.z=item.z;}
   else item.group.position.z=item.z;
  }
  $('distance').textContent=Math.floor(distance)+' m';
  $('level').textContent=String(1+Math.floor(distance/500)).padStart(2,'0');
 }
 camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.25,dt*2.5);
 camera.lookAt(player.position.x*.16,1,-34);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.setSize(innerWidth,innerHeight);
});
window.addEventListener('blur',()=>{steer=0;braking=false;});
