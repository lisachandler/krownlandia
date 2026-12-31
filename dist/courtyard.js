import * as T from './vendor/three.module.js';

// Architectural detail remains full 3D; repeated planting uses shared geometry.
export function enrichCourtyard({scene,stone,trim,gold,navy,colliders}){
 const root=new T.Group();root.name='Courtyard craftsmanship';scene.add(root);
 const plants=new T.MeshStandardMaterial({color:'#487744',roughness:.85});
 const petals=new T.MeshStandardMaterial({color:'#fff2dd',roughness:.65,side:T.DoubleSide});
 const waterLight=new T.MeshStandardMaterial({color:'#e6c87f',emissive:'#ffc774',emissiveIntensity:.1});
 const object=new T.Object3D(),flowerGroups=new Map(),lit=[];
 let seed=737;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 function add(geometry,material,x,y,z){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;root.add(m);return m;}
 function block(x,y,z,w,h,d,m){return add(new T.BoxGeometry(w,h,d),m,x,y,z);}
 function ring(x,y,z,r,thickness,m){const o=add(new T.TorusGeometry(r,thickness,8,72),m,x,y,z);o.rotation.x=Math.PI/2;return o;}
 // Flush concentric inlays give the fountain plaza a deliberate stone pattern.
 for(const r of [7.5,8,13.5,14])ring(0,.125,-35,r,.025,gold);
 function radial(name,geometry,material,count,r,y,angleOffset=null){
  const mesh=new T.InstancedMesh(geometry,material,count);mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  object.scale.setScalar(1);
  for(let i=0;i<count;i++){
   const a=i/count*Math.PI*2;
   object.position.set(Math.cos(a)*r,y,-35+Math.sin(a)*r);
   object.rotation.set(0,angleOffset===null?0:angleOffset-a,0);
   object.updateMatrix();mesh.setMatrixAt(i,object.matrix);
  }
  mesh.computeBoundingSphere();root.add(mesh);
 }
 radial('Plaza inlay spokes',new T.BoxGeometry(.025,.012,5.45),trim,32,10.7,.127,Math.PI/2);
 radial('Fountain coping blocks',new T.BoxGeometry(.81,.17,.48),stone,48,6.6,.71,Math.PI/2);
 // Individual planting areas keep their own culling bounds and original global color order.
 let flowerIndex=0;
 function addFlower(key,flower){
  if(!flowerGroups.has(key))flowerGroups.set(key,[]);
  flowerGroups.get(key).push({...flower,index:flowerIndex++});
 }
 // Turned stone urns frame the walk without narrowing the central passage.
 const profile=[[.45,0],[.5,.1],[.35,.2],[.24,.45],[.3,.7],[.62,.95],[.72,1.3],[.76,1.4]].map(p=>new T.Vector2(...p));
 for(const x of [-5.7,5.7])for(const z of [21,-20]){
  block(x,.22,z,1.25,.4,1.25,trim);add(new T.LatheGeometry(profile,24),stone,x,.42,z);
  ring(x,1.81,z,.75,.045,gold);colliders.push({x,z,r:.95});
  for(let i=0;i<24;i++){const a=random()*Math.PI*2,r=Math.sqrt(random())*.64;addFlower(`Urn ${x} ${z}`,{x:x+Math.cos(a)*r,y:1.85+random()*.35,z:z+Math.sin(a)*r,scale:.16+random()*.08,a});}
 }
 // Flowering borders: individual petals, stems and leaves replace flat color alone.
 for(const side of [-1,1])for(const z of [5,-6,-17,-50,-61]){
  for(let i=0;i<32;i++){const x=side*10+(random()-.5)*3.3,zz=z+(random()-.5)*5.3,y=.95+random()*.45;addFlower(`Border ${side} ${z}`,{x,y,z:zz,scale:.12+random()*.08,a:random()*6.28});}
 }
 const flowerGeometry=[new T.SphereGeometry(1,7,5),new T.CylinderGeometry(.012,.017,.45,5),new T.SphereGeometry(1,6,4)];
 const colors=['#f7e7c9','#eed09a','#d77d9e','#bda2d0'].map(c=>new T.Color(c));
 for(const [key,flowers] of flowerGroups){
  const petalMesh=new T.InstancedMesh(flowerGeometry[0],petals,flowers.length*5);
  const stems=new T.InstancedMesh(flowerGeometry[1],plants,flowers.length);
  const leaves=new T.InstancedMesh(flowerGeometry[2],plants,flowers.length*3);
  flowers.forEach((f,i)=>{
   object.position.set(f.x,f.y-.24,f.z);object.rotation.set(0,0,0);object.scale.set(1,1,1);object.updateMatrix();stems.setMatrixAt(i,object.matrix);
   for(let j=0;j<5;j++){const a=j/5*Math.PI*2+f.a;object.position.set(f.x+Math.cos(a)*f.scale*.65,f.y,f.z+Math.sin(a)*f.scale*.65);object.rotation.set(0,-a,0);object.scale.set(f.scale,.035,f.scale*.52);object.updateMatrix();petalMesh.setMatrixAt(i*5+j,object.matrix);petalMesh.setColorAt(i*5+j,colors[f.index%4]);}
   for(let j=0;j<3;j++){const a=f.a+j*2.1;object.position.set(f.x+Math.cos(a)*.12,f.y-.16-j*.1,f.z+Math.sin(a)*.12);object.rotation.set(.35,a,.4);object.scale.set(.15,.025,.065);object.updateMatrix();leaves.setMatrixAt(i*3+j,object.matrix);}
  });
  for(const [name,mesh] of [['petals',petalMesh],['stems',stems],['leaves',leaves]]){
   mesh.name=key+' '+name;mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();root.add(mesh);
  }
 }
 // Keep each side in its own culling bounds, sharing immutable geometry.
 function repeated(name,geometry,material,positions){
  const mesh=new T.InstancedMesh(geometry,material,positions.length);mesh.name=name;
  mesh.castShadow=mesh.receiveShadow=true;
  object.rotation.set(0,0,0);object.scale.setScalar(1);
  positions.forEach((position,i)=>{object.position.set(...position);object.updateMatrix();mesh.setMatrixAt(i,object.matrix);});
  mesh.computeBoundingSphere();root.add(mesh);
 }
 const balusterGeometry=new T.CylinderGeometry(.09,.13,1.1,10),finialGeometry=new T.SphereGeometry(.14,10,8),fluteGeometry=new T.BoxGeometry(.045,6,.055);
 // A pair of balustrades finishes the outer edges of the gate conservatories.
 for(const side of [-1,1]){
  const x=side*21.5;
  for(const y of [.3,1.5])block(x,y,14,.48,.2,12.5,stone);
  const railPositions=Array.from({length:13},(_,i)=>8+i);
  repeated(`Gate balusters ${side}`,balusterGeometry,stone,railPositions.map(z=>[x,.92,z]));
  repeated(`Gate railing finials ${side}`,finialGeometry,trim,railPositions.map(z=>[x,1.02,z]));
  colliders.push({x,z:14,w:.65,d:6.5});
  for(const z of [8,20]){block(x,.85,z,.7,1.7,.7,stone);add(new T.SphereGeometry(.28,12,10),gold,x,1.92,z);}
  // Fluted pier faces and inset lighting emphasize the original crown arch.
  repeated(`Gate pier flutes ${side}`,fluteGeometry,trim,Array.from({length:7},(_,i)=>[side*8+(i-3)*.22,4.7,15.66]));
  for(const z of [12.2,15.8]){const l=add(new T.BoxGeometry(1.7,.09,.18),waterLight,side*8,.8,z);lit.push(l);}
  const spot=new T.SpotLight('#ffcd83',0,22,.48,.7,1.5);spot.position.set(side*8,.65,18);spot.target.position.set(side*8,8,14);root.add(spot,spot.target);lit.push(spot);
 }
 // Small recessed fountain lights add depth after sunset without extra shadows.
 radial('Recessed fountain lights',new T.SphereGeometry(.075,8,6),waterLight,12,5.9,.8);
 let previous=null;
 return (ms,night)=>{if(night===previous)return;previous=night;waterLight.emissiveIntensity=.1+2.9*Number(night);for(const l of lit)if(l.isLight)l.intensity=55*Number(night);};
}
