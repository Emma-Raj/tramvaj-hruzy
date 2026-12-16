import * as THREE from "three";
import { thumbPressed } from "./hand-clay.js";

export function addNature(scene,season,low) {
  const blob = new THREE.SphereGeometry(1, 10, 8);
  const palette = [0x597948, 0xaaa18c, 0xe7a1a1, 0xf2cc72, 0xfcf1db, 0x677c79]
    .map(color => new THREE.MeshStandardMaterial({ color, roughness: .95 }));
  const moving = [];
  function shape(parent, material, position, scale) {
    const mesh = new THREE.Mesh(blob, palette[material]);
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }
  for (let i = 0; i < (season==="winter"?0:24); i += 1) {
    const angle = i * 2.4;
    const radius = 8.6 + (i % 5) * .85;
    const plant = new THREE.Group();
    plant.position.set(Math.cos(angle) * radius, -.13, Math.sin(angle) * radius);
    if (Math.abs(plant.position.z) < 5 && Math.abs(plant.position.x) < 11.6) continue;
    scene.add(plant);
    shape(plant, 1, [.32, .11, 0], [.29, .17, .24]).rotation.z = .2;
    for (const x of [-.14, 0, .14]) {
      shape(plant, 0, [x, .21, 0], [.06, .23, .065]).rotation.z = -x * 3;
    }
    if (i % 2 === 0) {
      const flower = new THREE.Group();
      plant.add(flower);
      shape(flower, 0, [0, .28, 0], [.04, .31, .04]);
      for (let j = 0; j < 5; j += 1) {
        const petal = j * Math.PI * 2 / 5;
        shape(flower, 2 + i % 3, [.11 * Math.cos(petal), .57 + .11 * Math.sin(petal), 0], [.08, .08, .05]);
      }
      shape(flower, 3, [0, .57, .045], [.065, .065, .045]);
      moving.push(flower);
    }
  }
  const birds = Array.from({ length: 3 }, (_, i) => {
    const bird = new THREE.Group();
    shape(bird, 4, [0, 0, 0], [.14, .11, .26]);
    const wings = [-1, 1].map(side => {
      const wing = new THREE.Group();
      bird.add(wing);
      shape(wing, 5, [side * .19, 0, 0], [.23, .045, .12]);
      return wing;
    });
    bird.position.set(-5 + i * 1.3, 5 + i * .35, -9 - i);
    scene.add(bird);
    return { bird, wings };
  });
  // The woodland margin is one instanced draw, including coloured petal and bark details.
  const clusters=low ? 42 : 72;
  const meadow = new THREE.InstancedMesh(thumbPressed(new THREE.SphereGeometry(1,8,6)),
    new THREE.MeshStandardMaterial({roughness:1}), clusters*18);
  const transform = new THREE.Object3D();
  let count = 0;
  function sprig(x,y,z,w,h,d,color,angle=0,tilt=0) {
    transform.position.set(x,y,z);
    transform.scale.set(w,h,d);
    transform.rotation.set(0,angle,tilt);
    transform.updateMatrix();
    meadow.setMatrixAt(count,transform.matrix);
    meadow.setColorAt(count++,new THREE.Color(color));
  }
  const tones={
    spring:[0x739366,0x93af75,0xf0b0bb],
    summer:[0x62845b,0x879e5c,0xf4cb65],
    autumn:[0x9a784e,0xb38a51,0xd18a52],
    winter:[0x839c92,0xa7bab2,0xecede1]
  }[season];
  for(let i=0;i<clusters;i++){
    const angle=i*2.39996+.13*Math.cos(i);
    const radius=7.6+(i%7)*1.12;
    const x=radius*Math.cos(angle), z=radius*Math.sin(angle);
    if(Math.abs(x)<11 && Math.abs(z)<5.4)continue;
    const y=-.03-.00035*radius*radius;
    const winter=season==="winter";
    // Kneaded shrubs in three overlapping tones, with stone and twig at their foot.
    for(let j=0;j<3;j++){
      const dx=x+(j-1)*.32,dz=z+.16*Math.cos(j+i);
      const h=.29+.13*Math.sin(i+j);
      sprig(dx,y+h*.68,dz,.42,h,.38,tones[j%2],angle+j,.15*Math.sin(j+i));
      if(winter)sprig(dx,y+h*1.50,dz,.38,h*.46,.34,tones[2],angle);
    }
    sprig(x+.66,y+.09,z+.19,.28,.16,.21,winter?0xc2ccd0:0xa59c88,angle,.21);
    sprig(x-.58,y+.08,z-.17,.04,.05,.39,0x907457,angle);
    if(season==="autumn"){
      sprig(x+.55,y+.18,z-.34,.075,.19,.076,0xe6ca96);
      sprig(x+.55,y+.36,z-.34,.23,.105,.21,0xb96f50,angle,.12);
      for(let j=0;j<3;j++)sprig(x-.4+j*.38,y+.055,z+.53,.18,.04,.09,
        [0xc58649,0xae6845,0xd8a452][j],angle+j);
    }else if(!winter){
      const h=season==="spring"?.54:.69;
      sprig(x,y+h/2,z,.046,h/2,.045,tones[0]);
      for(let j=0;j<5;j++){
        const a=j*2*Math.PI/5;
        sprig(x+.145*Math.cos(a),y+h+.025*Math.cos(j+i),z+.145*Math.sin(a),
          .145,.085,.12,tones[2],a);
      }
      sprig(x,y+h+.07,z,.085,.07,.085,0xe8ba69);
      for(let j=0;j<3;j++)sprig(x+.45+j*.09,y+.16,z-.35,.05,.23,.06,tones[j%2],angle,(j-1)*.36);
    }
  }
  meadow.count=count;
  scene.add(meadow);
  return (elapsed) => {
    moving.forEach((flower, i) => { flower.rotation.z = Math.sin(elapsed * 1.4 + i) * .12; });
    birds.forEach(({ bird, wings }, i) => {
      const angle = elapsed * .27 + i * .22;
      bird.position.set(6 * Math.sin(angle), 5 + i * .28 + .2 * Math.sin(angle * 2), -8 - 3 * Math.cos(angle));
      bird.rotation.y = Math.atan2(6 * Math.cos(angle), 3 * Math.sin(angle));
      wings.forEach((wing, j) => { wing.rotation.z = Math.sin(elapsed * 8 + i) * .45 * (j ? 1 : -1); });
    });
  };
}
