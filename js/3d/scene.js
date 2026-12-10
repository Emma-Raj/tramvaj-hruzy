import { applySeason } from "./seasons.js";
import { visualSettings, resolveTheme } from "../themes.js";
import { effect } from "../result-sound.js";
import { lightClayPortrait } from "./hand-clay.js";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { createCharacter } from "./characters.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { addNature } from "./nature.js";

function standard(color, options = {}) { return new THREE.MeshStandardMaterial({ color, roughness: .8, ...options }); }

function addMeadow(scene) {
  const meadow = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), standard(0x86ab60));
  meadow.scale.set(21, .5, 18);
  meadow.position.y = -.51;
  meadow.receiveShadow = true;
  scene.add(meadow);
  const foliage = new THREE.SphereGeometry(1, 14, 10);
  const greens = [0x53784b, 0x729052, 0x3f725b].map(color => standard(color));
  const trunkMaterial = standard(0x856448);
  for (let i = 0; i < 32; i += 1) {
    const angle = (i / 32) * Math.PI * 2 + (i % 3) * .11;
    const radius = 12.5 + (i % 5) * .72;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(.18, 1.15, 4, 8), trunkMaterial);
    trunk.position.y = .7;
    tree.add(trunk);
    for (let j = 0; j < 3; j += 1) {
      const crown = new THREE.Mesh(foliage, greens[(i + j) % greens.length]);
      crown.position.set((j - 1) * .48, j === 1 ? 2.45 : 1.93, j * .12);
      crown.scale.set(.74, 1 + (i % 4) * .14, .77);
      tree.add(crown);
    }
    tree.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    tree.rotation.y = angle;
    tree.traverse((item) => { if (item.isMesh) { item.castShadow = true; item.receiveShadow = true; } });
    scene.add(tree);
  }
}

function addTracks(scene) {
  const railMaterial = standard(0x656663);
  const woodMaterial = standard(0xa17b59);
  const sleeperGeometry = new RoundedBoxGeometry(.33, .16, 1.8, 2, .07);
  const routes = [
    [[-11, 0], [-4, 0]],
    [[-4, 0], [-2, -.5], [1, -3.2], [4, -4], [10, -4]],
    [[-4, 0], [-2, .5], [1, 3.2], [4, 4], [10, 4]]
  ];
  for (const route of routes) {
    const path = new THREE.CatmullRomCurve3(route.map(([x, z]) => new THREE.Vector3(x, .11, z)));
    for (const side of [-.62, .62]) {
      const points = Array.from({ length: 41 }, (_, i) => {
        const point = path.getPointAt(i / 40);
        const tangent = path.getTangentAt(i / 40);
        return point.add(new THREE.Vector3(-tangent.z * side, .12, tangent.x * side));
      });
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 64, .085, 8), railMaterial));
    }
    const count = Math.ceil(path.getLength() / .67);
    for (let i = 0; i < count; i += 1) {
      const t = (i + .5) / count;
      const tangent = path.getTangentAt(t);
      const sleeper = new THREE.Mesh(sleeperGeometry, woodMaterial);
      sleeper.position.copy(path.getPointAt(t));
      sleeper.rotation.y = -Math.atan2(tangent.z, tangent.x);
      sleeper.receiveShadow = true;
      scene.add(sleeper);
    }
  }
}

function addTram(scene) {
  const tram = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(3.35, 1.55, 1.56, 4, .25), standard(0xc15d4d));
  body.position.y = 1.15;
  body.castShadow = true;
  tram.add(body);
  const roof = new THREE.Mesh(new RoundedBoxGeometry(3.5, .35, 1.65, 4, .16), standard(0xf0dbaf));
  roof.position.y = 1.98;
  tram.add(roof);
  const windowMaterial = standard(0x71928c);
  const windowGeometry = new RoundedBoxGeometry(.47, .57, .09, 3, .04);
  for (const side of [-1, 1]) {
  for (const x of [-1.05, -.35, .35, 1.05]) {
    const window = new THREE.Mesh(windowGeometry, windowMaterial);
    window.position.set(x, 1.4, side * .77);
    tram.add(window);
  }
  for (const x of [-1.05, 1.05]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .24, 18), standard(0x26334a));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, .37, side * .63);
    tram.add(wheel);
  }
  }
  for (const end of [-1, 1]) {
    const windshield = new THREE.Mesh(new RoundedBoxGeometry(.08, .58, 1.05, 3, .035), windowMaterial);
    windshield.position.set(end * 1.65, 1.45, 0);
    tram.add(windshield);
    for (const z of [-.45, .45]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 8), standard(0xffdfa0));
      lamp.position.set(end * 1.66, .84, z);
      tram.add(lamp);
    }
  }
  const brass = standard(0xb78949);
  const enamel = standard(0xf1d3a1);
  for (const side of [-1,1]) {
    const trim = new THREE.Mesh(new RoundedBoxGeometry(3.13,.09,.08,2,.03), enamel);
    trim.position.set(0,.99,side*.781);
    tram.add(trim);
    for (const x of [-.03,.54]) {
      const handle = new THREE.Mesh(new THREE.CapsuleGeometry(.034,.32,4,8), brass);
      handle.position.set(x,1.08,side*.82);
      tram.add(handle);
    }
  }
  const wire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.69,2.13,0), new THREE.Vector3(.13,2.73,0),
    new THREE.Vector3(.74,2.18,0)
  ]);
  tram.add(new THREE.Mesh(new THREE.TubeGeometry(wire,16,.049,8,false), brass));
  const bell = new THREE.Mesh(new THREE.SphereGeometry(.19,16,10),brass);
  bell.scale.y=.7;
  bell.position.set(1.05,2.19,0);
  tram.add(bell);
  tram.position.set(-7.3, .09, 0);
  scene.add(tram);
  return tram;
}

export function createWorld(container, cards, onSelect, interaction, theme) {
  const settings=visualSettings();
  const low=settings.quality==="low";
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ed8f8);
  scene.fog = new THREE.Fog(0x8ed8f8, 26, 44);
  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, .1, 80);
  const defaultCamera = new THREE.Vector3(5, 14, 20);
  camera.position.copy(defaultCamera);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, low?1:1.5));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = !low;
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
  controls.enablePan = false;
  controls.dampingFactor = .06;
  controls.minDistance = 9;
  controls.maxDistance = 28;
  controls.minPolarAngle = .45;
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.target.set(0, 1.1, 0);
  controls.saveState();
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x687953, 1.8));
  const sun = new THREE.DirectionalLight(0xffedcd, 2.1);
  sun.position.set(-8, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .035;
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
  scene.add(sun);
  addMeadow(scene);
  addTracks(scene);
  const tram = addTram(scene);
  const season=resolveTheme(theme??settings.season);
  const baseNature = addNature(scene,season);
  const seasonalNature=applySeason(scene,season,low);
  const animateNature=time=>{baseNature(time);seasonalNature(time);};
  for (const [team, z, color] of [["A", -6.3, 0x6199a9], ["B", 6.3, 0xc47a67]]) {
    const station = new THREE.Mesh(new RoundedBoxGeometry(10, .26, 2.8, 3, .12), standard(color));
    station.position.set(4.5, .02, z);
    station.receiveShadow = true;
    scene.add(station);
    const sign = document.createElement("span");
    sign.className = "character-label";
    sign.textContent = "Tým " + team;
    const label = new CSS2DObject(sign);
    label.position.set(9.9, .9, z);
    scene.add(label);
  }
  const figureLabels = [];
  const characters = cards.map((card) => {
    const character = createCharacter(card);
    const labelElement = document.createElement("div");
    labelElement.className = "character-label";
    labelElement.textContent = card.title + (card.modifiers?.length ? " ✦" : "");
    const label = new CSS2DObject(labelElement);
    label.position.set(0, 3.05, 0);
    character.add(label);
    figureLabels.push(label);
    scene.add(character);
    return character;
  });
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const canvas = renderer.domElement;
  let gesture;
  function aim(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  }
  const tooltip = document.createElement("div");
  tooltip.className = "figure-tooltip";
  tooltip.hidden = true;
  if (interaction) {
    container.append(tooltip);
    canvas.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || event.buttons) {
        tooltip.hidden = true;
        return;
      }
      aim(event);
      const hit = raycaster.intersectObjects(characters, true).find(item => item.object.userData.characterRoot);
      const card = hit?.object.userData.characterRoot.userData.card;
      for(const figure of characters) {
        const over=figure===hit?.object.userData.characterRoot;
        if(over&&!figure.userData.hover)figure.userData.reaction=performance.now();
        figure.userData.hover=over;
      }
      tooltip.hidden = !card;
      if (card) tooltip.textContent = card.description;
    });
    canvas.addEventListener("pointerleave", () => { tooltip.hidden = true;characters.forEach(f=>f.userData.hover=false); });
  }
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    gesture = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointercancel", () => { gesture = null; });
  canvas.addEventListener("pointerup", event => {
    const start = gesture;
    gesture = null;
    if (!event.isPrimary || !start || Math.hypot(event.clientX-start.x,event.clientY-start.y)>7) return;
    aim(event);
    const hit = raycaster.intersectObjects(characters,true).find(item => item.object.userData.characterRoot);
    if (hit) {const figure=hit.object.userData.characterRoot;figure.userData.reaction=performance.now();effect(figure.userData.card.model==="dog"?"dog":figure.userData.card.model==="robot"?"robot":figure.userData.card.model==="alien"?"alien":"select");onSelect(figure.userData.card);}
  });
  // Keep names readable even when rotation projects two tracks onto each other.
  const projected = new THREE.Vector3();
  function arrangeLabels() {
    const placed = [];
    const width = container.clientWidth, height = container.clientHeight;
    for (const label of figureLabels) {
      label.getWorldPosition(projected).project(camera);
      const element = label.element;
      const w = element.offsetWidth, h = element.offsetHeight;
      const anchor = (projected.x + 1) * width / 2;
      const x = Math.max(0, Math.min(width-w, anchor-w/2));
      const top = (1-projected.y)*height/2-h/2;
      let y = top;
      for (const rect of [...placed].sort((a,b) => b.y-a.y)) {
        if (x < rect.x+rect.w+3 && x+w+3 > rect.x && y < rect.y+rect.h+3 && y+h+3 > rect.y) y=rect.y-h-3;
      }
      element.style.translate = `${Math.round(x+w/2-anchor)}px ${Math.round(y-top)}px`;
      placed.push({x,y,w,h});
    }
  }
  let layoutDue = true;
  controls.addEventListener("change", () => { layoutDue = true; });
  function resize() {
    layoutDue = true;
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
    scene, camera, tram, renderer, labelRenderer, controls, characters, animateNature,
    preview(appearance, canvas) {
      const portrait = new THREE.Scene();
      portrait.background = new THREE.Color(0xe4ddca);
      if (["robot","alien"].includes(appearance.model)) {
        lightClayPortrait(portrait);
      } else {
        const softbox = new THREE.DirectionalLight(0xffefd7, 2);
        softbox.position.set(-3,6,5);
        portrait.add(softbox, new THREE.HemisphereLight(0xfff3df, 0x687953, 2.8));
      }
      const model = createCharacter({ ...appearance, position: [0, 0, 0] });
      model.scale.setScalar(1);
      portrait.add(model);
      const lens = new THREE.PerspectiveCamera(36, canvas.width / canvas.height, .1, 20);
      const dog = ["dog", "cat","baby"].includes(appearance.model);
      lens.position.set(dog ? 1.95 : 1.15, dog ? 1.5 : 1.75, dog ? 3.2 : 5.12);
      lens.lookAt(0, dog ? .95 : 1.46, 0);
      const size = renderer.getSize(new THREE.Vector2());
      renderer.setSize(canvas.width, canvas.height, false);
      renderer.render(portrait, lens);
      canvas.getContext("2d").drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height);
      renderer.setSize(size.x, size.y, false);
      model.traverse(item => item.geometry?.dispose());
    },
    resetCamera() { controls.reset(); },
    render(still = false) {
      controls.update();
      if (still && !layoutDue) return;
      renderer.render(scene, camera);
      labelRenderer.render(scene, camera);
      if (layoutDue) { arrangeLabels(); layoutDue = false; }
    },
    dispose() {
      observer.disconnect();
      controls.dispose();
      const geometries = new Set();
      const materials = new Set();
      scene.traverse(item => {
        if (item.geometry) geometries.add(item.geometry);
        if (item.material) materials.add(item.material);
      });
      for (const geometry of geometries) geometry.dispose();
      const textures = new Set();
      for (const material of materials) {
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
        material.dispose();
      }
      for (const texture of textures) texture.dispose();
      sun.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
