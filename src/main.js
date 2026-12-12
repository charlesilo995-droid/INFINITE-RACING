import * as THREE from 'three';
import './style.css';

const app=document.querySelector('#app');
app.innerHTML=`
<canvas id="race-canvas"></canvas>
<div id="broadcast-hud" class="hidden">
 <div class="pos-badge"><small>POSITION</small><strong id="hud-pos">1st</strong><span id="hud-course">STORM TIMBER RANCH</span></div>
 <div class="lap-pill">LAP <b id="hud-lap">1</b> / 2</div>
 <div class="speed-box"><small>KM/H</small><strong id="hud-speed">0</strong><div class="speed-track"><i id="speed-fill"></i></div></div>
 <div class="hud-util"><button id="reset">[R] RESET</button><button id="sound">SFX: ON</button><button id="garage">GARAGE</button></div>
 <div id="countdown" class="countdown hidden">3</div><div id="toast" class="toast hidden"></div>
 <div class="nitro-wrap"><button id="nitro" class="nitro">⚡<b>N₂O</b></button><small id="nitro-value">100%</small></div>
 <div class="drive-bar"><div><button id="left" class="drive">◀</button><button id="right" class="drive">▶</button></div><div><button id="brake" class="drive">REV</button><button id="gas" class="drive gas">GAS</button></div></div>
</div>
<div id="garage-modal" class="overlay"><div class="menu-card">
 <div class="eyebrow">INFINITE RACING • CIRCUIT EDITION</div><h1>STORM RANCH<br><span>RACE MASTER</span></h1>
 <p>Race stormy countryside circuits, challenge AI rivals, hit boost pads and launch ramps. Two-lap sprints. The road never ends.</p>
 <label>SELECT CIRCUIT</label><div class="course-grid">
 <button class="course active" data-course="ranch"><b>STORM TIMBER RANCH</b><small>Barns • Timber • Ramps</small></button>
 <button class="course" data-course="silo"><b>SILO RIDGE RUSH</b><small>High Hills • Fast Curves</small></button>
 <button class="course" data-course="canyon"><b>CANYON BLITZ</b><small>Sweeps • Nitro Jumps</small></button></div>
 <label>CAR PAINT</label><div class="paint-grid"><button class="paint active" data-color="#ff5a36" style="background:#ff5a36">CORAL GT</button><button class="paint" data-color="#38bdf8" style="background:#38bdf8">SKY RS</button><button class="paint" data-color="#fbbf24" style="background:#fbbf24">GOLD V8</button><button class="paint" data-color="#10b981" style="background:#10b981">TURF R</button></div>
 <button id="start" class="start">▶ START RACE</button><button id="multiOpen" class="secondary">🌐 ONLINE MULTIPLAYER</button>
 <small class="tip">SWIPE LEFT / RIGHT TO STEER • TAP TO START • AUTO ACCELERATION</small>
 </div></div>
<div id="finish-modal" class="overlay hidden"><div class="menu-card"><div class="eyebrow">🏁 SPRINT COMPLETE</div><h1 id="finish-title">RACE FINISHED</h1><p id="finish-detail"></p><div id="standings"></div><button id="rematch" class="start">↻ REMATCH</button><button id="finish-garage" class="secondary">GARAGE & COURSES</button></div></div>
<div id="multiPanel" class="overlay hidden"><div class="menu-card"><div class="eyebrow">ONLINE RACING • UP TO 24 PLAYERS</div><h2>RACE WITH FRIENDS</h2><p>Create a room and share its code, or join another driver.</p><input id="multiName" maxlength="18" placeholder="Your racer name" value="Racer"><button id="multiCreate" class="start">CREATE RACE ROOM</button><div class="join-row"><input id="multiCode" maxlength="6" placeholder="ROOM CODE"><button id="multiJoin">JOIN</button></div><strong id="multiRoomCode"></strong><p id="multiMessage">Not connected</p><button id="multiClose" class="secondary">CLOSE</button></div></div>
`;

const style=document.createElement('style');
style.textContent=`
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700;800&family=JetBrains+Mono:wght@600;800&display=swap');
*{box-sizing:border-box}html,body,#app{margin:0;width:100%;height:100%;overflow:hidden;background:#050811;color:#f8fafc;font-family:'Chakra Petch',sans-serif;touch-action:none}#race-canvas{width:100%;height:100%;display:block}.hidden{display:none!important}
#broadcast-hud{position:fixed;inset:0;z-index:5;pointer-events:none}.pos-badge,.lap-pill,.speed-box,.hud-util,.nitro-wrap,.drive-bar{position:absolute}.pos-badge{top:14px;left:14px;padding:8px 13px;background:#0b1a31dc;border:1px solid #7dd3fc55;border-radius:12px;display:grid;gap:1px}.pos-badge small,.speed-box small{font-size:10px;color:#93c5fd;font-weight:800;letter-spacing:.12em}.pos-badge strong{font-size:28px;font-style:italic}.pos-badge span{font:9px 'JetBrains Mono';color:#7dd3fc}.lap-pill{top:15px;left:50%;transform:translateX(-50%);border:1px solid #ffffff33;background:#080d16dc;border-radius:30px;padding:8px 18px;font-size:11px}.lap-pill b{color:#fbbf24;font-size:20px;margin:0 5px}.speed-box{top:10px;right:14px;text-align:right;display:grid}.speed-box strong{font:italic 32px 'JetBrains Mono'}.speed-track{height:4px;width:100px;background:#ffffff33;border-radius:8px}.speed-track i{display:block;height:100%;width:0;background:linear-gradient(90deg,#38bdf8,#f59e0b,#ef4444)}.hud-util{top:82px;right:12px;display:flex;gap:5px;pointer-events:auto}.hud-util button,.drive,.nitro{background:#080e1bd9;color:white;border:1px solid #ffffff44;border-radius:9px;padding:8px;font:700 10px 'JetBrains Mono'}.nitro-wrap{right:15px;bottom:115px;display:grid;justify-items:center;gap:5px;pointer-events:auto}.nitro{width:66px;height:66px;border-radius:50%;font-size:20px;border:2px solid #7dd3fc;box-shadow:0 0 22px #38bdf866}.nitro b{display:block;font:800 12px 'Chakra Petch'}.nitro.active{background:#f59e0b;color:#111}.nitro-wrap small{background:#111827;padding:3px 7px;border-radius:5px;color:#fde047;font:10px 'JetBrains Mono'}.drive-bar{bottom:14px;left:14px;right:14px;display:flex;justify-content:space-between;pointer-events:none}.drive-bar>div{display:flex;gap:9px;pointer-events:auto}.drive{width:58px;height:58px;font:800 13px 'Chakra Petch';background:#090f20c9;backdrop-filter:blur(5px)}.drive:active,.drive.active{background:#ff5a36}.drive.gas{width:68px;height:66px;border-color:#fbbf2488}.countdown{position:absolute;top:32%;left:50%;transform:translate(-50%,-50%);font-size:82px;font-style:italic;color:#fbbf24;text-shadow:0 0 35px #f59e0b}.toast{position:absolute;top:140px;left:50%;transform:translateX(-50%);background:#101827;border:1px solid #fbbf24;padding:8px 14px;border-radius:8px;font:11px 'JetBrains Mono'}
.overlay{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:14px;background:#030711d9;backdrop-filter:blur(7px);overflow:auto}.menu-card{width:min(700px,100%);max-height:94vh;overflow:auto;background:#0b1221f5;border:1px solid #ff765b88;border-radius:18px;padding:22px;box-shadow:0 24px 80px #000b}.eyebrow{display:inline-block;background:#ff5a3625;color:#ff9d85;border:1px solid #ff5a3666;border-radius:6px;padding:5px 9px;font:10px 'JetBrains Mono'}.menu-card h1{font-size:clamp(29px,7vw,46px);line-height:.98;font-style:italic;margin:13px 0}.menu-card h1 span{color:#ff7e5f}.menu-card p{color:#bdc9d8;font-size:13px;line-height:1.5}.menu-card label{display:block;margin:17px 0 7px;color:#94a3b8;font-size:10px;font-weight:800;letter-spacing:.1em}.course-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.course{min-width:0;padding:12px 7px;background:#111c30;border:1px solid #ffffff24;color:#fff;border-radius:10px;text-align:left}.course b,.course small{display:block}.course b{font-size:11px}.course small{font-size:9px;color:#94a3b8;margin-top:5px}.course.active{border-color:#ff7e5f;background:#ff5a362b}.paint-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.paint{height:37px;border:2px solid transparent;border-radius:8px;font-size:10px;font-weight:800;color:#07111a}.paint.active{border-color:white;box-shadow:0 0 12px #ffffff77}.start,.secondary,#multiJoin{width:100%;padding:13px;border:0;border-radius:10px;margin-top:14px;font:800 14px 'Chakra Petch';cursor:pointer}.start{background:linear-gradient(135deg,#ff7e5f,#e63e1e);color:white}.secondary{background:#1e293b;color:#e2e8f0;margin-top:8px}.tip{display:block;text-align:center;color:#8190a5;font:9px 'JetBrains Mono';margin-top:13px}.menu-card input{width:100%;padding:13px;background:#070d19;border:1px solid #ffffff35;border-radius:9px;color:white;margin:8px 0;font-size:15px}.join-row{display:flex;gap:8px}.join-row input{min-width:0}.join-row button{width:90px;flex:none;background:#26374f;color:white;border:0;border-radius:9px;margin:8px 0}.menu-card #multiRoomCode{display:block;text-align:center;color:#20e3b2;font:800 25px 'JetBrains Mono';letter-spacing:.2em}
@media(max-width:520px){.course-grid{grid-template-columns:1fr}.course{padding:10px}.menu-card{padding:17px}.hud-util{top:88px}.pos-badge span{max-width:120px}.lap-pill{top:17px}.speed-box{right:10px}.drive-bar{bottom:12px}}
`;
document.head.appendChild(style);

const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({canvas:$('race-canvas'),antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.3,900);
scene.add(new THREE.HemisphereLight(0xa4b8ce,0x2d3a24,1.5));
const sun=new THREE.DirectionalLight(0xffe6c2,2);sun.position.set(100,150,80);sun.castShadow=false;scene.add(sun);
const TRACK_W=22, HALF=11, LAPS=2;
const courses={
 ranch:{name:'STORM TIMBER RANCH',road:0x5c4738,grass:0x3b4d2b,sky:0x2c3a4b,nodes:[[0,170,.6],[95,170,1.2],[168,105,3.4],[175,-10,5.2],[118,-115,3.6],[25,-135,2],[-75,-125,4],[-162,-55,2.6],[-172,68,1.2],[-102,162,.6]]},
 silo:{name:'SILO RIDGE RUSH',road:0x4f463e,grass:0x354728,sky:0x273547,nodes:[[0,185,1],[115,180,3.8],[192,92,6.4],[155,-25,4.5],[188,-135,7.2],[45,-175,5],[-85,-160,6.2],[-188,-65,3.6],[-145,62,2.2],[-110,175,1]]},
 canyon:{name:'CANYON BLITZ',road:0x574134,grass:0x424a28,sky:0x333c4c,nodes:[[0,175,.5],[110,165,2.2],[195,75,4.8],[140,-35,2.8],[195,-145,5.6],[60,-185,3.2],[-65,-145,4.6],[-185,-90,2.5],[-195,55,1.4],[-115,165,.5]]}
};
let courseKey='ranch',paintColor='#ff5a36',world=new THREE.Group(),track=[],trackLength=0,ramps=[],pads=[],trees=[],windmills=[],rain;
scene.add(world);
function spline(a,b,c,d,t){const t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)}
function buildTrack(key){
 const def=courses[key],raw=def.nodes,pts=[],steps=32;
 for(let i=0;i<raw.length;i++){const p0=raw[(i-1+raw.length)%raw.length],p1=raw[i],p2=raw[(i+1)%raw.length],p3=raw[(i+2)%raw.length];for(let s=0;s<steps;s++){let t=s/steps;pts.push({x:spline(p0[0],p1[0],p2[0],p3[0],t),y:spline(p0[2],p1[2],p2[2],p3[2],t),z:spline(p0[1],p1[1],p2[1],p3[1],t)});}}
 trackLength=0;track=pts.map((p,i)=>{const n=pts[(i+1)%pts.length],pr=pts[(i-1+pts.length)%pts.length],dx=n.x-pr.x,dz=n.z-pr.z,yaw=Math.atan2(dz,dx),rightX=-Math.sin(yaw),rightZ=Math.cos(yaw);if(i)trackLength+=Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z);return {...p,yaw,rightX,rightZ,s:trackLength};});
 const pos=[],idx=[],shoulder=[];track.forEach((p,i)=>{pos.push(p.x-p.rightX*HALF,p.y+.04,p.z-p.rightZ*HALF,p.x+p.rightX*HALF,p.y+.04,p.z+p.rightZ*HALF);shoulder.push(p.x-p.rightX*(HALF+3),p.y-.02,p.z-p.rightZ*(HALF+3),p.x+p.rightX*(HALF+3),p.y-.02,p.z+p.rightZ*(HALF+3));const j=(i+1)%track.length;idx.push(i*2,j*2,i*2+1,i*2+1,j*2,j*2+1);});
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(shoulder,3));sg.setIndex(idx);sg.computeVertexNormals();
 world.clear();ramps=[];pads=[];trees=[];windmills=[];
 scene.background=new THREE.Color(def.sky);scene.fog=new THREE.FogExp2(def.sky,.0028);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),new THREE.MeshStandardMaterial({color:def.grass,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;world.add(ground);
 const road=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:def.road,roughness:.86,side:THREE.DoubleSide}));road.receiveShadow=true;world.add(road);
 world.add(new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:0x454b2b,roughness:1,side:THREE.DoubleSide})));
 const stripeMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5});for(let i=0;i<track.length;i+=5){const p=track[i],m=new THREE.Mesh(new THREE.BoxGeometry(.24,.04,2.5),stripeMat);m.position.set(p.x,p.y+.09,p.z);m.rotation.y=-p.yaw;world.add(m);}
 const red=new THREE.MeshStandardMaterial({color:0xdc2626}),white=new THREE.MeshStandardMaterial({color:0xf8fafc});
 for(let i=0;i<track.length;i+=3){const p=track[i],mat=(Math.floor(i/3)%2)?white:red;for(const side of [-1,1]){const curb=new THREE.Mesh(new THREE.BoxGeometry(2.3,.16,.55),mat);curb.position.set(p.x+p.rightX*side*(HALF-.25),p.y+.12,p.z+p.rightZ*side*(HALF-.25));curb.rotation.y=-p.yaw;world.add(curb);}}
 for(let i=0;i<track.length;i+=18){const p=track[i];for(const side of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.3,1.3,.3),new THREE.MeshStandardMaterial({color:0x765337}));post.position.set(p.x+p.rightX*side*14,p.y+.65,p.z+p.rightZ*side*14);world.add(post);}}
 // Ranch landmarks and tree line
 for(let i=0;i<42;i++){const p=track[(i*37+12)%track.length],side=i%2?1:-1,x=p.x+p.rightX*side*(26+(i%4)*7),z=p.z+p.rightZ*side*(26+(i%4)*7);const group=new THREE.Group();group.position.set(x,p.y,z);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,3,7),new THREE.MeshStandardMaterial({color:0x5c3b25}));trunk.position.y=1.5;group.add(trunk);for(let k=0;k<3;k++){const cone=new THREE.Mesh(new THREE.ConeGeometry(3.2-k*.65,5,8),new THREE.MeshStandardMaterial({color:0x1f4e2b}));cone.position.y=4.2+k*2.2;group.add(cone);}world.add(group);trees.push(group);}
 // barns, silos, timber stacks and windmills
 for(let i=0;i<3;i++){const p=track[(i*track.length/3)|0],side=i%2?1:-1,g=new THREE.Group();g.position.set(p.x+p.rightX*34,p.y,p.z+p.rightZ*34);const barn=new THREE.Mesh(new THREE.BoxGeometry(16,9,12),new THREE.MeshStandardMaterial({color:0x991b1b}));barn.position.y=4.5;g.add(barn);const roof=new THREE.Mesh(new THREE.ConeGeometry(11,5,4),new THREE.MeshStandardMaterial({color:0x1e293b}));roof.position.y=11;roof.rotation.y=Math.PI/4;g.add(roof);const silo=new THREE.Mesh(new THREE.CylinderGeometry(3,3,18,16),new THREE.MeshStandardMaterial({color:0xdbe3e9,metalness:.25}));silo.position.set(11,9,-2);g.add(silo);world.add(g);}

 // Modern circuit district: low-poly towers, illuminated windows, grandstands and street lamps.
 const buildingMats=[0x26384d,0x34465a,0x475569,0x1e293b].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.82,metalness:.12}));
 const windowMat=new THREE.MeshBasicMaterial({color:0x9bdcff});
 for(let i=0;i<18;i++){
  const p=track[Math.floor((i+.4)*track.length/18)];
  for(const side of [-1,1]){
   const offset=side*(31+(i%3)*5),g=new THREE.Group();
   g.position.set(p.x+p.rightX*offset,p.y,p.z+p.rightZ*offset);
   g.rotation.y=-p.yaw;
   const w=8+(i%3)*2,h=12+(i%5)*5,d=8+(i%2)*3;
   const tower=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[i%buildingMats.length]);tower.position.y=h/2;g.add(tower);
   const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.5,.45,d+.5),new THREE.MeshStandardMaterial({color:0x111827,metalness:.45}));roof.position.y=h+.2;g.add(roof);
   for(let floor=1;floor<Math.floor(h/3);floor++)for(let col=-1;col<=1;col++){
    const win=new THREE.Mesh(new THREE.BoxGeometry(1.05,.8,.055),windowMat);
    win.position.set(col*w*.27,floor*2.5,side>0?d/2+.035:-d/2-.035);
    g.add(win);
   }
   world.add(g);
  }
 }
 const lampPoleMat=new THREE.MeshStandardMaterial({color:0x334155,metalness:.75,roughness:.28});
 const lampGlow=new THREE.MeshBasicMaterial({color:0xfff1c2});
 for(let i=0;i<track.length;i+=22){
  const p=track[i];
  for(const side of [-1,1]){
   const x=p.x+p.rightX*side*15,z=p.z+p.rightZ*side*15;
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,7,8),lampPoleMat);pole.position.set(x,p.y+3.5,z);world.add(pole);
   const arm=new THREE.Mesh(new THREE.BoxGeometry(2.3,.13,.13),lampPoleMat);arm.position.set(x-p.rightX*side*1.05,p.y+6.8,z-p.rightZ*side*1.05);arm.rotation.y=-p.yaw;world.add(arm);
   const bulb=new THREE.Mesh(new THREE.SphereGeometry(.32,8,6),lampGlow);bulb.position.set(x-p.rightX*side*2,p.y+6.65,z-p.rightZ*side*2);world.add(bulb);
  }
 }
 // A spectator grandstand gives the circuit a proper race-event atmosphere.
 const standP=track[Math.floor(track.length*.38)],stand=new THREE.Group();
 stand.position.set(standP.x+standP.rightX*27,standP.y,standP.z+standP.rightZ*27);stand.rotation.y=-standP.yaw;
 const standBase=new THREE.Mesh(new THREE.BoxGeometry(25,5,8),new THREE.MeshStandardMaterial({color:0x334155}));
 standBase.position.y=2.5;stand.add(standBase);
 for(let row=0;row<4;row++){
  const bench=new THREE.Mesh(new THREE.BoxGeometry(24-row*1.5,.35,1.1),new THREE.MeshStandardMaterial({color:row%2?0x2563eb:0xdc2626}));
  bench.position.set(0,4+row*.8,-2+row*1.4);stand.add(bench);
 }
 const canopy=new THREE.Mesh(new THREE.BoxGeometry(27,.55,10),new THREE.MeshStandardMaterial({color:0x111827,metalness:.3}));
 canopy.position.set(0,8,0);stand.add(canopy);world.add(stand);
 [0.22,.56,.84].forEach((f,i)=>{const p=track[Math.floor(f*track.length)],lat=i%2?2.5:-2.5,g=new THREE.Group();g.position.set(p.x+p.rightX*lat,p.y,p.z+p.rightZ*lat);g.rotation.y=-p.yaw;const ramp=new THREE.Mesh(new THREE.BoxGeometry(9,1.3,6.4),new THREE.MeshStandardMaterial({color:0xd97706,emissive:0x78350f}));ramp.position.y=.8;ramp.rotation.z=.23;g.add(ramp);world.add(g);ramps.push({x:g.position.x,z:g.position.z});});
 [.12,.42,.72].forEach((f,i)=>{const p=track[Math.floor(f*track.length)],lat=i%2?3.5:-3.5;const pad=new THREE.Mesh(new THREE.BoxGeometry(4.2,.12,3.6),new THREE.MeshBasicMaterial({color:0x22d3ee}));pad.position.set(p.x+p.rightX*lat,p.y+.12,p.z+p.rightZ*lat);pad.rotation.y=-p.yaw;world.add(pad);pads.push({x:pad.position.x,z:pad.position.z});});
 const gantry=new THREE.Group(),start=track[0];gantry.position.set(start.x,start.y,start.z);gantry.rotation.y=-start.yaw;const steel=new THREE.MeshStandardMaterial({color:0x334155,metalness:.6});for(const z of [-12,12]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.8,8,.8),steel);leg.position.set(0,4,z);gantry.add(leg);}const beam=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,26),steel);beam.position.y=8;gantry.add(beam);const banner=new THREE.Mesh(new THREE.BoxGeometry(.3,1.2,9),new THREE.MeshBasicMaterial({color:0xf59e0b}));banner.position.y=9;gantry.add(banner);world.add(gantry);
}
function makeCar(color){
 const root=new THREE.Group();
 const bodyMat=new THREE.MeshStandardMaterial({color,roughness:.2,metalness:.72});
 const dark=new THREE.MeshStandardMaterial({color:0x101820,roughness:.32,metalness:.45});
 const glass=new THREE.MeshPhysicalMaterial({color:0x10283d,metalness:.45,roughness:.12,transparent:true,opacity:.94,clearcoat:1});
 const chrome=new THREE.MeshStandardMaterial({color:0xb8c5d2,metalness:.9,roughness:.2});
 const rubber=new THREE.MeshStandardMaterial({color:0x080b10,roughness:.94});
 const body=new THREE.Mesh(new THREE.BoxGeometry(4.35,.68,2.02),bodyMat);body.name='carPaint';body.position.y=.69;root.add(body);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.35,.18,1.94),bodyMat);hood.position.set(1.42,1.02,0);root.add(hood);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(.22,.3,1.82),dark);nose.position.set(2.2,.62,0);root.add(nose);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.95,.67,1.58),glass);cabin.position.set(-.22,1.29,0);root.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.45,.1,1.48),bodyMat);roof.position.set(-.28,1.65,0);root.add(roof);
 for(const side of [-1,1]){
  const window=new THREE.Mesh(new THREE.BoxGeometry(1.18,.38,.035),new THREE.MeshPhysicalMaterial({color:0x071522,metalness:.35,roughness:.12}));window.position.set(-.22,1.34,side*.806);root.add(window);
  const skirt=new THREE.Mesh(new THREE.BoxGeometry(2.5,.18,.16),dark);skirt.position.set(0,.43,side*1.04);root.add(skirt);
  const mirror=new THREE.Mesh(new THREE.BoxGeometry(.28,.16,.22),bodyMat);mirror.position.set(.75,1.12,side*1.02);root.add(mirror);
 }
 const spoilerBar=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,2.25),dark);spoilerBar.position.set(-1.86,1.43,0);root.add(spoilerBar);
 for(const side of [-1,1]){const support=new THREE.Mesh(new THREE.BoxGeometry(.12,.48,.12),chrome);support.position.set(-1.72,1.2,side*.68);root.add(support);}
 const frontLightMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff2c2,emissiveIntensity:2.5});
 const rearLightMat=new THREE.MeshStandardMaterial({color:0xff182f,emissive:0xff001c,emissiveIntensity:1.8});
 for(const side of [-1,1]){
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.12,.16,.62),frontLightMat);lamp.position.set(2.22,.83,side*.61);root.add(lamp);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.1,.18,.66),rearLightMat);tail.position.set(-2.22,.82,side*.61);root.add(tail);
  const exhaust=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.22,10),chrome);exhaust.rotation.x=Math.PI/2;exhaust.position.set(-2.23,.48,side*.58);root.add(exhaust);
 }
 const grille=new THREE.Mesh(new THREE.BoxGeometry(.035,.22,.88),dark);grille.position.set(2.25,.56,0);root.add(grille);
 const splitter=new THREE.Mesh(new THREE.BoxGeometry(.42,.1,2.18),dark);splitter.position.set(2.05,.34,0);root.add(splitter);
 const wheels=[];
 for(const x of [-1.38,1.38])for(const z of [-1.08,1.08]){
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.38,20),rubber);w.rotation.x=Math.PI/2;w.position.set(x,.45,z);root.add(w);wheels.push(w);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.255,.255,.395,16),chrome);rim.rotation.x=Math.PI/2;rim.position.set(x,.45,z);root.add(rim);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.405,12),dark);hub.rotation.x=Math.PI/2;hub.position.set(x,.45,z);root.add(hub);
 }
 const underglow=new THREE.Mesh(new THREE.BoxGeometry(2.8,.035,1.65),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.22}));underglow.position.y=.28;root.add(underglow);
 const flames=[];for(const z of [-.58,.58]){const flame=new THREE.Mesh(new THREE.ConeGeometry(.19,.9,8),new THREE.MeshBasicMaterial({color:0x39cfff,transparent:true,opacity:.82,depthWrite:false}));flame.rotation.z=Math.PI/2;flame.position.set(-2.48,.58,z);flame.visible=false;root.add(flame);flames.push(flame);}
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
 return {root,wheels,flames};
}
let racers=[],phase='garage',elapsed=0,dist=0,nitro=100,muted=false,garageCar=null,last=0,steer=0,gas=false,brake=false,boost=false;const keys={};

let audioCtx=null,engineOsc=null,engineGain=null,engineFilter=null,skidSource=null,skidGain=null;
function ensureAudio(){
 if(audioCtx){if(audioCtx.state==='suspended')audioCtx.resume();return;}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 audioCtx=new AC();
 engineOsc=audioCtx.createOscillator();engineOsc.type='sawtooth';
 engineFilter=audioCtx.createBiquadFilter();engineFilter.type='lowpass';engineFilter.frequency.value=650;
 engineGain=audioCtx.createGain();engineGain.gain.value=0;
 engineOsc.connect(engineFilter);engineFilter.connect(engineGain);engineGain.connect(audioCtx.destination);engineOsc.start();
 const length=audioCtx.sampleRate;
 const buffer=audioCtx.createBuffer(1,length,audioCtx.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<length;i++)data[i]=Math.random()*2-1;
 skidSource=audioCtx.createBufferSource();skidSource.buffer=buffer;skidSource.loop=true;
 const skidFilter=audioCtx.createBiquadFilter();skidFilter.type='bandpass';skidFilter.frequency.value=1900;skidFilter.Q.value=.7;
 skidGain=audioCtx.createGain();skidGain.gain.value=0;
 skidSource.connect(skidFilter);skidFilter.connect(skidGain);skidGain.connect(audioCtx.destination);skidSource.start();
}
function updateAudio(){
 if(!audioCtx||!engineOsc)return;
 const c=racers[0],speed=c?c.speed:0,drifting=!!c&&Math.abs(c.steer)>.55&&speed>24;
 const now=audioCtx.currentTime;
 engineOsc.frequency.setTargetAtTime(48+speed*2.35+(inputs().nitro?32:0),now,.08);
 engineFilter.frequency.setTargetAtTime(360+speed*14,now,.1);
 engineGain.gain.setTargetAtTime(muted||phase!=='racing'?0:.045,now,.08);
 skidGain.gain.setTargetAtTime(muted||phase!=='racing'||!drifting?0:.075,now,.06);
}
function playCrash(){
 if(muted||!audioCtx)return;
 const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
 osc.type='triangle';osc.frequency.setValueAtTime(150,now);osc.frequency.exponentialRampToValueAtTime(42,now+.22);
 gain.gain.setValueAtTime(.18,now);gain.gain.exponentialRampToValueAtTime(.001,now+.24);
 osc.connect(gain);gain.connect(audioCtx.destination);osc.start(now);osc.stop(now+.25);
}

function nearest(x,z,hint=0){let best=hint,bd=Infinity;for(let d=-35;d<=35;d++){const i=(hint+d+track.length)%track.length,p=track[i],q=(x-p.x)**2+(z-p.z)**2;if(q<bd){bd=q;best=i;}}if(bd>2000)for(let i=0;i<track.length;i++){const p=track[i],q=(x-p.x)**2+(z-p.z)**2;if(q<bd){bd=q;best=i;}}return {i:best,p:track[best],d:Math.sqrt(bd)};}
function createRacer(id,name,color,slot,lane){const p=track[0],back=7+slot*7.5,x=p.x-Math.cos(p.yaw)*back+p.rightX*lane,z=p.z-Math.sin(p.yaw)*back+p.rightZ*lane,v=makeCar(color);scene.add(v.root);return {id,name,color,x,y:p.y+.08,z,yaw:p.yaw,vx:0,vz:0,speed:0,steer:0,nitro:100,lap:1,progress:-slot*.01,cp:1,cpCount:0,finished:false,finishTime:0,lapStart:0,bestLap:null,node:0,boostTimer:0,air:false,airV:0,visual:v,lane,pace:.95+slot*.025};}
function clearRacers(){racers.forEach(r=>scene.remove(r.visual.root));racers=[];}
function startRace(){ensureAudio();clearRacers();elapsed=0;dist=0;nitro=100;const colors=[paintColor,'#38bdf8','#ef4444','#fbbf24','#a78bfa'];racers=[createRacer('you','YOU',colors[0],0,3.4),...['RANCH-GT','BARN-V8','STORM-RS','SILO-X'].map((n,i)=>createRacer('ai'+i,n,colors[i+1],i+1,i%2?3.4:-3.4))];phase='countdown';$('garage-modal').classList.add('hidden');$('finish-modal').classList.add('hidden');$('broadcast-hud').classList.remove('hidden');$('countdown').classList.remove('hidden');$('countdown').textContent='3';$('hud-course').textContent=courses[courseKey].name;syncVisuals(.016);camera.position.set(racers[0].x-12,7,racers[0].z-18);}
function showToast(t){$('toast').textContent=t;$('toast').classList.remove('hidden');clearTimeout(showToast.t);showToast.t=setTimeout(()=>$('toast').classList.add('hidden'),1500);}
function inputs(){return {steer:Math.max(-1,Math.min(1,(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0)+(steer))),gas:true,brake:keys.s||keys.arrowdown||brake,nitro:keys.shift||keys[' ']||boost};}
function aiInput(c){const near=nearest(c.x,c.z,c.node),goal=track[(near.i+14)%track.length],gx=goal.x+goal.rightX*c.lane,gz=goal.z+goal.rightZ*c.lane,desired=Math.atan2(gz-c.z,gx-c.x);let d=desired-c.yaw;while(d>Math.PI)d-=Math.PI*2;while(d< -Math.PI)d+=Math.PI*2;return {steer:THREE.MathUtils.clamp(d*2.2,-1,1),gas:Math.abs(d)<.9||c.speed<20,brake:Math.abs(d)>.85&&c.speed>34,nitro:Math.abs(d)<.22&&c.nitro>50};}
function stepCar(c,dt,inp){const fx=Math.cos(c.yaw),fz=Math.sin(c.yaw),rx=-fz,rz=fx;let forward=c.vx*fx+c.vz*fz,side=c.vx*rx+c.vz*rz;const onNitro=inp.nitro&&c.nitro>1&&(inp.gas||forward>8);if(onNitro)c.nitro=Math.max(0,c.nitro-32*dt);else c.nitro=Math.min(100,c.nitro+10*dt);if(inp.gas)forward+=(58*c.pace+(onNitro?40:0)+(c.boostTimer>0?40:0))*dt;if(inp.brake)forward-=(forward>2?82:34)*dt;forward=THREE.MathUtils.clamp(forward*Math.pow(.48,dt),-16,(onNitro||c.boostTimer>0)?80:58*c.pace);const factor=Math.min(1,Math.abs(forward)/11);c.yaw+=inp.steer*3.1*factor*(forward<0?-1:1)*dt;c.steer+=(inp.steer*.4-c.steer)*Math.min(1,dt*12);side*=Math.exp(-((Math.abs(inp.steer)>.5&&forward>22)?3.5:8.8)*dt);const nx=Math.cos(c.yaw),nz=Math.sin(c.yaw),nr=-nz,nrz=nx;c.vx=nx*forward+nr*side;c.vz=nz*forward+nrz*side;c.speed=Math.hypot(c.vx,c.vz);c.x+=c.vx*dt;c.z+=c.vz*dt;const near=nearest(c.x,c.z,c.node);c.node=near.i;const limit=HALF-1.5;if(near.d>limit){const dx=near.p.x-c.x,dz=near.p.z-c.z,len=Math.hypot(dx,dz)||1;c.x=near.p.x-dx/len*limit;c.z=near.p.z-dz/len*limit;c.vx*=.78;c.vz*=.78;c.speed*=.8;}c.y=near.p.y+.08;
 for(const pad of pads)if(Math.hypot(c.x-pad.x,c.z-pad.z)<3.8&&c.boostTimer<.2){c.boostTimer=.8;c.nitro=Math.min(100,c.nitro+20);if(c.id==='you')showToast('BOOST PAD + NITRO');}
 for(const ramp of ramps)if(!c.air&&c.speed>22&&Math.hypot(c.x-ramp.x,c.z-ramp.z)<5){c.air=true;c.airV=14;if(c.id==='you')showToast('RAMP AIRTIME!');}
 if(c.boostTimer>0)c.boostTimer-=dt;if(c.air){c.y+=c.airV*dt;c.airV-=27*dt;if(c.y<=near.p.y+.08){c.y=near.p.y+.08;c.air=false;c.airV=0;}}
 const cpIndex=c.cp%8,cp=track[Math.floor(cpIndex*track.length/8)];if(Math.hypot(c.x-cp.x,c.z-cp.z)<17){c.cp=(c.cp+1)%8;c.cpCount++;if(c.cp===0&&c.cpCount>=7){const lapTime=elapsed-c.lapStart;if(lapTime>3&&(!c.bestLap||lapTime<c.bestLap))c.bestLap=lapTime;c.lapStart=elapsed;c.cpCount=0;if(c.lap>=LAPS){c.finished=true;c.finishTime=elapsed;}else{c.lap++;if(c.id==='you')showToast('LAP '+c.lap+' / '+LAPS);}}}
 c.progress=(c.lap-1)+(c.cpCount/8)+near.p.s/trackLength*.01;
}
function updateRace(dt){elapsed+=dt;const player=racers[0];for(const c of racers){if(c.finished)continue;stepCar(c,dt,c.id==='you'?inputs():aiInput(c));}for(let i=0;i<racers.length;i++)for(let j=i+1;j<racers.length;j++){const a=racers[i],b=racers[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>0&&d<3.3){a.x-=dx/d*.4;a.z-=dz/d*.4;b.x+=dx/d*.4;b.z+=dz/d*.4;if(a.id==='you'||b.id==='you'){player.speed*=.78;playCrash();const sn=Math.sin(player.yaw),cs=Math.cos(player.yaw);emitEffect(player.x,player.y+.55,player.z,'spark',12);showToast('CONTACT!');}}}
 if(player.finished)finishRace();else{const sorted=[...racers].sort((a,b)=>b.progress-a.progress);$('hud-pos').textContent=(sorted.indexOf(player)+1)+(['st','nd','rd'][sorted.indexOf(player)]||'th');$('hud-lap').textContent=player.lap;$('hud-speed').textContent=Math.round(player.speed*4.15);$('speed-fill').style.width=Math.min(100,player.speed/70*100)+'%';$('nitro-value').textContent=Math.round(player.nitro)+'%';$('nitro').classList.toggle('active',inputs().nitro);}}
const fxPool=[];let driftClock=0;
function initEffects(){if(fxPool.length)return;const geo=new THREE.SphereGeometry(.12,5,4);for(let i=0;i<72;i++){const mat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false});const mesh=new THREE.Mesh(geo,mat);mesh.visible=false;scene.add(mesh);fxPool.push({mesh,life:0,max:1,v:new THREE.Vector3(),kind:'smoke'});}}
function emitEffect(x,y,z,kind,count=1){initEffects();for(let n=0;n<count;n++){const p=fxPool.find(q=>q.life<=0);if(!p)break;p.kind=kind;p.life=p.max=kind==='spark'?.38:.72;p.mesh.visible=true;p.mesh.position.set(x+(Math.random()-.5)*.9,y,z+(Math.random()-.5)*.9);p.mesh.scale.setScalar(kind==='spark'?.075:.22);p.mesh.material.color.setHex(kind==='spark'?0xffc45c:0xb8c4ce);p.mesh.material.opacity=kind==='spark'?.95:.34;p.v.set((Math.random()-.5)*(kind==='spark'?12:2),kind==='spark'?1+Math.random()*5:1+Math.random()*1.8,(Math.random()-.5)*(kind==='spark'?12:2));}}
function updateEffects(dt){for(const p of fxPool){if(p.life<=0)continue;p.life-=dt;p.mesh.position.addScaledVector(p.v,dt);p.v.y+= (p.kind==='spark'?-9:1.8)*dt;p.mesh.material.opacity=Math.max(0,(p.life/p.max)*(p.kind==='spark'?.95:.34));if(p.kind==='smoke')p.mesh.scale.multiplyScalar(1+dt*1.8);if(p.life<=0)p.mesh.visible=false;}const c=racers[0];if(!c)return;const drifting=Math.abs(c.steer)>.55&&c.speed>24;if(drifting){driftClock+=dt;if(driftClock>.075){driftClock=0;const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw);emitEffect(c.x-sn*1.25,c.y+.25,c.z+cs*1.25,'smoke',2);}}else driftClock=0;const nitroOn=(keys.shift||keys[' ']||boost)&&c.nitro>1&&c.speed>8;c.visual.flames.forEach((f,i)=>{f.visible=nitroOn;f.scale.setScalar(nitroOn?.85+Math.random()*.35:0.01);});}
function syncVisuals(dt){for(const c of racers){const g=c.visual.root;g.position.set(c.x,c.y,c.z);g.rotation.order='YXZ';g.rotation.y=-c.yaw;g.rotation.z=-c.steer*.07-(c.air?c.airV*.012:0);c.visual.wheels.forEach(w=>w.rotation.z-=c.speed*dt*1.8);}windmills.forEach(w=>w.rotation.z-=dt);}
function finishRace(){phase='finished';const sorted=[...racers].sort((a,b)=>a.finishTime&&b.finishTime?a.finishTime-b.finishTime:b.progress-a.progress),pos=sorted.indexOf(racers[0])+1;$('finish-title').textContent=['','1ST PLACE!','2ND PLACE','3RD PLACE'][pos]||pos+'TH PLACE';$('finish-detail').textContent=courses[courseKey].name+' • '+racers[0].finishTime.toFixed(2)+' seconds';$('standings').innerHTML='<ol>'+sorted.map(c=>'<li>'+c.name+' — '+(c.finishTime?c.finishTime.toFixed(2)+'s':'racing')+'</li>').join('')+'</ol>';$('broadcast-hud').classList.add('hidden');$('finish-modal').classList.remove('hidden');}
function resetCar(){const c=racers[0];if(!c)return;const p=track[Math.max(0,c.node-5)];c.x=p.x;c.y=p.y+.1;c.z=p.z;c.yaw=p.yaw;c.vx=c.vz=c.speed=0;c.air=false;showToast('RESET TO TRACK');}
function updateCamera(dt){const c=racers[0];if(!c)return;const fx=Math.cos(c.yaw),fz=Math.sin(c.yaw),target=new THREE.Vector3(c.x-fx*11,c.y+5.2,c.z-fz*11);camera.position.lerp(target,Math.min(1,dt*5));camera.lookAt(c.x+fx*14,c.y+1.3,c.z+fz*14);camera.fov=THREE.MathUtils.lerp(camera.fov,58+Math.min(16,c.speed/5)+(inputs().nitro?4:0),dt*3);camera.updateProjectionMatrix();}
function selectCourse(k){courseKey=k;document.querySelectorAll('.course').forEach(b=>b.classList.toggle('active',b.dataset.course===k));buildTrack(k);placePreview();}
function placePreview(){if(!garageCar)return;const p=track[0];garageCar.root.position.set(p.x,p.y+.1,p.z);garageCar.root.rotation.y=-p.yaw;camera.position.set(p.x-Math.cos(p.yaw)*13,7,p.z-Math.sin(p.yaw)*13);camera.lookAt(p.x,p.y+1,p.z);}
document.querySelectorAll('.course').forEach(b=>b.onclick=()=>selectCourse(b.dataset.course));
document.querySelectorAll('.paint').forEach(b=>b.onclick=()=>{document.querySelectorAll('.paint').forEach(x=>x.classList.remove('active'));b.classList.add('active');paintColor=b.dataset.color;if(garageCar){scene.remove(garageCar.root);garageCar=makeCar(paintColor);scene.add(garageCar.root);placePreview();}});
$('start').onclick=startRace;$('rematch').onclick=startRace;$('garage').onclick=()=>{$('broadcast-hud').classList.add('hidden');$('finish-modal').classList.add('hidden');$('garage-modal').classList.remove('hidden');phase='garage';placePreview();};$('finish-garage').onclick=$('garage').onclick;$('reset').onclick=resetCar;$('sound').onclick=()=>{muted=!muted;ensureAudio();$('sound').textContent=muted?'SFX: OFF':'SFX: ON';updateAudio();};
function bindHold(id,set){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();set(true);el.classList.add('active');});['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,()=>{set(false);el.classList.remove('active');}));}
bindHold('left',v=>steer=v?-1:0);bindHold('right',v=>steer=v?1:0);bindHold('gas',v=>gas=v);bindHold('brake',v=>brake=v);bindHold('nitro',v=>boost=v);
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='r')resetCar();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let drag=null;const raceCanvas=$('race-canvas');raceCanvas.style.touchAction='none';raceCanvas.addEventListener('contextmenu',e=>e.preventDefault());raceCanvas.addEventListener('pointerdown',e=>{e.preventDefault();if(phase==='racing'){drag={id:e.pointerId,x:e.clientX};steer=0;try{raceCanvas.setPointerCapture(e.pointerId);}catch{}}},{passive:false});raceCanvas.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId&&phase==='racing'){e.preventDefault();const delta=e.clientX-drag.x;steer=THREE.MathUtils.clamp(delta/72,-1,1);}},{passive:false});function endSwipe(e){if(drag&&(!e||drag.id===e.pointerId)){drag=null;steer=0;}}['pointerup','pointercancel','lostpointercapture'].forEach(ev=>raceCanvas.addEventListener(ev,endSwipe));
$('countdown').classList.add('hidden');
function animate(ts){requestAnimationFrame(animate);const dt=Math.min(.045,(ts-last)/1000)||0;last=ts;if(phase==='countdown'){elapsed+=dt;animate.cd=(animate.cd||0)+dt;if(animate.cd>=1){animate.cd-=1;const n=Number($('countdown').textContent);if(n>1)$('countdown').textContent=String(n-1);else{$('countdown').textContent='GO!';phase='racing';setTimeout(()=>$('countdown').classList.add('hidden'),550);}}}else if(phase==='racing'){updateRace(dt);syncVisuals(dt);updateEffects(dt);updateCamera(dt);}else if(phase==='garage'){if(garageCar){garageCar.root.rotation.y+=dt*.18;garageCar.wheels.forEach(w=>w.rotation.z-=dt*2);}const p=track[Math.floor((ts*.008)%track.length)];if(p){camera.position.lerp(new THREE.Vector3(p.x-Math.cos(p.yaw)*12,p.y+6,p.z-Math.sin(p.yaw)*12),dt*.7);camera.lookAt(p.x,p.y+1,p.z);}}updateAudio();renderer.render(scene,camera);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}addEventListener('resize',resize);
buildTrack('ranch');garageCar=makeCar(paintColor);scene.add(garageCar.root);placePreview();requestAnimationFrame(animate);

// Multiplayer room service retained from the existing INFINITE RACING project.
const MULTI_SERVER='https://infinite-racing-multiplayer.charlesilo995.workers.dev';let multiSocket=null,multiPlayerId=null,multiTimer=null;const remoteCars=new Map();
function multiStatus(t){$('multiMessage').textContent=t;}
function addRemote(p){if(!p||!p.id||p.id===multiPlayerId)return;let car=remoteCars.get(p.id);if(!car){car=makeCar(p.color||'#20e3b2');scene.add(car.root);remoteCars.set(p.id,car);}car.root.position.set(THREE.MathUtils.clamp(Number(p.x)||0,-HALF+2,HALF-2),.1,Number(p.z)||0);car.root.rotation.z=Number(p.rotation)||0;}
function connectRoom(code){if(multiSocket)multiSocket.close();const name=encodeURIComponent($('multiName').value.trim()||'Racer'),color=encodeURIComponent(paintColor),url=MULTI_SERVER.replace('https:','wss:')+'/api/rooms/'+code+'/ws?name='+name+'&color='+color;multiStatus('Connecting to '+code+'...');$('multiRoomCode').textContent='ROOM '+code;multiSocket=new WebSocket(url);multiSocket.onopen=()=>multiStatus('Connected. Start racing with your friends.');multiSocket.onmessage=e=>{let p;try{p=JSON.parse(e.data);}catch{return;}if(p.type==='welcome'){multiPlayerId=p.player.id;(p.players||[]).forEach(addRemote);multiStatus('Connected • '+(p.players||[]).length+' other racer(s)');}if(p.type==='player-joined')addRemote(p.player);if(p.type==='player-state')addRemote(p.player);if(p.type==='player-left'){const c=remoteCars.get(p.playerId);if(c){scene.remove(c.root);remoteCars.delete(p.playerId);}}};multiSocket.onerror=()=>multiStatus('Connection failed. Check your connection and room code.');multiSocket.onclose=()=>{multiPlayerId=null;};if(!multiTimer)multiTimer=setInterval(()=>{const c=racers[0];if(multiSocket?.readyState===WebSocket.OPEN&&c&&phase==='racing')multiSocket.send(JSON.stringify({type:'state',x:c.x,z:c.z,rotation:c.yaw,speed:c.speed}));},100);}
$('multiOpen').onclick=()=>$('multiPanel').classList.remove('hidden');$('multiClose').onclick=()=>$('multiPanel').classList.add('hidden');
$('multiCreate').onclick=async()=>{multiStatus('Creating room...');try{const r=await fetch(MULTI_SERVER+'/api/rooms',{method:'POST'}),d=await r.json();if(!r.ok||!d.roomCode)throw Error(d.error||'Room creation failed');$('multiCode').value=d.roomCode;connectRoom(d.roomCode);}catch(e){multiStatus(e.message||'Could not create room.');}};
$('multiJoin').onclick=()=>{const code=$('multiCode').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code)){multiStatus('Enter a valid six-character room code.');return;}connectRoom(code);};
