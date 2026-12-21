import { ConeGeometry } from "three";

// Stage miniatures share the street's clay, moulds and instancing batches.
export function makeLandmarks({place,part,block,bead,roof,arch,dome,profile,low}){
  const slate=0x465659, patina=0x689281, limestone=0xcfad85, cream=0xf1d3a0;
  const shade=0x575955, gilt=0xe5ac54, brick=0xb65c42;
  const lancet=profile([[-.48,0],[-.48,.65],[-.29,.88],[0,1.08],[.29,.88],[.48,.65],[.48,0]],.018);
  const needle=new ConeGeometry(.5,1,8).translate(0,.5,0);
  const steep=(x,y,z,w,h,d)=>part(roof,slate,x,y,z,w,h,d);
  function pinnacles(x,y,z,w,h){
    part(needle,slate,x,y,z,w,h,w*.66);
    part(bead,gilt,x,y+h,z,.09,.15,.09);
  }
  function gothicWindow(x,y,z,w,h){
    part(lancet,cream,x,y,z,w,h,.10);
    part(lancet,shade,x,y+.035,z+.06,w*.74,h*.84,.08);
    part(block,limestone,x,y+h*.37,z+.11,.038,h*.70,.04);
  }
  // Hill, palace terraces and the three distinct towers of St Vitus.
  place(0,0,0);
  part(block,0xb5a180,0,-.44,25.8,64,.85,13);
  for(let i=0;i<8;i++){
    const x=-29+8.1*i;
    part(bead,[0x89996f,0x758c71,0xa0a57b][i%3],x,.64,28+.7*Math.sin(i),14,3.8+(i%3)*.65,7.8);
  }
  place(7.5,26.4,Math.PI-.20,0,.92);
  for(const [x,z,w,h,d,color] of [[0,0,26,4,9,0x849263],[-6,-1,14,3.8,7,0x748766],[6,-1,17,3.5,7,0x9ca16b]]){
    part(bead,color,x,.18,z,w,h,d);
  }
  part(block,0xb38d70,0,1.18,1,19,1.12,2.4);
  for(const [x,y,z,w] of [[-6,1.55,0,5.9],[.1,1.7,-.2,6.7],[6.2,1.58,.2,5.4]]){
    part(block,cream,x,y+.56,z,w,1.55,1.85);
    part(block,0xecc391,x,y+.06,z+.9,w,.19,.23);
    part(block,0xeacdac,x,y+1.24,z,w+.14,.12,2.0);
    part(roof,brick,x,y+1.30,z,2.0,1.36,w+.2,Math.PI/2);
    for(let i=0;i<Math.floor(w);i++)part(arch,shade,x-w*.4+i,y+.32,z+.97,.32,.61,.09);
  }
  // The palace gallery sits on its own terrace below the taller Gothic nave.
  place(7.9,24.5,-2.92,1.28);
  part(block,0xc0a085,0,.31,0,13,.68,2.0);
  part(block,0xe9c392,0,1.03,0,12.7,1.20,1.50);
  part(roof,0xb56143,0,1.65,0,1.73,1.35,12.95,Math.PI/2);
  for(let n=-7;n<=7;n++){
    part(arch,cream,n*.81,.60,.77,.48,.80,.08);
    part(arch,shade,n*.81,.64,.82,.33,.68,.06);
  }
  for(const end of [-1,1]){
    part(block,0xeac49a,end*5.85,1.44,.14,1.55,2.12,1.65);
    part(dome,patina,end*5.85,2.50,.14,1.70,1.03,1.70);
    pinnacles(end*5.85,3.54,.14,.23,.50);
  }
  place(8.2,27.7,-2.62);
  part(bead,0x82926a,0,.93,0,13.4,4.7,7.2);
  part(block,0xb99e80,0,2.77,0,5.75,1.25,3.9);
  part(block,cream,0,3.30,0,5.93,.18,4.08);
  place(8.2,27.7,-2.62,3.31,1.04);
  part(block,limestone,0,1.24,0,4.7,2.45,1.8);
  part(roof,slate,0,2.47,0,2.05,2.05,4.8,Math.PI/2); // longitudinal nave below the spires
  for(let i=-2;i<=2;i++){
    const x=i*.87;
    gothicWindow(x,1.19,.93,.58,1.16);
    part(block,cream,x+.37,.85,1.06,.14,1.69,.55);
    part(block,limestone,x+.37,.65,1.45,.21,1.32,.36);
    part(block,cream,x+.37,1.37,1.24,.15,.13,.69,0,.52);
    pinnacles(x+.37,1.73,1.06,.21,.53);
  }
  for(const z of [-.78,.78]){
    part(block,limestone,-2.32,1.70,z,.91,3.4,.86);
    gothicWindow(-2.32,2.34,z+.45,.62,.94);
    part(block,cream,-2.32,3.42,z,1.03,.15,1);
    pinnacles(-2.32,3.48,z,.94,2.12);
    for(const dx of [-.4,.4])pinnacles(-2.32+dx,3.46,z+.34,.19,.68);
  }
  const x=.94,z=1.05;
  part(block,limestone,x,1.92,z,1.22,3.85,1.12);
  gothicWindow(x,2.26,z+.57,.80,1.07);
  part(bead,gilt,x,3.55,z+.6,.53,.53,.09);
  part(bead,shade,x,3.55,z+.66,.38,.38,.05);
  part(block,cream,x,3.62,z+.71,.038,.16,.03);
  part(block,cream,x-.065,3.54,z+.71,.14,.035,.03);
  part(dome,patina,x,3.85,z,1.35,.96,1.26);
  part(block,slate,x,4.86,z,.29,.45,.29);
  pinnacles(x,5.07,z,.55,.88);

  // Pale overlapping clay clouds form a distant backdrop above the city roofs.
  for(const [x,y,z,scale] of [[-13,8,36,1.1],[18,10,39,1.4],[32,8,-11,.9],[-8,9,-33,1.2]]){
    place(x,z,.2,y,scale);
    for(let i=0;i<5;i++){
      part(bead,i%2?0xf5e4ce:0xf4eee1,(i-2)*1.25,.25*Math.sin(i),0,2.9,1.05+.6*Math.sin(i*.8),1.25);
    }
  }

  // The river crosses the set behind branch B. The bridge spans both banks.
  const teal=0x58999a;
  place(0,0,0);
  part(block,teal,0,-.30,13.3,64,.49,12.2);
  for(const bank of [7.28,19.28]){
    part(block,0xa69b85,0,.05,bank,59,.36,.48);
    for(let i=-14;i<=14;i++){
      part(block,i%2?0xc2b09a:0xb5a089,i*2,.24,bank,1.96,.14,.50,.008*Math.sin(i));
    }
  }
  const span=profile([[-.5,0],[-.5,1],[.5,1],[.5,0],[.40,0],
    ...Array.from({length:15},(_,i)=>{const a=i*Math.PI/14;return [.40*Math.cos(a),.78*Math.sin(a)];}),[-.5,0]],.014);
  place(-2,13.25,-.68);
  const sandstone=[0xc9ac8c,0xb99d81,0xd7b894];
  for(let i=0;i<7;i++){
    const cx=(i-3)*2.65;
    part(span,sandstone[i%3],cx,-.05,0,2.66,1.62,1.10);
    for(const side of [-1,1]){
      part(block,0xad8d70,cx,1.66,side*.54,2.66,.25,.19);
      part(block,cream,cx,1.82,side*.54,2.66,.09,.22);
      // Raised keystones follow the arch instead of filling its opening.
      for(let j=1;j<=7;j++){
        const a=j*Math.PI/8;
        part(bead,sandstone[(j+i)%3],cx+1.10*Math.cos(a),1.29*Math.sin(a),side*.56,.21,.19,.12);
      }
    }
    const px=cx-1.325;
    part(bead,0xa38b70,px,.32,0,.52,1.30,1.94);
    for(const side of [-1,1]){
      const zz=side*.51;
      part(block,0x987d68,px,1.94,zz,.42,.29,.4);
      part(bead,0x505751,px,2.27,zz,.26,.56,.22);
      part(bead,0x605e51,px+.06,2.62,zz,.16,.19,.16);
      part(bead,0x686655,px-.13,2.35,zz,.15,.28,.16);
    }
  }
  for(const [x,h] of [[-9.48,2.3],[9.48,3.05]]){
    part(span,0x947b69,x,1.45,0,1.35,1.36,1.3);
    part(block,0xaa9178,x,2.81+(h-1.36)/2,0,1.35,h-1.36,1.32);
    gothicWindow(x,2.83,.68,.59,.56);
    steep(x,1.45+h,0,1.58,1.93,1.62);
    for(const dx of [-.65,.65])pinnacles(x+dx,1.45+h,.55,.29,.72);
  }
  // Raised pigment ribbons give the Vltava broad, slightly uneven strokes.
  place(0,0,0);
  for(let i=0;i<(low?46:82);i++){
    const x=-29+((i*17.27)%58), z=7.8+((i*2.39)%10.8);
    part(bead,[0x71abaa,0x41898d,0x8dbcb1,0x609e9a][i%4],x,-.035,z,
      1.1+.63*(i%4),.065,.17+.07*(i%3),.12*Math.sin(i));
  }
}
