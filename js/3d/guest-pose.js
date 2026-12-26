// Four sampled poses are baked into a small sprite sheet for each guest card.
import * as T from "three";

export function poseGuest(figure, key, beat) {
  const phase = [0,.62,1,.42][beat] ?? 0;
  if(figure.userData.pose){figure.userData.pose(phase);return;}
  if (["pope","pavel"].includes(key)) {
    const shoulder = new T.Group();
    shoulder.position.set(.40,1.66,0);
    figure.add(shoulder);
    for(const mesh of [...figure.children]) {
      if(mesh.isMesh && mesh.position.x>.4 && mesh.position.y>.96) shoulder.attach(mesh);
    }
    shoulder.rotation.z = (key==="pope" ? 1.8 : 2.45) * phase;
    figure.children[0].rotation.z = -.07*phase;
  } else if (["ester","jagr","adam"].includes(key)) {
    figure.rotation.z = (key==="adam" ? -.15 : .22)*phase;
    figure.rotation.y = .32*phase;
    figure.position.y = .12*phase;
    const legs=figure.userData.legs;
    legs[0].rotation.x=.34*phase;
    legs[1].rotation.x=-.24*phase;
  } else {
    figure.rotation.z = (key==="klus" ? -.13 : .095)*phase;
    figure.children[0].rotation.z = -.18*phase;
    figure.children[0].rotation.y = .23*phase;
    figure.position.y = .065*phase;
  }
}
