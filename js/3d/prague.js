import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { handClay, thumbPressed } from "./hand-clay.js";

function profile(points, bevel=.05) {
  const shape=new T.Shape();
  points.forEach(([x,y],i)=>i ? shape.lineTo(x,y) : shape.moveTo(x,y));
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2});
  geometry.translate(0,0,-.5);
  return geometry;
}

function cobbles() {
  const tile=document.createElement("canvas");
  tile.width=tile.height=256;
  const ctx=tile.getContext("2d");
  ctx.fillStyle="#a3978a";ctx.fillRect(0,0,256,256);
  const tones=["#c5b7a6","#d1c2b0","#beb2a5","#d4c6b7","#c9bdae"];
  for(let row=0;row<8;row++) for(let col=-1;col<8;col++) {
    const n=(col+8)%8, x=col*32+(row%2)*16,y=row*32;
    const inset=1+.8*Math.sin(n+row*4);
    ctx.beginPath();ctx.roundRect(x+inset,y+1,30,30,5);ctx.fillStyle=tones[(n*3+row*7)%tones.length];ctx.fill();
    ctx.strokeStyle="#ddd0be";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+6,y+3);ctx.lineTo(x+24,y+3);ctx.stroke();
  }
  const map=new T.CanvasTexture(tile);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(14,13);
  return map;
}

export function addPrague(group,low) {
  const block=thumbPressed(new RoundedBoxGeometry(1,1,1,low?1:2,.095));
  const bead=new T.SphereGeometry(.5,12,10);
  const roof=profile([[-.54,0],[0,.60],[.54,0]]);
  const gable=profile([[-.5,0],[-.50,.14],[-.35,.17],[-.32,.37],[-.17,.40],[0,.64],[.18,.40],[.32,.37],[.36,.17],[.50,.14],[.5,0]]);
  const arch=profile([[-.5,0],[-.5,.65],[-.44,.83],[-.28,.96],[0,1],[.28,.96],[.44,.83],[.5,.65],[.5,0]]);
  const dome=new T.LatheGeometry([[.42,0],[.54,.08],[.57,.23],[.53,.39],[.39,.58],[.18,.74],[.13,.91],[.07,1]].map(([r,h])=>new T.Vector2(r,h)),20);
  const spire=new T.ConeGeometry(.5,1,8);
  const batches=new Map(), dummy=new T.Object3D();
  let origin=new T.Matrix4();
  // Batch repeated windows, tiles and mouldings by geometry and clay pigment.
  function part(geometry,color,x,y,z,w,h,d,angle=0) {
    const key=geometry.id+":"+color;
    if(!batches.has(key)) batches.set(key,{geometry,color,poses:[]});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,angle,0);dummy.updateMatrix();
    batches.get(key).poses.push(origin.clone().multiply(dummy.matrix));
  }
  function place(x,z,angle) {
    origin=new T.Matrix4().makeRotationY(angle);origin.setPosition(x,0,z);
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
  function house(x,z,turn,i) {
    place(x,z,turn);
    const colors=[0xecc49b,0xd4a39f,0xe9d296,0xaac6b8,0xc0aac1];
    const w=2.95+(i%3)*.22,h=3.15+(i%3)*.49,front=1.20;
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
  [-10,-6.5,-3,.5,4,7.5,11].forEach((x,i)=>house(x,-19.4-.38*Math.cos(i),.04*Math.sin(i),i));
  house(-21,-6.1,1.13,7);house(-2.2,19.1,3.09,8);
  house(23,-6.4,-1.16,9);house(1.3,19.4,3.18,10);
  // Hradčany ridge: a long palace, cathedral nave and paired gothic spires.
  place(-3,-25,-.08);
  part(bead,0x91a18a,0,1,-1,25,5.6,6);
  part(block,0xdfc49f,-.5,4.35,0,16.3,1.8,2);
  part(roof,tile,-.5,5.22,0,2.22,1.44,16.6,Math.PI/2);
  part(block,0xc6b09b,.4,6.12,-.2,3.8,2.3,1.75);
  part(roof,copper,.4,7.23,-.2,2.25,1.9,4.1,Math.PI/2);
  for(const x of [-1.4,1.35,6.1,-7.2]){
    const tall=x===-1.4||x===1.35,h=tall?7.95:6.25;
    part(block,0xd5bca3,x,h-1.3,.51,.82,2.6,.83);
    part(arch,glass,x,h-.88,.98,.30,.68,.09);
    part(block,plaster,x,h,.50,1,.20,1);
    part(spire,copper,x,h+1.04,.5,1.18,2.04,1.18);
    part(bead,honey,x,h+2.10,.5,.19,.24,.19);
  }
  for(let i=0;i<16;i++) part(arch,glass,-8+i,4.22,1.02,.37,.68,.12);
  // Copper onion dome and lantern above the Lesser Town rooftops.
  place(-10.2,-21.5,.10);
  part(block,0xe7c497,0,3.8,0,2.13,3.4,1.9);
  part(block,plaster,0,5.50,0,2.25,.25,2.02);
  part(dome,copper,0,5.57,0,2.16,1.45,2.04);
  part(block,0xc3bb91,0,7.15,0,.32,.38,.32);
  part(dome,copper,0,7.33,0,.62,.56,.62);
  part(bead,honey,0,7.94,0,.15,.21,.15);
  place(0,0,0);
  for(const x of [-9,-3,3,9]){
    const z=-17;
    part(block,iron,x,1.14,z,.11,2.16,.11);
    part(block,iron,x,.18,z,.32,.35,.32);
    part(bead,0xffdb9c,x,2.44,z,.41,.58,.41);
    part(spire,iron,x,2.82,z,.57,.3,.57);
    part(block,iron,x,2.18,z,.37,.10,.37);
    part(block,0xad8060,x+1.13,.54,z,1.16,.13,.43);
    part(block,0xad8060,x+1.13,.82,z-.19,1.16,.38,.10);
    for(const s of [-1,1])part(block,iron,x+1.13+s*.43,.25,z,.12,.48,.29);
  }
  for(const {geometry,color,poses} of batches.values()){
    const mesh=new T.InstancedMesh(geometry,handClay(color),poses.length);
    poses.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=!low;mesh.receiveShadow=true;group.add(mesh);
  }
  const paving=new T.Mesh(new T.PlaneGeometry(62,55),new T.MeshStandardMaterial({map:cobbles(),roughness:1}));
  paving.rotation.x=-Math.PI/2;paving.position.y=-.025;paving.receiveShadow=true;group.add(paving);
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
  for(const x of [-7,6]){
    blob(group,tile,x,.30,-17.1,.85,.67,.85);
    const tuft=new T.Group();tuft.position.set(x,.53,-17.1);group.add(tuft);blooms.push(tuft);
    blob(tuft,0x829e71,0,.12,0,.80,.52,.64);
    for(let i=0;i<5;i++)blob(tuft,petals[i%3],.29*Math.cos(i*2),.34+.055*(i%2),.22*Math.sin(i*2),.19,.18,.17);
  }
  return time=>{
    birds.forEach(({bird,wings},i)=>{
      const a=time*.23+i*1.72;bird.position.set(-2+8*Math.cos(a),4.1+.4*Math.sin(a*2),-7+2.5*Math.sin(a));
      bird.rotation.y=-a;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*.59*Math.sin(time*7+i));
    });
    blooms.forEach((g,i)=>g.rotation.z=.055*Math.sin(time*1.4+i));
  };
}
