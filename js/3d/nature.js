import * as THREE from "three";

export function addNature(scene,season) {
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
  // Clustered clover, wildflowers and rounded stones in one instanced draw.
  const meadow = new THREE.InstancedMesh(blob, new THREE.MeshStandardMaterial({ roughness: .97 }), 360);
  const transform = new THREE.Object3D();
  let count = 0;
  function sprig(x,y,z,w,h,d,color,angle) {
    transform.position.set(x,y,z);
    transform.scale.set(w,h,d);
    transform.rotation.set(0,angle,.17*Math.sin(angle));
    transform.updateMatrix();
    meadow.setMatrixAt(count,transform.matrix);
    meadow.setColorAt(count++,new THREE.Color(color));
  }
  for (let i=0;i<(season==="winter"?0:60);i++) {
    const a=i*2.39996, r=8+(i%7)*.98;
    const x=r*Math.cos(a), z=r*Math.sin(a);
    if (Math.abs(x)<11 && Math.abs(z)<8) continue;
    const y=-.06-r*r*.00082;
    for(let j=0;j<3;j++) sprig(x+.13*Math.cos(j*2),y+.08,z+.13*Math.sin(j*2),.18,.065,.12,0x67955d,j*2);
    sprig(x,y+.13,z,.039,.24,.039,0x507a53,a);
    sprig(x,y+.38,z,.14,.10,.14,i%2 ? 0xf3bd72 : 0xdd9984,a);
    sprig(x+.35,y+.04,z-.15,.23,.13,.16,0xa8a496,a);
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
