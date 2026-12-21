import { makeLandmarks } from "./prague-landmarks.js";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { handClay, thumbPressed } from "./hand-clay.js";

function profile(points, bevel=.05) {
  const shape=new T.Shape();
  points.forEach(([x,y],i)=>i ? shape.lineTo(x,y) : shape.moveTo(x,y));
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
  geometry.translate(0,0,-.5);
  return mergeVertices(geometry);
}

function cobbles() {
  const tile=document.createElement("canvas");
  tile.width=tile.height=384;
  const ctx=tile.getContext("2d");
  ctx.fillStyle="#c6aea0";ctx.fillRect(0,0,384,384);
  // Small offset setts fill the interstices between the larger fans.
  for(let row=0;row<32;row++)for(let col=-1;col<25;col++){
    ctx.fillStyle=["#d9bfa9","#d3bda9","#cab7a4"][(col+row*2+3)%3];
    ctx.fillRect(col*17+(row%2)*8,row*12,15,10);
  }
  const tones=["#d9bfa4","#c7ad9b","#e2c9af","#cfb49f","#ccb9a9","#e6cdb1"];
  // Overlapping fan courses, as on a small Prague square.
  for(let row=-2;row<5;row++)for(let col=-2;col<4;col++){
    const cx=col*192+(row%2)*96, cy=row*96;
    for(let course=0;course<6;course++){
      const radius=9+course*16, count=3+course*3;
      for(let j=0;j<count;j++){
        const a=Math.PI+j*Math.PI/count+.015, b=Math.PI+(j+1)*Math.PI/count-.015;
        ctx.beginPath();ctx.arc(cx,cy,radius+8,a,b);ctx.arc(cx,cy,Math.max(1,radius-6),b,a,true);ctx.closePath();
        ctx.fillStyle=tones[(course*7+j*13+Math.abs(col))%tones.length];ctx.fill();
        ctx.strokeStyle="#c2ab97";ctx.lineWidth=1.5;ctx.stroke();
      }
    }
  }
  const map=new T.CanvasTexture(tile);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(23,14);
  return map;
}

export function addPrague(group,low) {
  const block=thumbPressed(new RoundedBoxGeometry(1,1,1,low?1:2,.095));
  const bead=new T.SphereGeometry(.5,low?10:12,low?7:9);
  const roof=profile([[-.54,0],[0,.60],[.54,0]]);
  const gable=profile([[-.5,0],[-.50,.14],[-.35,.17],[-.32,.37],[-.17,.40],[0,.64],[.18,.40],[.32,.37],[.36,.17],[.50,.14],[.5,0]]);
  const arch=profile([[-.5,0],[-.5,.65],[-.44,.83],[-.28,.96],[0,1],[.28,.96],[.44,.83],[.5,.65],[.5,0]]);
  const dome=new T.LatheGeometry([[.42,0],[.54,.08],[.57,.23],[.53,.39],[.39,.58],[.18,.74],[.13,.91],[.07,1]].map(([r,h])=>new T.Vector2(r,h)),20);
  const spire=new T.ConeGeometry(.5,1,8);
  // Shallow chamfers need few faces even on a street of individual roof tiles.
  const corners=[];
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    corners.push(new T.Vector3(x*.5,y*.44,z*.44),new T.Vector3(x*.44,y*.5,z*.44),new T.Vector3(x*.44,y*.44,z*.5));
  }
  const trim=mergeVertices(new ConvexGeometry(corners));
  const pebble=new T.SphereGeometry(.5,7,5);
  const batches=new Map(), dummy=new T.Object3D();
  let origin=new T.Matrix4();
  function part(geometry,color,x,y,z,w,h,d,angle=0,pitch=0) {
    if(geometry===block && (low || Math.min(w,h,d)<.46))geometry=trim;
    if(geometry===bead && Math.min(w,h,d)<.4)geometry=pebble;
    // Keep distant streets independently cullable in opposing role views.
    const sectorX=Math.floor((origin.elements[12]+8)/17);
    const sectorZ=Math.floor((origin.elements[14]+8)/17);
    const key=geometry.id+":"+sectorX+":"+sectorZ;
    if(!batches.has(key))batches.set(key,{geometry,poses:[]});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,angle,0,"YXZ");dummy.updateMatrix();
    batches.get(key).poses.push({matrix:origin.clone().multiply(dummy.matrix),color});
  }
  function place(x,z,angle,y=0,scale=1) {
    origin=new T.Matrix4().makeRotationY(angle);
    origin.scale(new T.Vector3(scale,scale,scale));origin.setPosition(x,y,z);
  }
  const honey=0xe7bd85, plaster=0xffe6be, glass=0x5b8588, copper=0x68978c, tile=0xb75f4e, iron=0x4d635e;
  const petals=[0xb55d68,0xe29a68,0xce7f90];
  function windowAt(x,y,front,flowers) {
    part(arch,plaster,x,y,front,.68,.94,.13);
    part(arch,glass,x,y+.08,front+.075,.52,.76,.10);
    part(block,honey,x,y+.47,front+.14,.045,.68,.045);
    part(block,honey,x,y+.53,front+.14,.5,.055,.05);
    part(block,plaster,x,y,front+.08,.79,.11,.24);
    if(flowers){
      part(block,tile,x,y+.02,front+.23,.70,.18,.24);
      part(bead,0x759268,x,y+.14,front+.24,.70,.23,.22);
      for(let j=0;j<3;j++) part(bead,petals[j],x+(j-1)*.18,y+.21+.04*(j%2),front+.29,.14,.15,.13);
    }
  }
  function house(x,z,turn,i,scale=1,y=0,featured=false) {
    place(x,z,turn,y,scale);
    const colors=[0xe9bc84,0xd08c7b,0xe3bd67,0x93b6a7,0xba9cae];
    const w=2.9+(i%4)*.27,h=2.68+(i%5)*.44,front=1.20;
    part(block,colors[i%5],0,h/2,0,w,h,2.4);
    part(block,honey,0,.24,.02,w+.06,.43,2.42);
    part(block,plaster,0,1.58,.04,w+.12,.14,2.48);
    part(block,plaster,0,h-.03,0,w+.18,.23,2.56);
    if(i%3===1){
      part(bead,plaster,0,h-.68,front+.10,.73,.60,.21);
      part(bead,colors[(i+2)%5],0,h-.68,front+.18,.53,.42,.16);
      part(bead,honey,0,h-.68,front+.27,.22,.21,.08);
    }
    part(roof,i%2?tile:0xc67757,0,h+.04,0,2.65,2.3,w+.19,Math.PI/2);
    if(featured){
      const cols=low ? 7 : 10, rows=low ? 3 : 5;
      for(const side of [-1,1])for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
        const t=(row+.52)/rows;
        const pigment=[0xb8593d,0xc86a47,0xd98251,0xae523f,0xc2744f][(col*3+row+i)%5];
        part(trim,pigment,((col+.5)/cols-.5)*w,h+1.49-1.42*t,side*1.39*t,
          w/cols*.97,.105,2.0/rows*1.05,0,side*.77);
      }
    }
    if(!low || i%2===1){
      for(const s of [-1,1]){
        part(block,colors[i%5],s*w*.28,h+.24,.63,.53,.54,.48);
        part(roof,tile,s*w*.28,h+.48,.63,.63,.47,.60);
        part(arch,glass,s*w*.28,h+.06,.90,.30,.34,.06);
      }
    }
    part(block,tile,w*.26,h+1.23,-.27,.36,.83,.44);
    part(block,plaster,w*.26,h+1.66,-.27,.43,.12,.51);
    // A projecting baroque gable and little oval attic window.
    part(gable,colors[i%5],0,h,front-.22,w*.68,1.80,.46);
    part(bead,plaster,0,h+.46,front+.06,.54,.56,.11);
    part(bead,glass,0,h+.46,front+.13,.34,.36,.08);
    for(const s of [-1,1]){
      windowAt(s*w*.27,h-1.22,front,!low||i%2===0);
      if(!low) part(block,plaster,s*(w/2-.12),h*.52,front-.04,.15,h*.86,.15);
    }
    part(arch,plaster,0,.10,front,.89,1.34,.13);
    part(arch,0x795b50,0,.12,front+.08,.66,1.13,.10);
    part(bead,honey,.20,.63,front+.15,.09,.09,.07);
    if(featured){
      for(const side of [-1,1]){
        part(block,0x658778,side*w*.27+.36,h-.84,front+.10,.18,.66,.08,.05);
        part(block,0x658778,side*w*.27-.36,h-.84,front+.10,.18,.66,.08,-.06);
        part(arch,plaster,side*w*.29,.22,front+.02,.91,1.08,.12);
        part(arch,glass,side*w*.29,.27,front+.12,.71,.90,.09);
      }
    }
    if(i%3===0) {
      // A hanging coffee-cup sign in relief.
      part(block,iron,w*.34,1.52,front+.26,.08,.08,.55);
      part(bead,0x76513f,w*.34,1.16,front+.49,.65,.54,.11);
      part(bead,plaster,w*.34,1.19,front+.56,.29,.15,.06);
      part(block,plaster,w*.34,1.09,front+.57,.33,.045,.04);
      for(let j=-2;j<=2;j++){
        part(block,j%2?plaster:0xb9675c,j*.36,1.53,front+.36,.37,.11,.83);
        part(bead,j%2?plaster:0xb9675c,j*.36,1.44,front+.75,.37,.27,.15);
      }
      for(const s of [-1,1]){
        part(bead,0x996c49,s*.95,.55,front+.86,.57,.11,.57);
        part(block,iron,s*.95,.26,front+.86,.09,.50,.09);
      }
    }
  }
  makeLandmarks({place,part,block,bead,roof,arch,dome,profile,low});
  // Foreground façades flank the sightlines. Upper streets are smaller stage flats.
  const street=[
    [-12.2,-10.9,.52,0,1.10],[-9.6,-14.6,.36,4,1],[-6.1,-15.4,.22,2,.97],
    [8.9,-17.8,-.26,3,1],[12.1,-15.1,-.38,1,1.07],[15.2,-13.6,-.62,8,1.08],
    [17.6,-10.6,-1.03,2,1.03],[18.1,-7.3,-1.34,4,.91],[18.7,-4,-1.47,9,1.05],
    [19.8,-1.7,-1.65,7,1],[20.3,1.4,-1.80,0,.98],[19.6,4.65,-1.98,1,1.02],
    [17.3,6.3,-2.62,6,.94],
    [-13.9,-8.1,1.07,3,1],[-15.1,-4.8,1.33,7,1.04],[-15.5,-1.3,1.56,6,1],
    [-11.4,19.9,2.92,6,.88],[-8.3,20.2,3.04,3,.94],[-5.3,20.4,3.09,0,.83],
    [9.6,20.1,-3.02,4,.86],[12.6,19.9,-2.92,1,.88],[15.6,20.2,-2.78,5,1]
  ];
  for(const [x,z,r,i,size] of street)house(x,z,r,i,size,0,i===0||i===3||i===1);
  // A second layer of terracotta roofs on the Hradčany slope.
  for(let i=0;i<11;i++){
    const x=-13+i*2.85,z=22.3+.50*Math.sin(i);
    place(x,z,Math.PI+.14*Math.sin(i*2),.55,.88);
    const h=1.15+.3*(i%3);
    part(block,[0xe1b487,0xe0c597,0xd59f89][i%3],0,h*.5,0,3.09,h,1.9);
    part(roof,i%2?0xb7583c:0xd68152,0,h,0,2.17,1.49,3.25,Math.PI/2);
    for(let n=-1;n<=1;n++)part(arch,glass,n*.82,.42,1,.34,.52,.06);
  }
  // St Nicholas dome anchors the opposite view through an opening in the street.
  place(-.9,-18.45,.19);
  part(block,0xd9b57e,0,1.45,0,4.7,2.88,2.85);
  part(roof,tile,0,2.87,0,2.99,1.64,4.84,Math.PI/2);
  part(block,plaster,0,3.43,0,2.83,1.18,2.66);
  for(let i=-1;i<2;i++)part(arch,glass,i*.83,3.05,1.36,.42,.71,.10);
  part(dome,copper,0,3.98,0,3.44,1.86,3.32);
  part(block,plaster,0,5.91,0,.51,.43,.48);
  part(dome,copper,0,6.12,0,.74,.72,.71);
  part(bead,honey,0,6.93,0,.18,.24,.18);
  part(block,0xe5c594,2.46,2.38,0,1.05,4.75,1.14);
  part(arch,glass,2.46,3.63,.60,.48,.79,.07);
  part(dome,copper,2.46,4.81,0,1.35,1.62,1.4);
  part(bead,honey,2.46,6.52,0,.19,.27,.19);
  place(0,0,0);
  for(const x of [-9,-4,3,11]){
    const z=-11.2;
    part(block,iron,x,1.14,z,.11,2.16,.11);
    part(block,iron,x,.18,z,.32,.35,.32);
    part(bead,0xffdb9c,x,2.44,z,.41,.58,.41);
    part(spire,iron,x,2.82,z,.57,.3,.57);
    part(block,iron,x,2.18,z,.37,.10,.37);
    part(block,0xad8060,x+1.13,.54,z,1.16,.13,.43);
    part(block,0xad8060,x+1.13,.82,z-.19,1.16,.38,.10);
    for(const s of [-1,1])part(block,iron,x+1.13+s*.43,.25,z,.12,.48,.29);
  }
  // Small street trees frame the ends of the quay, leaving the central spans open.
  for(const x of [-14,-11,9.5,11.4,19.8]){
    part(block,0xb18466,x,.26,6.9,.76,.53,.73);
    part(block,0x88674c,x,1.0,6.9,.18,1.52,.19);
    for(let j=0;j<4;j++)part(bead,[0x89995b,0x688454,0xa1ad68,0x739369][j],
      x+.34*Math.cos(j*2.1),1.72+.16*(j%3),6.87+.28*Math.sin(j*2),.98,1.14,.90);
  }
  const pigment=new T.Color();
  const reliefPaint=new T.MeshLambertMaterial({color:0xf2f2f2});
  for(const {geometry,poses} of batches.values()){
    const smallRelief=geometry===pebble || geometry===arch || (!low && geometry===trim);
    const mesh=new T.InstancedMesh(geometry,smallRelief ? reliefPaint : handClay(0xffffff),poses.length);
    poses.forEach(({matrix,color},i)=>{
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,pigment.setHex(color));
    });
    // Window frames, petals and individual tiles are already shaded by their façades.
    // Keep the large silhouettes in the shadow pass.
    mesh.castShadow=!low && geometry!==pebble && geometry!==trim && geometry!==arch;
    mesh.receiveShadow=true;
    mesh.matrixAutoUpdate=false;
    group.add(mesh);
  }
  const paving=new T.Mesh(new T.PlaneGeometry(68,40),new T.MeshStandardMaterial({map:cobbles(),roughness:1}));
  paving.name="prague-square";
  paving.rotation.x=-Math.PI/2;paving.position.set(0,-.025,-12.7);paving.receiveShadow=true;group.add(paving);
  // Ground the model beyond the opposite quay and between the streets.
  const earth=new T.Mesh(new T.PlaneGeometry(154,154),new T.MeshLambertMaterial({color:0xb3ab8b}));
  earth.rotation.x=-Math.PI/2;earth.position.y=-.63;group.add(earth);
  const birds=[],blooms=[];
  function blob(parent,color,x,y,z,w,h,d){
    const m=new T.Mesh(bead,handClay(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  for(let i=0;i<(low?2:4);i++){
    const bird=new T.Group();group.add(bird);
    blob(bird,0x879497,0,0,0,.24,.23,.48);
    blob(bird,0x697f82,0,.12,.15,.17,.19,.17);
    blob(bird,honey,0,.10,.26,.07,.07,.13);
    const wings=[-1,1].map(s=>blob(bird,0x74818a,s*.21,.02,-.04,.50,.074,.23));
    birds.push({bird,wings});
  }
  for(const x of [-7,10]){
    blob(group,tile,x,.30,-11.35,.85,.67,.85);
    const tuft=new T.Group();tuft.position.set(x,.53,-11.35);group.add(tuft);blooms.push(tuft);
    blob(tuft,0x829e71,0,.12,0,.80,.52,.64);
    for(let i=0;i<5;i++)blob(tuft,petals[i%3],.29*Math.cos(i*2),.34+.055*(i%2),.22*Math.sin(i*2),.19,.18,.17);
  }
  const wake=new T.InstancedMesh(pebble,handClay(0xa6c9bd),low?10:20);
  group.add(wake);
  function ripple(time){
    for(let i=0;i<wake.count;i++){
      const phase=time*.50+i*1.91;
      dummy.position.set(-21+(i*4.77)%42+.16*Math.sin(phase),.006,8+(i*2.27)%10);
      dummy.rotation.set(0,.12*Math.sin(i),0);
      dummy.scale.set(1+.25*Math.sin(phase),.035,.13);
      dummy.updateMatrix();wake.setMatrixAt(i,dummy.matrix);
    }
    wake.instanceMatrix.needsUpdate=true;
  }
  return time=>{
    ripple(time);
    birds.forEach(({bird,wings},i)=>{
      const a=time*.23+i*1.72;bird.position.set(-2+8*Math.cos(a),7.5+.4*Math.sin(a*2),-11+2.5*Math.sin(a));
      bird.rotation.y=-a;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*.59*Math.sin(time*7+i));
    });
    blooms.forEach((g,i)=>g.rotation.z=.055*Math.sin(time*1.4+i));
  };
}
