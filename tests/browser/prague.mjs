// Run from the application's index with its Three.js import map.
import * as T from "three";
import { createWorld } from "../../js/3d/scene.js";
import { roleCamera } from "../../js/3d/perspectives.js";
import { BOARD_VIEWS, SLOTS } from "../../js/demo.js";

export function checkPrague() {
  const holder = document.createElement("div");
  holder.style.cssText = "position:fixed;left:-1000px;width:640px;height:340px";
  document.body.append(holder);
  let world;
  try {
    world = createWorld(holder, [], () => {}, true, "prague");
    const { scene, camera, controls } = world;
    const controller = roleCamera(camera, controls);
    const roles = Object.keys(BOARD_VIEWS);
    const ray = new T.Raycaster(), point = new T.Vector3(), matrix = new T.Matrix4();
    const meshes = [], bounds = [];
    scene.updateMatrixWorld(true);
    scene.getObjectByName("prague-square").parent.traverseVisible(mesh => {
      if (!mesh.isMesh) return;
      meshes.push(mesh);
      mesh.geometry.computeBoundingBox();
      const box = mesh.geometry.boundingBox;
      if (mesh.isInstancedMesh) {
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, matrix);
          bounds.push(box.clone().applyMatrix4(matrix.premultiply(mesh.matrixWorld)).expandByScalar(.12));
        }
      } else {
        bounds.push(box.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(.12));
      }
    });

    function checkSightline(slot) {
      point.set(...slot.position);
      point.y += 2;
      ray.far = point.distanceTo(camera.position) - .25;
      ray.set(camera.position, point.sub(camera.position).normalize());
      if (ray.intersectObjects(meshes, false).length) throw Error("Zakrytá figurka " + slot.id);
    }

    let samples = 0;
    for (const role of roles) {
      controller.go(role, true);
      camera.updateMatrixWorld();
      SLOTS.filter(s => role === "judge" || s.team === role).forEach(checkSightline);
      for (const next of roles.filter(next => next !== role)) {
        controller.go(role, true);
        controller.go(next, false);
        const start = performance.now();
        for (let ms = 0; ms <= 1250; ms += 25) {
          controller.update(start + ms);
          if (bounds.some(box => box.containsPoint(camera.position)))
            throw Error("Překážka při přeletu " + role + " → " + next + " (" + ms + " ms)");
          if (ms % 125 === 0) SLOTS.forEach(checkSightline);
          samples++;
        }
      }
    }
    return samples;
  } finally {
    world?.dispose();
    holder.remove();
  }
}
