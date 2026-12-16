// Run in the browser from the game's index.html (see docs/rc66).
import * as T from "three";
import { createWorld } from "../../js/3d/scene.js";
import { roleCamera } from "../../js/3d/perspectives.js";
import { BOARD_VIEWS, SLOTS } from "../../js/demo.js";

export function checkForest() {
  const holder=document.createElement("div");
  holder.style.cssText="position:fixed;width:640px;height:340px;left:-1000px";
  document.body.append(holder);
  let world;
  try {
    world=createWorld(holder,[],()=>{},true,"spring");
    const {scene,camera,controls}=world;
    const controller=roleCamera(camera,controls);
    const ray=new T.Raycaster(), point=new T.Vector3(), down=new T.Vector3(0,-1,0);
    scene.updateMatrixWorld(true);
    const ties=scene.getObjectByName("station-sleepers");
    const rails=scene.children.filter(mesh=>mesh.geometry?.type==="TubeGeometry");
    for(const slot of SLOTS){
      const [x,y,z]=slot.position;
      for(const offset of [0,-.64,.64]){
        ray.set(point.set(x,y+1,z+offset),down);
        const hit=ray.intersectObjects(offset ? rails : [ties],false)[0];
        if(!hit || (!offset && Math.abs(hit.point.y-y)>.025))
          throw Error("Chybí pražec nebo kolejnice u "+slot.id);
      }
    }
    const forest=scene.getObjectByName("meadow");
    const roles=Object.keys(BOARD_VIEWS);
    let samples=0;
    // Keep the real visibility updates; only suppress redundant GPU draws.
    world.renderer.render=()=>{};
    for(const season of ["spring","summer","autumn","winter"]){
      world.setSeason(season);
      for(const from of roles)for(const to of roles.filter(role=>role!==from)){
        controller.go(from,true);controller.go(to,false);
        const start=performance.now();
        for(let ms=0;ms<=1250;ms+=50){
          controller.update(start+ms);world.render(false);
          const wood=[];
          forest.traverseVisible(o=>{if(o.isMesh && o.parent!==forest)wood.push(o);});
          if(wood.length<80)throw Error("Příliš široký průhled v lese");
          for(const slot of SLOTS){
            point.set(...slot.position);point.y+=2;
            ray.far=point.distanceTo(camera.position)-.15;
            ray.set(camera.position,point.sub(camera.position).normalize());
            if(ray.intersectObjects(wood,false).length)
              throw Error([season,from,to,ms,slot.id].join(" · "));
          }
          samples++;
        }
      }
    }
    return samples;
  } finally { world?.dispose();holder.remove(); }
}
