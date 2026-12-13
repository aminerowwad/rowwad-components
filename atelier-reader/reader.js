import {makeBookmark} from './bookmark.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {pages} from './copy.js';

const $=s=>document.querySelector(s);
const canvas=$('canvas'), main=$('main'), loading=$('#loading');
const single=matchMedia('(max-aspect-ratio: 11/10)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,1,3000);
const body=new T.Group(), hinge=new T.Group();
scene.add(body);
body.add(hinge);
hinge.position.set(-62,0,13.35);
const paper=new Image();
paper.src='./paper.webp';
const pi=Math.PI, clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
const home=new T.Quaternion().setFromEuler(new T.Euler(.10,.40,-.018));
const straight=new T.Quaternion();
let renderer, ready=false, busy=false, reading=false, index=0, zoom=1;
let spine,left,right,leaf,initialFit,readingFit;
const maps=[];
const pointers=new Map();
const ray=new T.Raycaster();
const pageWidth=126.5, pageHeight=196;
let advanceBookmark;
const requestRender=()=>{
  if(!requestRender.pending){
    requestRender.pending=true;
    requestAnimationFrame(now=>{
      requestRender.pending=false;
      const moving=advanceBookmark?.(now);
      renderer.render(scene,camera);
      if(moving)requestRender();
    });
  }
};
const hall=new Image();
hall.src='./hall.webp';
function lightHall(){
  const sky=document.createElement('canvas');
  sky.width=1536; sky.height=768;
  const ctx=sky.getContext('2d');
  ctx.drawImage(hall,0,0,768,768);
  ctx.translate(1536,0);
  ctx.scale(-1,1);
  ctx.drawImage(hall,0,0,768,768);
  const environment=new T.CanvasTexture(sky);
  environment.mapping=T.EquirectangularReflectionMapping;
  environment.colorSpace=T.SRGBColorSpace;
  scene.environment=environment;
  scene.environmentIntensity=2.1;
  const moon=new T.DirectionalLight(0xb6d9ff,2.25);
  moon.position.set(-2,6,3);
  const rim=new T.DirectionalLight(0x98cfff,3.7);
  rim.position.set(-3,5,-4);
  const lantern=new T.DirectionalLight(0xffb761,1.1);
  lantern.position.set(5,-2,-1);
  const foil=new T.DirectionalLight(0xffe8c2,.35);
  foil.position.set(.98,.18,1);
  const skylight=new T.PointLight(0x9cdaff,13600,380,2);
  skylight.position.set(-68,146,52);
  scene.add(moon,rim,lantern,foil,skylight);
}
function printPage(i){
  const sheet=document.createElement('canvas');
  sheet.width=1200;sheet.height=1860;
  const c=sheet.getContext('2d');
  c.drawImage(paper,0,0,1200,1860);
  const shadow=c.createLinearGradient(i%2?0:1200,0,i%2?1200:0,0);
  shadow.addColorStop(0,'#3b1b0080');shadow.addColorStop(.036,'#51240032');
  shadow.addColorStop(.13,'#98630c00');shadow.addColorStop(.94,'#98630c00');shadow.addColorStop(1,'#84521624');
  c.fillStyle=shadow;c.fillRect(0,0,1200,1860);
  c.strokeStyle='#987435';c.lineWidth=2;
  for(const b of [48,57]) c.strokeRect(b,b,1200-2*b,1860-2*b);
  const gold=c.createLinearGradient(140,0,1050,280);
  ['#613b05','#b48739','#684506','#ae7e29','#603a07'].forEach((v,j)=>gold.addColorStop(j/4,v));
  function center(text,y,size,spacing=0,color=gold){
    c.fillStyle=color;c.textAlign='center';c.letterSpacing=spacing+'px';
    c.font=size+'px Georgia, serif';c.fillText(text,600,y,975);
  }
  const [header,title,...copy]=pages[i];
  center(header.toUpperCase(),175,34,8,'#704b1b');
  center(['i','ii','iii','iv','v','vi'][i],1730,40,2,'#765323');
  if(i===0){
    c.save();c.translate(343,469);c.scale(2.45,2.45);
    c.fillStyle='#976929';c.fill(new Path2D('M4 82 Q33 12 103 43 Q113 48 125 46 Q156 22 204 45 Q166 38 153 60 L177 62 L146 69 Q125 91 91 80 L53 99 75 75 Q45 48 4 82Z'));c.restore();
    center('PIRANESI',891,177,5);
    center('Susanna Clarke',1030,70,2);
    center('—  ✦  —',1220,49);
    center('BLOOMSBURY',1370,38,7);
    center('2020',1440,36,7);
  }else{
    const paragraphs=copy.map(t=>t.replace(/<[^>]*>/g,'').replace('&amp;','&'));
    c.letterSpacing='0px';
    let size=57,lines;
    do{
      c.font=size+'px Georgia, serif';
      lines=paragraphs.map(text=>{
        const result=[''];
        for(const word of text.split(' ')){
          const last=result.length-1;
          const line=(result[last]+' '+word).trim();
          if(c.measureText(line).width>950)result.push(word);
          else result[last]=line;
        }
        return result;
      });
      if(lines.flat().length*size*1.43<1050)break;
      size--;
    }while(size>40);
    const leading=size*1.43;
    const top=900-(lines.flat().length*leading+215)/2;
    center(title,top+75,103);
    center('—  ✦  —',top+183,47);
    c.textAlign='left';c.font=size+'px Georgia, serif';c.fillStyle='#261f1a';
    let y=top+309;
    for(const para of lines){
      for(const line of para){c.fillText(line,125,y);y+=leading}
      y+=leading*.6;
    }
  }
  const texture=new T.CanvasTexture(sheet);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}
function flat(parent,x,z,angle){
  const mesh=new T.Mesh(new T.PlaneGeometry(pageWidth,pageHeight),new T.MeshBasicMaterial({map:maps[0]}));
  mesh.position.set(x,0,z);
  mesh.rotation.y=angle;
  parent.add(mesh);
  return mesh;
}
function buildPages(){
  left=flat(hinge,pageWidth/2,-.13,pi);
  right=flat(body,-62+pageWidth/2,13.48,0);
  const geo=new T.PlaneGeometry(pageWidth,pageHeight,60,8);
  leaf=new T.Group();
  body.add(leaf);
  leaf.position.set(-62,0,13.68);
  for(const side of [T.FrontSide,T.BackSide]){
    const sheet=geo.clone();
    if(side===T.BackSide){
      const uv=sheet.attributes.uv;
      for(let v=0;v<uv.count;v++)uv.setX(v,1-uv.getX(v));
    }
    const mesh=new T.Mesh(sheet,new T.MeshBasicMaterial({map:maps[0],side,vertexColors:true}));
    sheet.setAttribute('color',new T.BufferAttribute(new Float32Array(sheet.attributes.position.count*3),3));
    mesh.frustumCulled=false;
    leaf.add(mesh);
  }
  leaf.visible=false;
  left.visible=right.visible=false;
}
// Each row follows a curved arc of fixed length. A slight delay at the bottom twists the free corner.
function bend(t){
  for(const mesh of leaf.children){
    const {position,color}=mesh.geometry.attributes;
    for(let row=0;row<=8;row++){
      let x=0,z=0;
      for(let j=0;j<=60;j++){
        const angle=t*pi+Math.sin(pi*t)*((.5-j/60)*1.37+(row/8-.5)*.23);
        if(j){x+=Math.cos(angle)*pageWidth/60;z+=Math.sin(angle)*pageWidth/60}
        const v=row*61+j;
        position.setXYZ(v,x,(.5-row/8)*pageHeight,z);
        const light=1-.46*Math.sin(angle);
        color.setXYZ(v,light,light,light);
      }
    }
    position.needsUpdate=color.needsUpdate=true;
  }
}
function spread(i){return i-i%2}
function offset(i){
  if(!single.matches)return 62;
  return i%2 ? -1.25 : 125.25;
}
function fit(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  const footer=h<=560?46:Math.max(82,h*.088);
  const scale=(h-footer)/h;
  initialFit=Math.min(1/280,(1-2*footer/h)/249,camera.aspect/186);
  readingFit=Math.min(1/225*scale,camera.aspect/(single.matches?139:287));
  camera.position.z=580;

  if(!busy){
    body.position.x=reading?offset(index):0;
    project(reading?readingFit:initialFit*zoom);
  }
}
// Center the projected boards even when perspective enlarges the nearer edge.
const corners=[];
for(const x of [-68,68])for(const y of [-101,101])for(const z of [-16,16]){
  corners.push(new T.Vector3(x,y,z));
}
function project(scale,opening=reading?1:0){
  const w=innerWidth,h=innerHeight;
  const projected=new T.Box2();
  const point=new T.Vector3();
  for(const corner of corners){
    point.copy(corner).applyQuaternion(body.quaternion);
    point.multiplyScalar(h*scale*565/(580-point.z));
    projected.expandByPoint(point);
  }
  const center=projected.getCenter(new T.Vector2());
  const footer=h<=560?46:Math.max(82,h*.088);
  camera.setViewOffset(w,h,center.x*(1-opening),mix(-center.y,footer*.39,opening),w,h);
  main.classList.toggle('zoomed',zoom>1.08&&!reading);
  camera.zoom=scale*2*565*Math.tan(pi/12);
  camera.updateProjectionMatrix();
  requestRender();
}
function animate(duration,frame){
  return new Promise(done=>{
    const start=performance.now();
    function step(now){
      const p=reduced.matches?1:Math.min(1,(now-start)/duration);
      frame((1-Math.cos(pi*p))/2);
      requestRender();
      if(p<1)requestAnimationFrame(step);
      else done();
    }
    requestAnimationFrame(step);
  });
}
function update(){
  const first=spread(index);
  left.material.map=maps[first];right.material.map=maps[first+1];
  $('#inspect').hidden=$('#tools').hidden=reading;
  $('nav').hidden=!reading;
  $('#prev').textContent=index===0?'← Cover':'← Back';
  $('#next').textContent=index>=(single.matches?5:4)?'Restart ↺':'Next →';
  $('#source').hidden=!reading||index<(single.matches?5:4);
  $('#text').innerHTML=reading?pages.slice(index,index+(single.matches?1:2)).map(p=>p.join('. ')).join(' '):'Piranesi by Susanna Clarke';
  main.classList.toggle('reading',reading);
  fit();
}
async function reset(){
  const q=body.quaternion.clone(), old=zoom;
  await animate(530,t=>{
    body.quaternion.slerpQuaternions(q,home,t);
    zoom=mix(old,1,t);
    project(initialFit*zoom);
  });
}
async function toggle(open){
  if(!ready||busy||open===reading)return;
  busy=true;
  if(open){
    index=0;
    if(zoom!==1||home.angleTo(body.quaternion)>.01)await reset();
    left.material.map=maps[0];right.material.map=maps[1];
    main.classList.add('reading');
  }
  const target=offset(index);
  $('footer').hidden=$('#tools').hidden=$('#source').hidden=true;
  await animate(1120,t=>{
    const p=open?t:1-t;
    body.quaternion.slerpQuaternions(home,straight,p);
    body.position.x=target*p;
    hinge.rotation.y=-pi*p;
    spine.scale.z=1-.122*p;
    spine.position.z=-.00196*p;
    left.visible=right.visible=p>.003;
    project(mix(initialFit,readingFit,p),p);
  });
  reading=open;
  busy=false;
  $('footer').hidden=false;
  if(!single.matches)index=spread(index);
  update();
}
async function turn(dir){
  if(!ready||busy||!reading)return;
  const old=index;
  let dest=index+dir*(single.matches?1:2);
  if(dest<0)return toggle(false);
  if(dest>=6)dest=0;
  busy=true;
  const a=spread(old),b=spread(dest), forward=b>a;
  const startX=offset(old),endX=offset(dest);
  if(a!==b){
    leaf.children[0].material.map=maps[(forward?a:b)+1];
    leaf.children[1].material.map=maps[forward?b:a];
    if(forward)right.material.map=maps[b+1];
    else left.material.map=maps[b];
    leaf.visible=true;
  }
  await animate(a===b?540:970,t=>{
    body.position.x=mix(startX,endX,t);
    if(a!==b)bend(forward?t:1-t);
  });
  leaf.visible=false;
  index=single.matches?dest:spread(dest);
  busy=false;
  update();
}
function magnify(factor){
  if(!ready||reading||busy)return;
  zoom=clamp(zoom*factor,.65,3.7);
  project(initialFit*zoom);
}
function hit(e){
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
  return ray.intersectObject(body,true).some(h=>h.object.visible&&h.object.parent.visible);
}
let start,dragged=false;
function distance(){
  const [a,b]=[...pointers.values()];
  return Math.hypot(a.x-b.x,a.y-b.y);
}
canvas.onpointerdown=e=>{
  if(!ready||busy)return;
  canvas.setPointerCapture(e.pointerId);
  const point={x:e.clientX,y:e.clientY};
  pointers.set(e.pointerId,point);
  if(pointers.size===1){start=point;dragged=false}
  else dragged=true;
};
canvas.onpointermove=e=>{
  const previous=pointers.get(e.pointerId);
  if(!previous||busy)return;
  const multi=pointers.size>1;
  const gap=multi?distance():0;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)dragged=true;
  if(reading||!dragged)return;
  if(multi){if(gap>1)magnify(distance()/gap);return}
  const speed=4.6/Math.min(innerHeight,innerWidth);
  const delta=new T.Quaternion().setFromEuler(new T.Euler((e.clientY-previous.y)*speed,(e.clientX-previous.x)*speed,0));
  body.quaternion.premultiply(delta).normalize();
  project(initialFit*zoom);
};
canvas.onpointercancel=e=>{pointers.delete(e.pointerId);dragged=true};
canvas.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||pointers.size||busy)return;
  if(!dragged&&hit(e)){
    if(!reading)toggle(true);
    else turn(single.matches||e.clientX>=innerWidth/2?1:-1);
  }else if(reading&&Math.abs(e.clientX-start.x)>45)turn(e.clientX<start.x?1:-1);
};
canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-150,150)*.0015))},{passive:false});
$('#in').onclick=()=>magnify(1.25);
$('#out').onclick=()=>magnify(.8);
$('#reset').onclick=async()=>{if(!busy){busy=true;await reset();busy=false}};
$('#open').onclick=()=>toggle(true);
$('#close').onclick=()=>toggle(false);
$('#next').onclick=()=>turn(1);
$('#prev').onclick=()=>turn(-1);
addEventListener('keydown',e=>{
  if(!ready||busy||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape')toggle(false);
  if(e.key==='Enter'&&!e.target.closest('button,a'))reading?turn(1):toggle(true);
  if(e.key==='+'||e.key==='=')magnify(1.25);
  if(e.key==='-')magnify(.8);
  if(e.key.startsWith('Arrow')){
    e.preventDefault();
    const sign=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
    if(reading)turn(sign);
    else{
      body.rotateOnWorldAxis(new T.Vector3(...(['ArrowUp','ArrowDown'].includes(e.key)?[1,0,0]:[0,1,0])),sign*.23);
      project(initialFit*zoom);
    }
  }
});
async function init(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const book = new GLTFLoader().loadAsync('./atelier.glb', event => {
    if (event.lengthComputable) {
      loading.textContent = 'Loading Piranesi · ' + Math.round(event.loaded / event.total * 100) + '%';
    }
  });
  const [gltf] = await Promise.all([book, paper.decode(), hall.decode()]);
  const root=gltf.scene;
  spine=root.children.find(o=>o.name.startsWith('Rounded'));
  const board=root.children.find(o=>o.name.startsWith('Front'));
  root.scale.setScalar(1000);
  root.position.y=-101;
  body.add(root);
  hinge.attach(board);
  body.quaternion.copy(home);
  advanceBookmark=makeBookmark(body,root);
  lightHall();
  pages.forEach((_,i)=>maps.push(printPage(i)));
  buildPages();
  fit();
  renderer.render(scene,camera);
  ready=true;
  loading.hidden=true;
  $('footer').hidden=false;
  update();
  addEventListener('resize',()=>{
    if(!single.matches) index=spread(index);
    if(!busy)update();else fit();
  });
}
init().catch(error=>{
  console.error(error);
  loading.textContent='Unable to load the 3D book. Open in a browser with WebGL 2 enabled.';
});
