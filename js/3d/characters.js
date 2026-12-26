import { personality } from "./personalities.js";
import { workshopModel, finishSmallFigure, attachCompanionProp } from "./workshop.js";
import * as THREE from "three";
import { createRetroRobot } from "./retro-robot.js";
import { sculptModel } from "./sculpts.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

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

function addFace(group, headY) {
  const faceDepth = .398;
  for (const x of [-.135, .135]) group.add(mesh(new THREE.SphereGeometry(.039, 12, 8), dark, [x, headY + .06, faceDepth]));
  const smile = mesh(new THREE.TorusGeometry(.085, .014, 8, 14, Math.PI), dark, [0, headY - .06, faceDepth + .016]);
  smile.rotation.z = Math.PI;
  group.add(smile);
}

function createHuman(card) {
  const group = new THREE.Group();
  const main = new THREE.MeshStandardMaterial({ color: card.color, roughness: .7 });
  const accent = new THREE.MeshStandardMaterial({ color: card.accent, roughness: .65 });
  group.add(mesh(new THREE.CapsuleGeometry(.52, 1.05, 8, 18), main, [0, 1.3, 0]));
  const hair = new THREE.MeshStandardMaterial({ color: 0x594036, roughness: .96 });
  const head = new THREE.SphereGeometry(.42, 24, 16);
  group.add(mesh(head, skin, [0, 2.35, 0]));
  group.add(mesh(new THREE.SphereGeometry(.43, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), hair, [0, 2.49, -.035]));
  if (card.model === "scientist") {
    group.add(mesh(head, hair, [-.23, 2.47, -.25], [.75, .88, .75]));
    group.add(mesh(head, hair, [.13, 2.63, .22], [.61, .26, .37]));
  }
  for (const x of [-.32, .32]) {
    const sleeve = mesh(new THREE.CapsuleGeometry(.145, .63, 6, 12), main, [x * 1.56, 1.43, 0]);
    sleeve.rotation.z = Math.sign(x) * .17;
    group.add(sleeve, mesh(head, skin, [x * 1.79, 1.05, .02], [.28, .32, .28]));
    group.add(mesh(new THREE.CapsuleGeometry(.16, .6, 6, 12), dark, [x, .38, 0]));
  }
  if (card.model === "scientist") {
    group.add(mesh(new RoundedBoxGeometry(.74, .65, .12, 3, .055), accent, [0, 1.42, .48]));
    group.add(mesh(new THREE.CylinderGeometry(.13, .13, .54, 14), new THREE.MeshStandardMaterial({ color: 0x70e2ff }), [.38, 1.52, .48]));
  }
  if (card.model === "firefighter") {
    group.add(mesh(head, accent, [0, 2.62, 0], [1.12, .62, 1.1]));
    group.add(mesh(head, accent, [0, 2.58, .17], [1.25, .16, 1.03]));
  }
  addFace(group, 2.35);
  return group;
}

const smallTemplates=new Map();
function smallFigure(key){
  if (!smallTemplates.has(key)){
    const model=finishSmallFigure(sculptModel(key),key);
    for(const [role,joints] of Object.entries(model.userData)){
      const list=Array.isArray(joints)?joints:[joints];
      list.forEach((joint,i)=>{joint.name=role+i;});
    }
    // Cloning userData containing live Three.js nodes would serialize geometry.
    const joints=model.userData;
    model.userData={};
    smallTemplates.set(key,{model,joints});
  }
  const {model,joints}=smallTemplates.get(key),copy=model.clone();
  for(const [role,nodes] of Object.entries(joints)){
    copy.userData[role]=Array.isArray(nodes)
      ? nodes.map(node=>copy.getObjectByName(node.name))
      : copy.getObjectByName(nodes.name);
  }
  return copy;
}

export function createCharacter(card) {
  const root = new THREE.Group();
  const model = personality(card.model) ?? workshopModel(card) ?? (["dog","cat","baby"].includes(card.model) ? smallFigure(card.model) : sculptModel(card.model)) ?? (card.model === "robot" ? createRetroRobot() : createHuman(card));
  attachCompanionProp(model,card);
  root.add(model);
  root.position.set(...card.position);
  root.userData.card = card;
  root.userData.model = model;
  root.userData.baseY = card.position[1];
  root.scale.setScalar(.001);
  root.traverse((child) => { child.userData.characterRoot = root; });
  return root;
}
