import * as THREE from 'three';
import './style.css';

const app=document.querySelector('#app');
app.innerHTML=`<canvas id="game"></canvas><div class="hud"><div class="top"><div><div class="brand">INFINITE <span style="color:#20e3b2">RACING</span></div><div class="hint">3D RACING · EARLY BUILD</div></div><div class="stats"><div class="panel stat"><small>DISTANCE</small><strong id="distance">0 m</strong></div><div class="panel stat"><small>LEVEL</small><strong id="level">01</strong></div></div></div><div class="center" id="welcome"><div class="panel intro"><div style="color:#20e3b2;font-weight:800;letter-spacing:.2em">THE ROAD NEVER ENDS</div><h1>INFINITE<br>RACING</h1><p>Dodge traffic, master the road and beat your distance record. This is the first playable 3D prototype. Online multiplayer is a separate server milestone.</p><button class="btn" id="start">START ENGINE</button></div></div><div class="controls"><div class="steer"><button class="control" id="left">←</button><button class="control" id="right">→</button></div><div class="hint">A / D or ← / → to steer · W / ↑ to accelerate</div><button class="control" id="brake">↓</button></div></div>`;
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('#game'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x091321);scene.fog=new THREE.Fog(0x091321,35,150);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,250);camera.position.set(0,7,12);camera.lookAt(0,0,-8);
scene.add(new THREE.HemisphereLight(0xa9d8ff,0x18202b,2));
const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.position.set(-8,16,8);sun.castShadow=true;scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,260),new THREE.MeshStandardMaterial({color:0x101c27,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.z=-80;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(18,260),new THREE.MeshStandardMaterial({color:0x242a33,roughness:.9}));road.rotation.x=-Math.PI/2;road.position.set(0,.015,-80);road.receiveShadow=true;scene.add(road);
const edgeMat=new THREE.MeshStandardMaterial({color:0x20e3b2,emissive:0x064c42});
for(const x of [-9,9]){const line=new THREE.Mesh(new THREE.BoxGeometry(.13,.06,260),edgeMat);line.position.set(x,.06,-80);scene.add(line);}
const dashes=[];for(let z=8;z>-240;z-=12){for(const x of [-3,3]){const m=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,5),new THREE.MeshStandardMaterial({color:0xe9f4ff}));m.position.set(x,.05,z);scene.add(m);dashes.push(m);}}
function makeCar(color=0x12d6ad){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(1.8,.55,3.5),new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.25}));body.position.y=.72;body.castShadow=true;g.add(body);const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.35,.65,1.65),new THREE.MeshStandardMaterial({color:0x142b40,metalness:.5,roughness:.2}));cabin.position.set(0,1.28,-.2);g.add(cabin);const glass=new THREE.Mesh(new THREE.BoxGeometry(1.22,.38,.08),new THREE.MeshStandardMaterial({color:0x9adfff,metalness:.3,roughness:.12}));glass.position.set(0,1.35,-1.04);g.add(glass);for(const x of [-.98,.98])for(const z of [-1.1,1.1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,16),new THREE.MeshStandardMaterial({color:0x080a0e,roughness:.8}));w.rotation.z=Math.PI/2;w.position.set(x,.43,z);g.add(w);}return g;}
const player=makeCar();player.position.set(0,0,5);scene.add(player);
const traffic=[];const colors=[0xff4d6d,0xffb84d,0x4d8dff,0xc18cff];
function spawnTraffic(z=-100){const car=makeCar(colors[Math.floor(Math.random()*colors.length)]);car.scale.setScalar(.92);car.position.set([-6,-3,3,6][Math.floor(Math.random()*4)],0,z);scene.add(car);traffic.push(car);}
for(let i=0;i<7;i++)spawnTraffic(-35-i*28);
let running=false,gameOver=false,speed=24,distance=0,steer=0;const keys={};const $=id=>document.getElementById(id);
function steerBy(v){steer=v;}
$('left').addEventListener('pointerdown',()=>steerBy(-1));$('right').addEventListener('pointerdown',()=>steerBy(1));for(const id of ['left','right'])$(id).addEventListener('pointerup',()=>steerBy(0));for(const id of ['left','right'])$(id).addEventListener('pointerleave',()=>steerBy(0));
$('brake').addEventListener('pointerdown',()=>speed=12);$('brake').addEventListener('pointerup',()=>speed=24);
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function start(){running=true;gameOver=false;distance=0;speed=24;player.position.x=0;$('welcome').classList.add('hidden');}
$('start').addEventListener('click',start);
function end(){running=false;gameOver=true;$('welcome').classList.remove('hidden');$('welcome').querySelector('h1').innerHTML='RACE<br>OVER';$('welcome').querySelector('p').textContent='Distance: '+Math.floor(distance)+' m · Tap below to race again.';$('start').textContent='RACE AGAIN';}
let last=0;function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-last)/1000,.04)||0;last=t;if(running){const direction=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0)||steer;player.position.x=THREE.MathUtils.clamp(player.position.x+direction*10*dt,-7,7);const boost=keys.w||keys.arrowup;speed=THREE.MathUtils.lerp(speed,boost?36:24,dt*1.5);distance+=speed*dt/3;for(const d of dashes){d.position.z+=speed*dt;if(d.position.z>12)d.position.z-=252;}for(const car of traffic){car.position.z+=speed*dt;if(car.position.z>13){car.position.z=-150-Math.random()*50;car.position.x=[-6,-3,3,6][Math.floor(Math.random()*4)];}if(Math.abs(car.position.z-player.position.z)<2.5&&Math.abs(car.position.x-player.position.x)<1.55)end();}$('distance').textContent=Math.floor(distance)+' m';$('level').textContent=String(1+Math.floor(distance/500)).padStart(2,'0');}camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.22,dt*3);camera.lookAt(player.position.x*.12,.5,-8);renderer.render(scene,camera);}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
