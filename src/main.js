import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db8c5);
scene.fog = new THREE.FogExp2(0x9db8c5, 0.0019);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff, 0x48535a, 2.0));
const sun = new THREE.DirectionalLight(0xffe3bd, 3.2);
sun.position.set(-90, 150, 70); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -130; sun.shadow.camera.right = 130;
sun.shadow.camera.top = 130; sun.shadow.camera.bottom = -130;
scene.add(sun);

const mat = (color, roughness=0.9, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const groundMat = mat(0x53645f), roadMat = mat(0x252d32), sidewalkMat = mat(0x89918c), lineMat = mat(0xd6cba7);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(900,900), groundMat);
ground.rotation.x = -Math.PI/2; ground.position.y = -0.12; ground.receiveShadow = true; scene.add(ground);

const city = new THREE.Group(); scene.add(city);
const buildingMats = [0x9caaa9,0xb7aaa0,0x657b83,0xc0b9a9,0x69716f,0x8c9995,0x7c858e].map(c=>mat(c));
const roadWidth=18, block=42, spacing=60, extent=240;
for(let i=-4;i<=4;i++){
  const p=i*spacing;
  const roadX=new THREE.Mesh(new THREE.PlaneGeometry(roadWidth,extent*2+60),roadMat);
  roadX.rotation.x=-Math.PI/2; roadX.position.set(p,0.005,0); roadX.receiveShadow=true; city.add(roadX);
  const roadZ=new THREE.Mesh(new THREE.PlaneGeometry(extent*2+60,roadWidth),roadMat);
  roadZ.rotation.x=-Math.PI/2; roadZ.position.set(0,0.006,p); roadZ.receiveShadow=true; city.add(roadZ);
  for(let side of [-1,1]){
    const curbX=new THREE.Mesh(new THREE.BoxGeometry(1,0.25,extent*2+60),sidewalkMat);curbX.position.set(p+side*9.7,0.05,0);city.add(curbX);
    const curbZ=new THREE.Mesh(new THREE.BoxGeometry(extent*2+60,0.25,1),sidewalkMat);curbZ.position.set(0,0.05,p+side*9.7);city.add(curbZ);
  }
}
// dashed lane markings
for(let i=-4;i<=4;i++) for(let n=-15;n<=15;n++){
  const p=i*spacing, q=n*16;
  const a=new THREE.Mesh(new THREE.PlaneGeometry(.22,5),lineMat);a.rotation.x=-Math.PI/2;a.position.set(p,.018,q);city.add(a);
  const b=new THREE.Mesh(new THREE.PlaneGeometry(5,.22),lineMat);b.rotation.x=-Math.PI/2;b.position.set(q,.019,p);city.add(b);
}
// blocks and varied buildings
for(let x=-3;x<=3;x++) for(let z=-3;z<=3;z++){
  const cx=x*spacing+spacing/2, cz=z*spacing+spacing/2;
  if(Math.abs(cx)<35 && Math.abs(cz)<35) continue;
  const count=2+Math.floor(Math.random()*3);
  for(let k=0;k<count;k++){
    const w=10+Math.random()*13, d=10+Math.random()*13, h=12+Math.random()*55;
    const bx=cx+(Math.random()-.5)*25, bz=cz+(Math.random()-.5)*25;
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.floor(Math.random()*buildingMats.length)]);
    b.position.set(bx,h/2,bz);b.castShadow=true;b.receiveShadow=true;city.add(b);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.82,.7,d*.82),mat(0x414d50));roof.position.set(bx,h+.35,bz);city.add(roof);
    // subtle window bands on street-facing facade
    const windowMat=new THREE.MeshStandardMaterial({color:0x233c49,roughness:.35,metalness:.25});
    for(let yy=4;yy<h-2;yy+=5){
      const win=new THREE.Mesh(new THREE.BoxGeometry(w*.72,.85,.08),windowMat);
      win.position.set(bx,yy,bz+d/2+.045);city.add(win);
    }
  }
}
// distant skyline
for(let i=0;i<45;i++){
  const h=25+Math.random()*90, b=new THREE.Mesh(new THREE.BoxGeometry(12+Math.random()*15,h,12+Math.random()*15),buildingMats[i%buildingMats.length]);
  const a=Math.random()*Math.PI*2,r=290+Math.random()*90;b.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);city.add(b);
}
// street lamps
const lampMat=mat(0x303b3d,.5,.5), glowMat=new THREE.MeshBasicMaterial({color:0xffe4a8});
for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){
  if((x+z)%2!==0)continue;
  const px=x*spacing+12,pz=z*spacing+12;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,6,8),lampMat);pole.position.set(px,3,pz);city.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(2,.12,.12),lampMat);arm.position.set(px+1,5.8,pz);city.add(arm);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),glowMat);bulb.position.set(px+1.8,5.7,pz);city.add(bulb);
}

// Player character
const player=new THREE.Group();scene.add(player);
const skin=mat(0xc68f70), shirt=mat(0x263e48), pants=mat(0x20272b), shoe=mat(0x111719);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.75,5,10),shirt);torso.position.y=1.35;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),skin);head.position.y=2.12;head.castShadow=true;player.add(head);
const legGeo=new THREE.CapsuleGeometry(.17,.65,4,8);
const legs=[];
for(const x of [-.23,.23]){const leg=new THREE.Mesh(legGeo,pants);leg.position.set(x,.48,0);leg.castShadow=true;player.add(leg);legs.push(leg)}
const shoes=[];
for(const x of [-.23,.23]){const s=new THREE.Mesh(new THREE.BoxGeometry(.32,.15,.52),shoe);s.position.set(x,.12,.1);player.add(s);shoes.push(s)}
player.position.set(0,0,8);

const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);
let yaw=0, pitch=.22, dragging=false, lastX=0,lastY=0, moveX=0,moveY=0, running=false;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener('pointermove',e=>{if(dragging){yaw-= (e.clientX-lastX)*.004;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.003,-.12,.8);lastX=e.clientX;lastY=e.clientY}});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
renderer.domElement.addEventListener('wheel',e=>{camera.fov=THREE.MathUtils.clamp(camera.fov+e.deltaY*.025,42,82);camera.updateProjectionMatrix()},{passive:true});

// Touch joystick and drag-look
const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');
let joyId=null,joyCenter=null;
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);const r=joy.getBoundingClientRect();joyCenter={x:r.left+r.width/2,y:r.top+r.height/2};updateJoy(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)updateJoy(e)});
function updateJoy(e){if(!joyCenter)return;let dx=e.clientX-joyCenter.x,dy=e.clientY-joyCenter.y;const len=Math.hypot(dx,dy),max=37;if(len>max){dx=dx/len*max;dy=dy/len*max}moveX=dx/max;moveY=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
function resetJoy(){joyId=null;joyCenter=null;moveX=moveY=0;stick.style.transform='translate(0,0)'}
joy.addEventListener('pointerup',resetJoy);joy.addEventListener('pointercancel',resetJoy);
let touchLook=false,tx=0,ty=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.clientX>innerWidth*.38){touchLook=true;tx=e.clientX;ty=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener('pointermove',e=>{if(touchLook&&e.pointerType!=='mouse'){yaw-=(e.clientX-tx)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-ty)*.004,-.12,.8);tx=e.clientX;ty=e.clientY}});
renderer.domElement.addEventListener('pointerup',()=>touchLook=false);
document.querySelector('#look-mode').addEventListener('click',()=>{yaw+=Math.PI/2;});

// clock and toast
const clockEl=document.querySelector('#clock');let gameMinutes=9*60+41;
setInterval(()=>{gameMinutes=(gameMinutes+1)%(24*60);clockEl.textContent=String(Math.floor(gameMinutes/60)).padStart(2,'0')+':'+String(gameMinutes%60).padStart(2,'0')},1800);
const toast=document.querySelector('#toast');let toastTimer;
function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2400)}
setTimeout(()=>notify('Bem-vindo ao Distrito Zero. Explore livremente.'),1800);

const clock=new THREE.Clock();
const cameraTarget=new THREE.Vector3();
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-moveY;
  const strafe=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+moveX;
  running=!!(keys.ShiftLeft||keys.ShiftRight);
  const inputLen=Math.hypot(forward,strafe);
  if(inputLen>.05){
    const f=forward/inputLen,s=strafe/inputLen;
    const speed=running?11:6.2;
    const angle=yaw;
    const dx=(-Math.sin(angle)*f+Math.cos(angle)*s)*speed*dt;
    const dz=(-Math.cos(angle)*f-Math.sin(angle)*s)*speed*dt;
    player.position.x+=dx;player.position.z+=dz;
    player.rotation.y=Math.atan2(dx,dz);
    const swing=Math.sin(performance.now()*.012)*((running ? .65 : .38));
    legs[0].rotation.x=swing;legs[1].rotation.x=-swing;
  }else{legs[0].rotation.x*=.8;legs[1].rotation.x*=.8}
  cameraTarget.set(player.position.x,player.position.y+1.45,player.position.z);
  const distance=7.8, horizontal=Math.cos(pitch)*distance;
  const desired=new THREE.Vector3(cameraTarget.x+Math.sin(yaw)*horizontal,cameraTarget.y+2.2+Math.sin(pitch)*distance,cameraTarget.z+Math.cos(yaw)*horizontal);
  camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(cameraTarget);
  renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
setTimeout(()=>document.querySelector('#loading').classList.add('hidden'),700);
