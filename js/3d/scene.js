import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { createCharacter } from "./characters.js";

function standard(color, options = {}) { return new THREE.MeshStandardMaterial({ color, roughness: .8, ...options }); }

function addMeadow(scene) {
  const meadow = new THREE.Mesh(new THREE.CircleGeometry(18, 64), standard(0x75c95c));
  meadow.rotation.x = -Math.PI / 2;
  meadow.receiveShadow = true;
  scene.add(meadow);
  for (let i = 0; i < 44; i += 1) {
    const angle = (i / 44) * Math.PI * 2 + (i % 3) * .11;
    const radius = 12.5 + (i % 5) * .72;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, 1.4, 8), standard(0x815b3a));
    trunk.position.y = .7;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(.8 + (i % 3) * .12, 2.5, 10), standard(i % 2 ? 0x287a48 : 0x349857));
    crown.position.y = 2.05;
    tree.add(trunk, crown);
    tree.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    tree.rotation.y = angle;
    tree.traverse((item) => { if (item.isMesh) { item.castShadow = true; item.receiveShadow = true; } });
    scene.add(tree);
  }
}

function addTracks(scene) {
  const railMaterial = standard(0x66707b, { metalness: .55, roughness: .35 });
  const woodMaterial = standard(0x875b37);
  for (const z of [-2.7, 2.7]) {
    for (const x of [-.72, .72]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(18, .16, .16), railMaterial);
      rail.position.set(0, .13, z + x);
      rail.castShadow = true;
      scene.add(rail);
    }
    for (let x = -8.5; x <= 8.5; x += .72) {
      const sleeper = new THREE.Mesh(new THREE.BoxGeometry(.34, .12, 2.05), woodMaterial);
      sleeper.position.set(x, .05, z);
      sleeper.receiveShadow = true;
      scene.add(sleeper);
    }
  }
}

function addTram(scene) {
  const tram = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.55, 1.55), standard(0xffc83d));
  body.position.y = 1.15;
  body.castShadow = true;
  tram.add(body);
  const roof = new THREE.Mesh(new THREE.CapsuleGeometry(.77, 1.7, 5, 14), standard(0xfff0c2));
  roof.rotation.z = Math.PI / 2;
  roof.scale.z = 1.02;
  roof.position.y = 2.02;
  tram.add(roof);
  const windowMaterial = standard(0x8ee3f7, { metalness: .1, roughness: .25 });
  for (const x of [-1.05, -.35, .35, 1.05]) {
    const window = new THREE.Mesh(new THREE.BoxGeometry(.45, .55, .05), windowMaterial);
    window.position.set(x, 1.4, .8);
    tram.add(window);
  }
  for (const x of [-1.05, 1.05]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .24, 18), standard(0x26334a));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, .35, .6);
    tram.add(wheel);
  }
  tram.position.set(-5.8, 0, -2.7);
  scene.add(tram);
}

export function createWorld(container, cards, onSelect) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ed8f8);
  scene.fog = new THREE.Fog(0x8ed8f8, 20, 37);
  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, .1, 80);
  const defaultCamera = new THREE.Vector3(11, 10, 15);
  camera.position.copy(defaultCamera);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.append(renderer.domElement);
  const labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(container.clientWidth, container.clientHeight);
  labelRenderer.domElement.style.position = "absolute";
  labelRenderer.domElement.style.inset = "0";
  labelRenderer.domElement.style.pointerEvents = "none";
  container.append(labelRenderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .06;
  controls.minDistance = 9;
  controls.maxDistance = 28;
  controls.minPolarAngle = .45;
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.target.set(0, 1.1, 0);
  scene.add(new THREE.HemisphereLight(0xdff6ff, 0x54783b, 2.2));
  const sun = new THREE.DirectionalLight(0xfff3cf, 3.2);
  sun.position.set(-8, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
  scene.add(sun);
  addMeadow(scene);
  addTracks(scene);
  addTram(scene);
  const characters = cards.map((card) => {
    const character = createCharacter(card);
    const labelElement = document.createElement("div");
    labelElement.className = "character-label";
    labelElement.textContent = card.title;
    const label = new CSS2DObject(labelElement);
    label.position.set(0, 3.45, 0);
    character.add(label);
    scene.add(character);
    return character;
  });
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPosition = null;
  renderer.domElement.addEventListener("pointerdown", (event) => { downPosition = [event.clientX, event.clientY]; });
  renderer.domElement.addEventListener("pointerup", (event) => {
    if (!downPosition || Math.hypot(event.clientX - downPosition[0], event.clientY - downPosition[1]) > 7) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(characters, true).find((item) => item.object.userData.characterRoot);
    if (hit) onSelect(hit.object.userData.characterRoot.userData.card);
  });
  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    labelRenderer.setSize(width, height);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  return {
    scene, camera, renderer, labelRenderer, controls, characters,
    resetCamera() { camera.position.copy(defaultCamera); controls.target.set(0, 1.1, 0); controls.update(); },
    render() { controls.update(); renderer.render(scene, camera); labelRenderer.render(scene, camera); },
    dispose() { observer.disconnect(); controls.dispose(); renderer.dispose(); }
  };
}
