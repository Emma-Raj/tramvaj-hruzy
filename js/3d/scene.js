import { roleCamera } from "./perspectives.js";
import { SLOTS, TEAMS, seatHeight } from "../demo.js";
import { addPrague } from "./prague.js";
import { poseGuest } from "./guest-pose.js";
import { applySeason } from "./seasons.js";
import { visualSettings, resolveTheme } from "../themes.js";
import { effect, playTramBell } from "../result-sound.js";
import { handClay, thumbPressed, lightClayPortrait } from "./hand-clay.js";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { createCharacter } from "./characters.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { addNature } from "./nature.js";

function standard(color, options = {}) { return new THREE.MeshStandardMaterial({ color, roughness: .8, ...options }); }

function addMeadow(scene) {
  const meadow = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), standard(0x86ab60));
  meadow.scale.set(38, .5, 33);
  meadow.position.y = -.51;
  meadow.receiveShadow = true;
  scene.add(meadow);
  const trees=[];
  const trunkShape = new THREE.CapsuleGeometry(.18, 1.15, 4, 8);
  const foliage = thumbPressed(new THREE.SphereGeometry(1, 14, 10));
  const greens = [0x53784b, 0x729052, 0x3f725b].map(color => standard(color));
  const trunkMaterial = handClay(0x856448);
  for (let i = 0; i < 32; i += 1) {
    const angle = (i / 32) * Math.PI * 2 + (i % 3) * .11;
    const radius = 12.5 + (i % 5) * .72;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(trunkShape, trunkMaterial);
    trunk.position.y = .7;
    tree.add(trunk);
    for (let j = 0; j < 3; j += 1) {
      const crown = new THREE.Mesh(foliage, greens[(i + j) % greens.length]);
      crown.position.set((j - 1) * .48, j === 1 ? 2.45 : 1.93, j * .12);
      crown.scale.set(.74, 1 + (i % 4) * .14, .77);
      tree.add(crown);
    }
    tree.position.set(Math.cos(angle)*radius, -.14, Math.sin(angle)*radius);
    tree.scale.setScalar(.91+.14*(i%4));
    tree.rotation.z=.055*Math.sin(i*1.7);
    tree.rotation.y = angle;
    tree.traverse((item) => { if (item.isMesh) { item.castShadow = true; item.receiveShadow = true; } });
    scene.add(tree);
    trees.push(tree);
  }
  return trees;
}

function addTracks(scene) {
  const railMaterial = standard(0x656663);
  const woodMaterial = standard(0xa17b59);
  const sleeperGeometry = new RoundedBoxGeometry(.33, .16, 1.8, 2, .07);
  const routes = [
    [[-11, 0], [-4, 0]],
    ...TEAMS.map((team,index) => {
      const side=index ? 1 : -1;
      const seats=SLOTS.filter(slot=>slot.team===team).map(({position:[x,,z]})=>[x,z]);
      return [[-4,0],[-2,side*.5],...seats,[10,side*4]];
    })
  ];
  const oak=handClay(0xb58a60), grain=handClay(0x8e694a);
  const seatWood=thumbPressed(new RoundedBoxGeometry(.92,.20,1.96,2,.07));
  const streak=new RoundedBoxGeometry(.045,.012,.63,1,.005);
  const sleepers=[], seatTies=[], marks=[];
  const pose=new THREE.Object3D();
  for (const route of routes) {
    const path = new THREE.CatmullRomCurve3(route.map(([x, z]) => new THREE.Vector3(x, .11, z)));
    const seats=route.slice(2,-1);
    for(const [i,[x,z]] of seats.entries()){
      pose.position.set(x,seatHeight-.1,z);
      const tangent=path.getTangent((i+2)/(route.length-1));
      pose.rotation.y=-Math.atan2(tangent.z,tangent.x);
      pose.updateMatrix();
      const tie=pose.matrix.clone();
      seatTies.push(tie);
      for(const side of [-1,1]){
        pose.position.set(side*.31,.1,side*.28);
        pose.rotation.y=side*.09;
        pose.updateMatrix();
        marks.push(tie.clone().multiply(pose.matrix));
      }
    }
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
      const point=path.getPointAt(t);
      if(seats.some(([x,z])=>Math.hypot(x-point.x,z-point.z)<.62))continue;
      pose.position.copy(point);
      pose.rotation.y=-Math.atan2(tangent.z,tangent.x);
      pose.updateMatrix();
      sleepers.push(pose.matrix.clone());
    }
  }
  for(const [geometry,material,poses] of [[sleeperGeometry,woodMaterial,sleepers],[seatWood,oak,seatTies],[streak,grain,marks]]){
    const timber=new THREE.InstancedMesh(geometry,material,poses.length);
    if(poses===seatTies)timber.name="station-sleepers";
    poses.forEach((matrix,index)=>timber.setMatrixAt(index,matrix));
    timber.receiveShadow=true;
    scene.add(timber);
  }
}

function addTram(scene) {
  const tram = new THREE.Group();
  const box = (color,w,h,d,r,x,y,z) => {
    const mesh = new THREE.Mesh(thumbPressed(new RoundedBoxGeometry(w,h,d,3,r)),handClay(color));
    mesh.position.set(x,y,z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    tram.add(mesh);
    return mesh;
  };
  box(0xc15d4d,3.35,1.55,1.56,.23,0,1.15,0);
  box(0xf0dbaf,3.50,.34,1.65,.16,0,1.98,0);
  box(0xcfb58e,3.18,.08,1.53,.036,0,1.81,0);
  box(0x5d6863,2.77,.23,1.30,.09,0,.47,0);
  const brass = handClay(0xb78949);
  const wheelGeometry = new THREE.CylinderGeometry(.31,.31,.23,20);
  for (const side of [-1,1]) {
    const z=side*.79;
    for (const x of [-1.12,-.54,.48,1.07]) {
      box(0xe4c194,.50,.61,.09,.078,x,1.42,z);
      box(0x71928c,.41,.51,.067,.067,x,1.42,z+side*.046);
      box(0x9eb4a3,.25,.034,.029,.012,x-.034,1.58,z+side*.081);
    }
    box(0x93483e,.46,1.19,.065,.044,-.035,1.11,z);
    box(0xcc6c58,.38,1.10,.058,.040,-.035,1.11,z+side*.034);
    box(0x789790,.23,.47,.045,.043,-.035,1.40,z+side*.069);
    box(0xdcb277,.047,.18,.044,.020,.10,1.08,z+side*.075);
    box(0xf1d3a1,3.07,.064,.08,.029,0,.91,z);
    box(0xe8cda3,.45,.10,.19,.04,-.035,.52,z);
    for (const x of [-1.06,1.06]) {
      const wheel = new THREE.Mesh(wheelGeometry,handClay(0x39464d));
      wheel.rotation.x=Math.PI/2;
      wheel.position.set(x,.34,side*.67);
      tram.add(wheel);
      box(0x929e8e,.24,.24,.09,.044,x,.34,z);
      box(0xd3a971,.092,.092,.05,.024,x,.34,z+side*.065);
    }
  }
  const lamps = handClay(0xffdfa0).clone();
  lamps.emissive.setHex(0xffc465);
  lamps.emissiveIntensity = 0;
  for (const end of [-1,1]) {
    const x=end*1.65;
    box(0xedcf9e,.10,.64,1.13,.047,x,1.43,0);
    for (const z of [-.25,.25]) {
      box(0x71928c,.070,.48,.45,.034,x+end*.059,1.44,z);
      box(0xb78949,.13,.28,.28,.060,x,.81,z*1.72);
      box(0xffdfa0,.084,.19,.19,.040,x+end*.072,.81,z*1.72).material = lamps;
    }
    box(0xe5c69c,.16,.12,1.25,.050,x,.58,0);
    box(0xf1ddb5,.073,.105,.29,.034,x+end*.04,1.76,0);
  }
  box(0x988367,1.56,.09,.51,.040,0,2.17,0);
  for (const x of [-.59,.61]) box(0xb9a082,.23,.11,.44,.038,x,2.22,0);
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
  return { tram, lamps };
}

export function createWorld(container, cards, onSelect, interaction, theme) {
  const settings=visualSettings();
  const low=settings.quality==="low";
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ed8f8);
  scene.fog = new THREE.Fog(0x8ed8f8, 26, 44);
  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, .1, 80);
  const cityView=(theme ?? settings.season)==="prague";
  const defaultCamera = cityView ? new THREE.Vector3(4,10,24) : new THREE.Vector3(5,14,20);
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
  labelRenderer.domElement.style.zIndex = "1";
  container.append(labelRenderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.dampingFactor = .06;
  controls.minDistance = 9;
  controls.maxDistance = 28;
  controls.minPolarAngle = .45;
  controls.maxPolarAngle = interaction ? THREE.MathUtils.degToRad(74) : Math.PI / 2.08;
  controls.target.set(0,cityView ? 2.45 : 1.1,0);
  controls.saveState();
  // Keep the entire manual orbit and role flights inside the scenery perimeter.
  function keepCameraClear() {
    const eye=camera.position, aim=controls.target;
    let fraction=1;
    for (const [axis,min,max] of [["x",-18,20],["z",-15.8,15.8]]) {
      const value=eye[axis];
      if (value<min || value>max) {
        fraction=Math.min(fraction,((value<min ? min : max)-aim[axis])/(value-aim[axis]));
      }
    }
    if (fraction<1) eye.lerp(aim,1-fraction);
  }
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x687953, 1.8));
  const sun = new THREE.DirectionalLight(0xffedcd, 2.1);
  sun.position.set(-8, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .035;
  sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
  scene.add(sun);
  const meadow = new THREE.Group();
  meadow.name="meadow";
  const trees=addMeadow(meadow);
  // Only mask individual crowns in the corridor between the lens and the pieces.
  const sightlines=SLOTS.map(({position:[x,,z]})=>new THREE.Line3(camera.position,new THREE.Vector3(x,1.55,z)));
  sightlines.push(new THREE.Line3(camera.position,new THREE.Vector3(-7.3,1.3,0)));
  const centre=new THREE.Vector3(), nearest=new THREE.Vector3();
  function clearSightlines(){
    for(const tree of trees){
      centre.copy(tree.position);
      centre.y+=1.95*tree.scale.y;
      const clearance=2.1*tree.scale.y+.65;
      tree.visible=!sightlines.some(line=>
        line.closestPointToPoint(centre,true,nearest).distanceToSquared(centre)<clearance*clearance);
    }
  }
  scene.add(meadow);
  addTracks(scene);
  const { tram, lamps } = addTram(scene);
  let rangAt = -Infinity, stopBell;
  const landscapes = [];
  scene.traverse(object => {
    if (object.isMesh) landscapes.push([object, object.material]);
  });
  const decorations = new THREE.Group();
  scene.add(decorations);
  let animateNature;
  function setSeason(value) {
    for (const [object, original] of landscapes) {
      if (original.color.getHex() === 0x86ab60 && object.material !== original) object.material.dispose();
      object.material = original;
    }
    const geometries = new Set();
    const materials = new Set();
    decorations.traverse(item => {
      if(item.isInstancedMesh) item.dispose();
      if (item.geometry) geometries.add(item.geometry);
      if (item.material && !item.material.bumpMap) materials.add(item.material);
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) { material.map?.dispose(); material.dispose(); }
    decorations.clear();
    const season = resolveTheme(value);
    meadow.visible=season!=="prague";
    scene.fog.far=season==="prague" ? 61 : 44;
    if(season==="prague") {
      scene.background.setHex(0xc9dfe0);
      scene.fog.color.setHex(0xe4d8c6);
      sun.color.setHex(0xffe5bd);
      animateNature=addPrague(decorations,low);
      animateNature(0);
      return;
    }
    const baseNature = addNature(decorations, season, low);
    const seasonalNature = applySeason(scene, season, low, decorations);
    animateNature = time => { baseNature(time); seasonalNature(time); };
    animateNature(0);
  }
  setSeason(theme ?? settings.season);
  const figureLabels = [];
  const pole = new RoundedBoxGeometry(.14,1.05,.14,2,.035);
  for (const [index,team] of TEAMS.entries()) {
    const paint = handClay(index ? 0xc47a67 : 0x6199a9);
    const slots = SLOTS.filter(slot => slot.team === team);
    const [lastX,,lastZ] = slots.at(-1).position;
    const post = new THREE.Mesh(pole,paint);
    post.position.set(lastX+1.35,.47,lastZ);
    scene.add(post);
    const sign = document.createElement("span");
    sign.className = "character-label";
    sign.textContent = "Tým " + (index ? "B" : "A");
    sign.style.borderColor = index ? "#ad6556" : "#508396";
    const label = new CSS2DObject(sign);
    label.position.set(0,.64,0);
    post.add(label);
    figureLabels.push(label);
  }
  function labelText(card) {
    const count=card.modifiers?.length ?? 0;
    return count ? card.title+" · "+count+" "+(count===1 ? "modifikátor" : count<5 ? "modifikátory" : "modifikátorů") : card.title;
  }
  function addCharacter(card) {
    const character = createCharacter(card);
    const labelElement = document.createElement("div");
    labelElement.className = "character-label";
    labelElement.textContent = labelText(card);
    const label = new CSS2DObject(labelElement);
    // Measure once at full scale, before the entrance animation starts.
    character.scale.setScalar(1);
    const top=new THREE.Box3().setFromObject(character).max.y-character.position.y;
    character.userData.headHeight=top;
    label.position.set(0,top+.5,0);
    character.scale.setScalar(.001);
    character.add(label);
    character.userData.label=label;
    figureLabels.push(label);
    scene.add(character);
    return character;
  }
  const characters = cards.map(addCharacter);
  let visitor, visitorStand, entering;
  let targetRing;
  const targets = interaction ? [...characters, tram] : characters;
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
  let hovered;
  function previewHover(card) {
    if (card!==hovered) { hovered=card; onSelect(card,false); }
  }
  if (interaction) {
    container.append(tooltip);
    canvas.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || event.buttons) {
        tooltip.hidden = true;
        previewHover(undefined);
        return;
      }
      aim(event);
      const hit = raycaster.intersectObjects(targets, true)[0];
      const card = hit?.object.userData.characterRoot?.userData.card;
      for(const figure of characters) {
        const over=figure===hit?.object.userData.characterRoot;
        if(over&&!figure.userData.hover)figure.userData.reaction=performance.now();
        figure.userData.hover=over;
      }
      previewHover(card);
      tooltip.hidden = !hit || Boolean(card);
      tooltip.textContent = "Zazvonit na tramvaj";
    });
    canvas.addEventListener("pointerleave", () => { previewHover(undefined);tooltip.hidden = true;characters.forEach(f=>f.userData.hover=false); });
  }
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) { gesture = null; return; }
    gesture = { x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointermove", event => {
    if (gesture && Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>7) gesture=null;
  });
  canvas.addEventListener("pointercancel", () => { gesture = null; });
  canvas.addEventListener("pointerup", event => {
    const start = gesture;
    gesture = null;
    if (!event.isPrimary || !start || Math.hypot(event.clientX-start.x,event.clientY-start.y)>7) return;
    aim(event);
    const hit = raycaster.intersectObjects(targets,true)[0];
    if (hit && !hit.object.userData.characterRoot) {
      const now = performance.now();
      if (now-rangAt >= 1000) {
        rangAt = now;
        stopBell = playTramBell();
      }
      return;
    }
    if (hit) {const figure=hit.object.userData.characterRoot;figure.userData.reaction=performance.now();effect(figure.userData.card.model==="dog"?"dog":figure.userData.card.model==="robot"?"robot":"select");onSelect(figure.userData.card);}
  });
  // Keep names readable even when rotation projects two tracks onto each other.
  const projected = new THREE.Vector3();
  function arrangeLabels() {
    const placed = [];
    const tools = container.querySelector(".board-tools");
    if (tools) placed.push({x:tools.offsetLeft,y:tools.offsetTop,w:tools.offsetWidth,h:tools.offsetHeight});
    const width = container.clientWidth, height = container.clientHeight;
    // Reserve the projected face of every figure before laying out any name.
    // The short animals and the tall human models have different head heights.
    for (const figure of characters) {
      projected.copy(figure.position);
      projected.y+=figure.userData.headHeight*.83;
      const distance=projected.distanceTo(camera.position);
      const pixelsPerUnit=height/(2*distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
      projected.project(camera);
      const radius=.55*pixelsPerUnit;
      placed.push({x:(projected.x+1)*width/2-radius,y:(1-projected.y)*height/2-radius,
        w:2*radius,h:2*radius});
    }
    for (const label of figureLabels) {
      label.getWorldPosition(projected).project(camera);
      const element = label.element;
      const w = element.offsetWidth, h = element.offsetHeight;
      const anchor = (projected.x + 1) * width / 2;
      const left = anchor-w/2, top = (1-projected.y)*height/2-h/2;
      const clampX=x=>Math.max(0, Math.min(width-w,x));
      const preferred=Math.max(0,Math.min(height-h,top));
      let best=Infinity, x=clampX(left), y=preferred;
      // Try both sides of nearby obstacles as well as above and below them.
      const columns=[left,...placed.flatMap(rect=>[rect.x-w-4,rect.x+rect.w+4])];
      for(const column of columns){
        const cx=clampX(column);
        if ((cx-left)**2>=best) continue;
        const neighbors=placed.filter(rect=>cx<rect.x+rect.w+3 && cx+w+3>rect.x);
        for(const cy of [preferred,...neighbors.flatMap(rect=>[rect.y-h-4,rect.y+rect.h+4])]){
          const cost=(cx-left)**2+(cy-top)**2;
          if(cost>=best || cy<0 || cy+h>height)continue;
          if(neighbors.every(rect=>cy+h+3<=rect.y || cy>=rect.y+rect.h+3)){
            best=cost; x=cx; y=cy;
          }
        }
      }
      const dx=left-x, dy=top-y, distance=Math.hypot(dx,dy);
      element.style.translate = `${Math.round(-dx)}px ${Math.round(-dy)}px`;
      // Connect a displaced name to its original anchor just over the model.
      const edge=Math.min(w/(2*Math.abs(dx)),h/(2*Math.abs(dy)),1);
      element.style.setProperty("--guide-length",Math.max(0,distance*(1-edge))+"px");
      element.style.setProperty("--guide-x",dx*edge+"px");
      element.style.setProperty("--guide-y",dy*edge+"px");
      element.style.setProperty("--guide-angle",Math.atan2(dy,dx)+"rad");
      placed.push({x,y,w,h});
    }
  }
  let layoutDue = true;
  controls.addEventListener("change", () => { layoutDue = true; });
  function resize() {
    layoutDue = true;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    if (interaction) {
      // Keep the tram within the opening shot on tall phone screens.
      camera.fov = THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(Math.PI*42/360)/Math.min(1,camera.aspect*.90)));
    }
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    labelRenderer.setSize(width, height);
  }
  const perspective=roleCamera(camera,controls);
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  return {
    scene, camera, tram, renderer, labelRenderer, controls, characters, animateNature: time => animateNature(time),
    setSeason(value) { setSeason(value); layoutDue = true; },
    preview(appearance, canvas, beat) {
      const portrait = new THREE.Scene();
      portrait.background = new THREE.Color(0xe4ddca);
      if (appearance.model==="robot") {
        lightClayPortrait(portrait);
      } else {
        const softbox = new THREE.DirectionalLight(0xffefd7, 2);
        softbox.position.set(-3,6,5);
        portrait.add(softbox, new THREE.HemisphereLight(0xfff3df, 0x687953, 2.8));
      }
      const model = createCharacter({ ...appearance, position: [0, 0, 0] });
      model.scale.setScalar(1);
      if (beat !== undefined) poseGuest(model.userData.model,appearance.model,beat);
      portrait.add(model);
      const lens = new THREE.PerspectiveCamera(36, canvas.width / canvas.height, .1, 20);
      const dog = ["dog", "cat","baby"].includes(appearance.model);
      lens.position.set(dog ? 1.95 : 1.15, dog ? 1.5 : 1.75, dog ? 3.2 : 5.12);
      lens.lookAt(0, dog ? .95 : 1.46, 0);
      const size = renderer.getSize(new THREE.Vector2());
      try {
        renderer.setSize(canvas.width,canvas.height,false);
        renderer.render(portrait,lens);
        canvas.getContext("2d").drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
      } finally {
        renderer.setSize(size.x,size.y,false);
        model.traverse(item=>{if(!item.geometry?.userData.sharedSculpt)item.geometry?.dispose();});
        layoutDue=true;
      }
    },
    setGuest(card,entrance){
      if(visitor){
        targets.splice(targets.indexOf(visitor),1);
        figureLabels.splice(figureLabels.indexOf(visitor.userData.label),1);
        visitor.userData.label.element.remove();
        scene.remove(visitor);visitor=null;
      }
      if(visitorStand)visitorStand.visible=Boolean(card);
      if(card){
        if(!visitorStand){
          visitorStand=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.08,.12,32),handClay(0x71948d));
          visitorStand.scale.z=.82;
          scene.add(visitorStand);
        }
        visitorStand.position.set(card.position[0],.025,card.position[2]);
        visitor=addCharacter(card);
        visitor.scale.setScalar(1);
        visitor.rotation.y=card.facing;
        visitor.userData.label.element.textContent="Host · "+card.title;
        targets.push(visitor);entering=entrance;
      }
      layoutDue=true;
    },
    poseVisitor(elapsed,reduced){
      if(!visitor)return;
      const t=entering && !reduced ? Math.min(elapsed/.68,1) : 1;
      const card=visitor.userData.card;
      visitor.position.x=card.position[0]+(1-t)**2*1.35;
      visitor.position.y=card.position[1]+(reduced?0:.05*Math.abs(Math.sin(t*Math.PI*2))*(1-t));
      const beat=reduced?.28:(entering && elapsed<1.6 ? Math.sin(Math.PI*elapsed/1.6)**2 : .13+.11*Math.sin(elapsed*1.7));
      visitor.userData.model.userData.pose(beat);
    },
    syncCards(cards) {
      // Public figures only grow within a round. A new round creates a new board.
      for(const card of cards){
        const figure=characters.find(item=>item.userData.card.id===card.id);
        if(figure){
          figure.userData.card=card;
          figure.userData.label.element.textContent=labelText(card);
        } else {
          const added=addCharacter(card);
          characters.push(added);
          if(interaction)targets.push(added);
        }
      }
      hovered=undefined;
      tooltip.hidden=true;
      characters.forEach(item=>item.userData.hover=false);
      layoutDue=true;
    },
    get cameraMoving(){return perspective.moving;},
    setTargets(enabled,target){
      layoutDue=true;
      for(const figure of characters){
        const chosen=enabled && figure.userData.card.id===target;
        const label=figure.userData.label.element;
        label.classList.toggle("targetable",enabled);
        label.classList.toggle("target-selected",chosen);
        if(enabled && !figure.userData.marker){
          targetRing ??= new THREE.TorusGeometry(.74,.055,6,36);
          const marker=new THREE.Mesh(targetRing,handClay(0x5c9274));
          marker.rotation.x=-Math.PI/2;
          marker.position.copy(figure.position);
          marker.position.y+=.13;
          scene.add(marker);
          figure.userData.marker=marker;
        }
        const marker=figure.userData.marker;
        if(marker){
          marker.visible=enabled;
          marker.material=handClay(chosen ? 0xf1ba58 : 0x5c9274);
          marker.scale.setScalar(chosen ? 1.16 : 1);
        }
      }
    },
    goToRole:perspective.go,
    resetCamera() { controls.reset(); },
    render(still = false) {
      perspective.update(performance.now());
      controls.update();
      if(interaction)keepCameraClear();
      const previousLight = lamps.emissiveIntensity;
      if (rangAt !== -Infinity) {
        const t = Math.min(1,(performance.now()-rangAt)/850);
        lamps.emissiveIntensity = still && t<1 ? 1.8 : 2.4*(1-t*t);
        tram.rotation.z = still ? 0 : .038*Math.sin(t*2*Math.PI)*(1-t);
        if (t===1) rangAt = -Infinity;
      }
      if (still && !layoutDue && previousLight === lamps.emissiveIntensity) return;
      if(meadow.visible && layoutDue)clearSightlines();
      renderer.render(scene, camera);
      labelRenderer.render(scene, camera);
      if (layoutDue) { arrangeLabels(); layoutDue = false; }
    },
    dispose() {
      stopBell?.();
      observer.disconnect();
      controls.dispose();
      const geometries = new Set();
      const materials = new Set();
      scene.traverse(item => {
        if(item.isInstancedMesh) item.dispose();
        if (item.geometry) geometries.add(item.geometry);
        if (item.material) materials.add(item.material);
      });
      for (const geometry of geometries) geometry.dispose();
      for (const [, original] of landscapes) materials.add(original);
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
