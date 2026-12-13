import * as T from 'three';

function silk(){
  const weave=document.createElement('canvas');
  weave.width=144;
  weave.height=864;
  const ctx=weave.getContext('2d');
  for(let y=0;y<864;y++){
    for(let x=0;x<144;x++){
      const edge=Math.min(x,143-x);
      const warp=Math.sin(x*1.57+y*.01);
      const weft=Math.sin(1.57*y+.3*x);
      const fold=12*Math.sin(x*.054+y*.009)+6*Math.cos(x*.088-y*.012);
      const shade=warp*7+weft*5+(edge<7?24:edge<10?-13:0)+fold-27*Math.exp(-y/110);
      ctx.fillStyle='rgb('+(23+shade*.4)+','+(56+shade*.7)+','+(111+shade)+')';
      ctx.fillRect(x,y,1,1);
    }
  }
  const map=new T.CanvasTexture(weave);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return new T.MeshPhysicalMaterial({
    map,side:T.DoubleSide,roughness:.54,metalness:0,
    sheen:.36,sheenColor:0x466dae,sheenRoughness:.68,
    specularIntensity:.24
  });
}

export function makeBookmark(body,root){
  const fixed=root.children.find(o=>o.name.startsWith('Silk'));
  if(fixed)fixed.removeFromParent();
  const rows=72,cols=12,segments=12,length=31,width=5.8;
  const geometry=new T.PlaneGeometry(width,length,cols,rows);
  const ribbon=new T.Mesh(geometry,silk());
  ribbon.name='Woven bookmark';
  ribbon.frustumCulled=false;
  body.add(ribbon);
  const anchor=new T.Vector3(-53,-97.35,1.5);
  const step=length/segments;
  const points=Array.from({length:segments+1},(_,i)=>anchor.clone().add(new T.Vector3(0,-step*i,0)));
  const previous=points.map(p=>p.clone());
  const oldRotation=body.quaternion.clone();
  const oldPosition=body.position.clone();
  const curve=new T.CatmullRomCurve3(points);
  const gravity=new T.Vector3(),velocity=new T.Vector3(),delta=new T.Vector3();
  const inverse=new T.Quaternion(),relative=new T.Quaternion();
  const direction=new T.Vector3(),across=new T.Vector3(),normal=new T.Vector3();
  const temp=new T.Vector3(),center=new T.Vector3();
  const segmentAngle=new T.Quaternion();
  const down=new T.Vector3(0,-1,0);
  const position=geometry.attributes.position;
  // Keep the page exit fixed and slide the loose end over the lower board edges.
  function collide(p){
    const a=Math.abs(p.z);
    if(p.x<-58.5&&a<18)p.y=Math.min(p.y,-101.7);
    if(a<16.7){
      if(a>12.25&&p.y>-101.65)p.y=-101.65;
      else p.y=Math.min(p.y,-98.55);
    }else if(p.y>-101.65){
      p.z=Math.sign(p.z)*Math.max(a,18.5);
    }
  }
  function solve(){
    for(let k=0;k<12;k++){
      for(let i=2;i<=segments;i++){
        const a=points[i-1],b=points[i];
        delta.subVectors(b,a);
        const correction=(delta.length()-step)/Math.max(delta.length(),.0001);
        if(i>2)a.addScaledVector(delta,correction*.5);
        b.addScaledVector(delta,i===2?-correction:-correction*.5);
        if(i<segments){
          // A weak bending constraint keeps silk supple without sharp folds.
          temp.addVectors(a,points[i+1]).multiplyScalar(.5);
          b.lerp(temp,.026);
        }
        collide(b);
      }
    }
  }
  function simulate(){
    for(let i=2;i<=segments;i++){
      const p=points[i];
      velocity.subVectors(p,previous[i]).multiplyScalar(.957).clampLength(0,2.1);
      previous[i].copy(p);
      p.add(velocity).add(gravity);
      // A small set in the cloth where the ribbon was folded between leaves.
      const u=i/segments;
      p.x+=.031*Math.cos(u*5.6);
      p.z+=.022*Math.sin(u*6.28);
    }
    solve();
  }
  function shape(){
    across.set(1,0,0);
    direction.copy(down);
    for(let i=0;i<=rows;i++){
      const t=i/rows;
      curve.getPoint(t,center);
      curve.getTangent(t,temp);
      segmentAngle.setFromUnitVectors(direction,temp);
      across.applyQuaternion(segmentAngle);
      direction.copy(temp);
      const twist=.71*Math.sin(t*4.7)+.15*t+.48*t*points[segments].z/length;
      const axis=temp.copy(across).applyAxisAngle(direction,twist);
      normal.crossVectors(direction,axis).normalize();
      for(let j=0;j<=cols;j++){
        const u=2*j/cols-1;
        const crown=.34*(1-u*u)*Math.cos(t*5)+.044*Math.pow(u,8);
        const cut=Math.pow(t,18)*Math.abs(u)*1.6;
        delta.copy(center).addScaledVector(axis,width*u*.5).addScaledVector(normal,crown).addScaledVector(direction,cut);
        position.setXYZ(i*(cols+1)+j,delta.x,delta.y,delta.z);
      }
    }
    position.needsUpdate=true;
    geometry.computeVertexNormals();
  }
  let lastTime=0,remaining=0,accumulator=0;
  function advance(now){
    const elapsed=Math.min(60,Math.max(0,now-lastTime));
    lastTime=now;
    inverse.copy(body.quaternion).invert();
    gravity.set(0,-.21,0).applyQuaternion(inverse);
    const moved=oldRotation.angleTo(body.quaternion)>.00001||oldPosition.distanceToSquared(body.position)>.0001;
    if(moved){
      // Express the previous world-space motion in the book's new local frame.
      relative.multiplyQuaternions(inverse,oldRotation);
      const shift=oldPosition.sub(body.position).applyQuaternion(inverse);
      for(let i=2;i<=segments;i++){
        const p=points[i];
        temp.copy(p).applyQuaternion(relative).add(shift).sub(p).clampLength(0,6);
        temp.multiplyScalar(.86*i/segments);
        p.add(temp);
        previous[i].addScaledVector(temp,.72);
      }
      oldRotation.copy(body.quaternion);
      oldPosition.copy(body.position);
      remaining=1550;
    }
    if(remaining>0){
      accumulator+=elapsed;
      while(accumulator>=1000/120){
        simulate();
        accumulator-=1000/120;
      }
      remaining-=elapsed;
      shape();
    }
    return remaining>0;
  }
  gravity.set(0,-.21,0).applyQuaternion(inverse.copy(body.quaternion).invert());
  for(let i=0;i<120;i++)simulate();
  shape();
  return advance;
}
