import { visualSettings } from "../themes.js";
import * as T from "three";
import { createWorld } from "./scene.js";
import { createCharacter } from "./characters.js";
import { handClay, lightClayPortrait, thumbPressed } from "./hand-clay.js";
import { modelAppearance } from "../demo.js";

// Stay on the common approach, before either branch. The shot cannot disclose the vote.
export function tramShot(holder,season) {
  const world = createWorld(holder,[],()=>{},undefined,season);
  world.controls.enabled = false;
  world.labelRenderer.domElement.hidden = true;
  world.renderer.setPixelRatio(1);
  return {
    draw(progress) {
      const t=progress*progress*(3-2*progress);
      const x=-7.3+t*2.7;
      world.tram.position.x=x;
      world.tram.rotation.z=.006*Math.sin(t*23);
      world.camera.position.set(x+4.4-t*.8,4.6-2.85*t,8.2-5.0*t);
      world.camera.lookAt(x-.4,1.05+t*.3,0);
      world.animateNature(progress*9);
      world.renderer.render(world.scene,world.camera);
    },
    dispose: () => world.dispose()
  };
}

function trophy(scene) {
  const gold = handClay(0xe4b970);
  const form=[[0,.05],[.45,.05],[.51,.13],[.45,.22],[.20,.26],[.12,.36],[.12,.65],[.23,.73],[.39,.82],[.50,1.02],[.56,1.31],[.59,1.42],[.55,1.46],[.49,1.42],[.45,1.19],[.32,.94],[0,.84]];
  const cup=new T.Mesh(thumbPressed(new T.LatheGeometry(form.map(([r,y])=>new T.Vector2(r,y)),40)),gold);
  for(const s of [-1,1]) {
    const curve=new T.CatmullRomCurve3([[s*.49,1.29,0],[s*.81,1.37,0],[s*.80,1.05,0],[s*.41,.89,0]].map(p=>new T.Vector3(...p)));
    cup.add(new T.Mesh(new T.TubeGeometry(curve,22,.067,9,false),gold));
  }
  cup.scale.setScalar(1.35);
  cup.position.set(-2.70,.01,0);
  scene.add(cup);
}
export function danceStage(holder,cards,still) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,visualSettings().quality==="low"?1:1.5));
  holder.append(renderer.domElement);
  const scene=new T.Scene();
  lightClayPortrait(scene);
  const camera=new T.OrthographicCamera(-4,4,2,-2,.1,30);
  camera.position.set(0,3.8,11);
  camera.lookAt(0,1.2,0);
  const base=new T.Mesh(new T.CylinderGeometry(1,1,.20,56),handClay(0xb4bfab));
  base.scale.set(3.9,1,1.67);
  base.position.y=-.12;
  scene.add(base);
  trophy(scene);
  const cast=cards.map((card,i)=>{
    const x=-1.85+(i+.5)*5.45/cards.length;
    const figure=createCharacter({...card,...modelAppearance(card),position:[x,0,-.52]});
    figure.scale.setScalar(.91);
    scene.add(figure);
    return figure;
  });
  function draw(time) {
    cast.forEach((f,i)=>{
      const beat=time*4.4+i*1.6;
      f.position.y=still ? 0 : .18*Math.abs(Math.sin(beat));
      f.rotation.z=still ? 0 : .10*Math.sin(beat);
      f.rotation.y=.18+(still ? 0 : .19*Math.cos(beat));
      f.userData.model.userData.legs?.forEach((leg,j)=>{leg.rotation.x=still ? 0 : .28*Math.sin(beat+j*Math.PI);});
    });
    renderer.render(scene,camera);
  }
  function resize() {
    const w=holder.clientWidth,h=holder.clientHeight;
    if (!w || !h) return;
    const half=Math.max(1.85,4*h/w);
    camera.top=half;camera.bottom=-half;camera.left=-half*w/h;camera.right=-camera.left;
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw(0);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(holder);resize();
  let frame,last=-Infinity;
  function loop(now) {
    if(now-last>=40) {draw(now/1000);last=now;}
    frame=requestAnimationFrame(loop);
  }
  if(!still) frame=requestAnimationFrame(loop);
  return {dispose() {
    cancelAnimationFrame(frame);observer.disconnect();
    const geometries=new Set(), materials=new Set();
    scene.traverse(obj=>{if(obj.geometry) geometries.add(obj.geometry);if(obj.material) materials.add(obj.material);});
    geometries.forEach(g=>g.dispose());
    const textures=new Set();
    materials.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)textures.add(v);});m.dispose();});
    textures.forEach(t=>t.dispose());
    renderer.dispose();renderer.forceContextLoss();
  }};
}
