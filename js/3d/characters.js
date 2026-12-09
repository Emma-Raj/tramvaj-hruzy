import * as THREE from "three";

const skin = new THREE.MeshStandardMaterial({ color: 0xffc9a8, roughness: .8 });
const dark = new THREE.MeshStandardMaterial({ color: 0x26334a, roughness: .75 });

function mesh(geometry, material, position, scale = [1, 1, 1]) {
  const item = new THREE.Mesh(geometry, material);
  item.position.set(...position);
  item.scale.set(...scale);
  item.castShadow = true;
  item.receiveShadow = true;
  return item;
}

function addFace(group, headY, robot = false) {
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: robot ? 0x153b55 : 0x17233c, emissive: robot ? 0x38d8ff : 0x000000, emissiveIntensity: robot ? 1 : 0 });
  for (const x of [-.19, .19]) group.add(mesh(new THREE.SphereGeometry(.055, 12, 8), eyeMaterial, [x, headY + .07, .46]));
  const smile = mesh(new THREE.TorusGeometry(.13, .025, 8, 18, Math.PI), dark, [0, headY - .1, .47]);
  smile.rotation.z = Math.PI;
  group.add(smile);
}

function createHuman(card) {
  const group = new THREE.Group();
  const main = new THREE.MeshStandardMaterial({ color: card.color, roughness: .7 });
  const accent = new THREE.MeshStandardMaterial({ color: card.accent, roughness: .65 });
  group.add(mesh(new THREE.CapsuleGeometry(.52, 1.05, 8, 18), main, [0, 1.3, 0]));
  group.add(mesh(new THREE.SphereGeometry(.48, 24, 16), skin, [0, 2.45, 0]));
  group.add(mesh(new THREE.SphereGeometry(.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), dark, [0, 2.55, -.02]));
  for (const x of [-.32, .32]) {
    group.add(mesh(new THREE.CapsuleGeometry(.13, .7, 6, 12), main, [x * 1.65, 1.38, 0]));
    group.add(mesh(new THREE.CapsuleGeometry(.16, .6, 6, 12), dark, [x, .38, 0]));
  }
  if (card.model === "scientist") {
    group.add(mesh(new THREE.BoxGeometry(.78, .62, .08), accent, [0, 1.42, .5]));
    group.add(mesh(new THREE.CylinderGeometry(.13, .13, .54, 14), new THREE.MeshStandardMaterial({ color: 0x70e2ff }), [.38, 1.52, .48]));
  }
  if (card.model === "firefighter") {
    group.add(mesh(new THREE.CylinderGeometry(.51, .58, .25, 20), accent, [0, 2.87, 0]));
    group.add(mesh(new THREE.BoxGeometry(.7, .14, .12), accent, [0, 2.75, .42]));
  }
  addFace(group, 2.45);
  return group;
}

function createRobot(card) {
  const group = new THREE.Group();
  const main = new THREE.MeshStandardMaterial({ color: card.color, metalness: .15, roughness: .45 });
  const accent = new THREE.MeshStandardMaterial({ color: card.accent, roughness: .55 });
  group.add(mesh(new THREE.CapsuleGeometry(.58, .75, 8, 18), main, [0, 1.25, 0]));
  group.add(mesh(new THREE.BoxGeometry(1.05, .86, .86), main, [0, 2.35, 0]));
  group.add(mesh(new THREE.SphereGeometry(.13, 14, 10), accent, [0, 2.98, 0]));
  group.add(mesh(new THREE.CylinderGeometry(.035, .035, .38, 8), dark, [0, 2.83, 0]));
  for (const x of [-.42, .42]) {
    group.add(mesh(new THREE.CapsuleGeometry(.12, .65, 6, 12), main, [x * 1.55, 1.35, 0]));
    group.add(mesh(new THREE.CylinderGeometry(.2, .16, .65, 14), dark, [x, .42, 0]));
  }
  group.add(mesh(new THREE.CircleGeometry(.18, 18), accent, [0, 1.42, .59]));
  addFace(group, 2.35, true);
  return group;
}

export function createCharacter(card) {
  const root = new THREE.Group();
  const model = card.model === "robot" ? createRobot(card) : createHuman(card);
  root.add(model);
  root.position.set(...card.position);
  root.userData.card = card;
  root.userData.model = model;
  root.userData.baseY = card.position[1];
  root.scale.setScalar(.001);
  root.traverse((child) => { child.userData.characterRoot = root; });
  return root;
}
